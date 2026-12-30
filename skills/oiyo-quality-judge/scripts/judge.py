#!/usr/bin/env python3
"""작품 검사소(oiyo-quality-judge): 재고 → 채점 → 기록. 통과한 것만 내보낸다.

  python3 judge.py areas                         # 검사할 수 있는 분야와 칸
  python3 judge.py new <분야> [item]              # 빈 채점표(JSON)를 찍어 줌
  python3 judge.py probe <영상·이미지·소리 파일|URL>  # 음량·피크·무음·멈춤·검은 화면 등 수치
  python3 judge.py score <채점표.json> [--record]  # 합격/불합격과 올릴 곳 (불합격이면 exit 1)
  python3 judge.py panel <배심표.json>             # 찬반 배심 표 집계(references/panel.md)
  python3 judge.py show <item>                    # 기록된 회차
  python3 judge.py calibrate [calibration.jsonl]  # 내 판정과 검사소 판정이 맞는지
  python3 judge.py report [--since YYYY-MM-DD]    # 만든 AI·사람별 점수 비교
  python3 judge.py check                          # 기준표·취향표 형식 검사

공통 옵션(명령 앞): --rubrics FILE  --taste FILE  --log FILE(기본 ./quality-log.jsonl)
채점표 칸: area, item, round, maker, judge, media(파일·URL; 있으면 probe가 자동으로 재요), images[],
hard {id: true/false}, tiers {voice|music|sfx|art: 소재 이름 또는 "none"}, judged {칸 id: 0~100}, notes {id: 이유}.
judge가 비었거나 maker와 같으면 judge 칸은 70점까지만 인정한다(스스로 매긴 점수로는 통과 못 함).
ffmpeg·ffprobe가 있으면 probe가 돈다. 그 밖에는 파이썬 표준 라이브러리만 쓴다.
"""
from __future__ import annotations

import argparse
import array
import json
import math
import re
import subprocess
import sys
import tempfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
RUBRICS = HERE / "rubrics.json"
TASTE = HERE / "taste.json"
RUNTIMES = ("claude", "codex", "gemini", "chatgpt", "grok", "local", "human")


def load(path: Path) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


# ---------- probe ----------

def _fetch(src: str, tmp: Path) -> Path:
    if not src.startswith(("http://", "https://")):
        return Path(src)
    out = tmp / (Path(src.split("?")[0]).name or "media")
    with urllib.request.urlopen(src, timeout=120) as r, open(out, "wb") as f:
        f.write(r.read())
    return out


def _run(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(args, capture_output=True, text=True)


def _pcm(path: Path, rate: int = 8000) -> array.array:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(rate),
                          "-f", "s16le", "-"], capture_output=True).stdout
    a = array.array("h")
    a.frombytes(raw[: len(raw) // 2 * 2])
    return a


def audio_shape(samples: array.array, rate: int = 8000, win: float = 0.05, floor_db: float = -45.0) -> dict:
    """첫 소리, 중간 최장 무음, 끝 페이드(마지막 0.5초가 그 앞 2초보다 몇 dB 작은지)."""
    n = max(1, int(rate * win))
    dbs = []
    for i in range(0, len(samples) - n + 1, n):
        chunk = samples[i:i + n]
        rms = math.sqrt(sum(x * x for x in chunk) / n) / 32768
        dbs.append(20 * math.log10(rms) if rms > 0 else -120.0)
    if not dbs:
        return {"onset_s": None, "longest_silence_s": None, "tail_drop_db": None}
    loud = [d > floor_db for d in dbs]
    first = next((i for i, v in enumerate(loud) if v), None)
    last = len(loud) - 1 - next((i for i, v in enumerate(reversed(loud)) if v), len(loud))
    longest = run = 0
    if first is not None:
        for v in loud[first:last + 1]:
            run = 0 if v else run + 1
            longest = max(longest, run)

    def mean_db(seg):
        seg = [10 ** (d / 10) for d in seg] or [1e-12]
        return 10 * math.log10(sum(seg) / len(seg))

    k_tail, k_before = int(0.5 / win), int(2.0 / win)
    tail_drop = None
    if len(dbs) > k_tail + k_before:
        tail_drop = round(mean_db(dbs[-(k_tail + k_before):-k_tail]) - mean_db(dbs[-k_tail:]), 1)
    return {"onset_s": None if first is None else round(first * win, 2),
            "longest_silence_s": round(longest * win, 2), "tail_drop_db": tail_drop}


def _detect(stderr: str, key: str) -> list[float]:
    return [float(x) for x in re.findall(rf"{key}:\s*([0-9.]+)", stderr)]


def probe(src: str) -> dict:
    with tempfile.TemporaryDirectory() as td:
        path = _fetch(src, Path(td))
        info = json.loads(_run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json",
                                str(path)]).stdout or "{}")
        streams = info.get("streams", [])
        v = next((s for s in streams if s.get("codec_type") == "video"), None)
        a = next((s for s in streams if s.get("codec_type") == "audio"), None)
        out: dict = {"src": src, "bytes": int(info.get("format", {}).get("size", 0) or 0)}
        if v:
            num, den = (v.get("r_frame_rate") or "0/1").split("/")
            out.update(width=v.get("width"), height=v.get("height"), vcodec=v.get("codec_name"),
                       fps=round(float(num) / float(den or 1), 2) if float(den or 1) else 0)
        dur = float(info.get("format", {}).get("duration", 0) or 0)
        is_still = v is not None and (dur == 0 or v.get("codec_name") in ("png", "mjpeg", "webp"))
        if is_still:
            out["kind"] = "image"
            return out
        out.update(kind="video" if v else "audio", duration_s=round(dur, 2), acodec=a and a.get("codec_name"))
        if a:
            e = _run(["ffmpeg", "-nostats", "-i", str(path), "-map", "0:a:0", "-af", "ebur128=peak=true",
                      "-f", "null", "-"]).stderr
            summary = e[e.rfind("Summary:"):] if "Summary:" in e else e
            m = re.search(r"I:\s*(-?[0-9.]+|-inf) LUFS", summary)
            p = re.search(r"True peak:\s*Peak:\s*(-?[0-9.]+|-inf) dBFS", summary, re.S)
            out["lufs"] = float(m.group(1)) if m and m.group(1) != "-inf" else -70.0
            out["true_peak_db"] = float(p.group(1)) if p and p.group(1) != "-inf" else -70.0
            out.update(audio_shape(_pcm(path)))
        if v:
            e = _run(["ffmpeg", "-nostats", "-i", str(path), "-map", "0:v:0", "-vf",
                      "scale=160:-2,freezedetect=n=-50dB:d=1,blackdetect=d=0.1:pix_th=0.1",
                      "-f", "null", "-"]).stderr
            freezes = _detect(e, "freeze_duration")
            out["longest_still_s"] = round(max(freezes), 2) if freezes else 0.0
            # 끝까지 멈춘 채 끝나면 freeze_end가 안 찍힌다: 시작만 있고 길이가 없을 때 끝까지로 본다
            starts = _detect(e, "freeze_start")
            if len(starts) > len(freezes) and dur:
                out["longest_still_s"] = round(max(out["longest_still_s"], dur - starts[-1]), 2)
            out["black_s"] = round(sum(_detect(e, "black_duration")), 2)
        return out


# ---------- score ----------

def map_score(value, rule: dict) -> float:
    if value is None:
        return 0.0
    z = rule.get("zero_at")
    if "band" in rule:
        lo, hi = rule["band"]
        gap = lo - value if value < lo else value - hi if value > hi else 0
        return max(0.0, 100 * (1 - gap / z)) if gap else 100.0
    if "max" in rule:
        m = rule["max"]
        return 100.0 if value <= m else max(0.0, 100 * (z - value) / (z - m))
    if "min" in rule:
        m = rule["min"]
        return 100.0 if value >= m else max(0.0, 100 * (value - z) / (m - z))
    raise ValueError(f"모르는 규칙 {rule}")


def tier_of(kind: str, name: str | None, taste: dict, item: str | None = None) -> str:
    table = taste.get(kind, {})
    only = (table.get("items") or {}).get(item or "", {})
    if name in only:
        return only[name]
    for tier in ("good", "trial", "bad"):
        if name in table.get(tier, []):
            return tier
    return "unknown"


def auto_hard(rule: str, m: dict, card: dict) -> bool | None:
    name, *args = rule.split(":")
    if name == "format":
        w, h = (int(x) for x in args[0].split("x"))
        return (m.get("width"), m.get("height")) == (w, h) and 24 <= (m.get("fps") or 0) <= 60 \
            and m.get("vcodec") == "h264" and m.get("acodec") == "aac"
    if name == "length":
        d = m.get("duration_s")
        return d is not None and float(args[0]) <= d <= float(args[1])
    if name == "peak":
        tp = m.get("true_peak_db")
        return tp is not None and tp <= float(args[0])
    if name == "audio":
        return (m.get("lufs") or -70) > -40
    if name == "image":
        sizes = {tuple(int(x) for x in s.split("x")) for s in args[0].split("|")}
        imgs = card.get("images_probe") or []
        return bool(imgs) and all((i.get("width"), i.get("height")) in sizes for i in imgs)
    return None


def score(card: dict, rubrics: dict, taste: dict) -> dict:
    if card.get("area") not in rubrics["areas"]:
        raise SystemExit(f"모르는 분야 {card.get('area')!r}: {', '.join(rubrics['areas'])}")
    area = rubrics["areas"][card["area"]]
    rules = rubrics["pass"]
    cap = rules.get("self_judge_cap", 70)
    metrics = dict(card.get("metrics") or {})
    hard = dict(card.get("hard") or {})
    all_hard = rubrics["common_hard"] + area["hard"]
    for h in all_hard:
        if "auto" in h and h["id"] not in hard:
            r = auto_hard(h["auto"], metrics, card)
            if r is not None:
                hard[h["id"]] = r
    missing = [h["id"] for h in all_hard if hard.get(h["id"]) is None]
    failed = [k for k, v in hard.items() if v is False]
    self_judged = not card.get("judge") or card.get("judge") == card.get("maker")
    rows, total = [], 0.0
    for c in area["criteria"]:
        note = (card.get("notes") or {}).get(c["id"], "")
        if c["kind"] == "auto":
            val = metrics.get(c["metric"])
            s = map_score(val, c["map"])
            note = note or f"{c['metric']}={val}"
        elif c["kind"] == "tier":
            given = card.get("tiers") or {}
            tiers = [(k, tier_of(k, given.get(k), taste, card.get("item"))) for k in c["of"] if given.get(k) != "none"]
            s = min((taste["tier_score"][t] for _, t in tiers), default=100)
            note = note or ", ".join(f"{k}:{t}" for k, t in tiers)
        else:
            raw = (card.get("judged") or {}).get(c["id"])
            s = float(raw) if raw is not None else 0.0
            if self_judged and s > cap:
                s, note = cap, (note + f" (스스로 채점이라 {cap}점까지)").strip()
            if raw is None:
                note = note or "채점 안 함"
        s = round(s, 1)
        total += s * c["w"] / 100
        rows.append({"id": c["id"], "w": c["w"], "score": s, "note": note})
    total = round(total, 1)
    low = [r["id"] for r in rows if r["score"] < rules["criterion_min"]]
    ok = not failed and not missing and not low and total >= rules["total_min"]
    rnd = int(card.get("round", 1))
    verdict = "pass" if ok else ("shelved" if rnd >= rules["max_rounds"] else "fail")
    gains = sorted(rows, key=lambda r: -(100 - r["score"]) * r["w"])
    fix = [f"{r['id']} {r['score']:.0f}점 → 올리면 최대 +{(100 - r['score']) * r['w'] / 100:.1f}"
           for r in gains if r["score"] < 100][:4]
    return {"at": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"), "area": card["area"],
            "item": card.get("item"), "round": rnd, "maker": card.get("maker"), "judge": card.get("judge"),
            "total": total, "verdict": verdict, "hard_failed": failed, "hard_missing": missing, "below_min": low,
            "criteria": rows, "fix": fix if verdict != "pass" else [], "metrics": metrics or None}


def prepare(card: dict) -> dict:
    if card.get("media") and not card.get("metrics"):
        card["metrics"] = probe(card["media"])
    if card.get("images") and not card.get("images_probe"):
        card["images_probe"] = [probe(p) for p in card["images"]]
    return card


def new_card(area_id: str, rubrics: dict, item: str = "") -> dict:
    area = rubrics["areas"][area_id]
    tier_kinds = sorted({k for c in area["criteria"] if c["kind"] == "tier" for k in c["of"]})
    return {"area": area_id, "item": item or "my-work", "round": 1, "maker": "claude:어디서", "judge": "",
            "media": "", "hard": {h["id"]: None for h in rubrics["common_hard"] + area["hard"] if "auto" not in h},
            "tiers": {k: "" for k in tier_kinds},
            "judged": {c["id"]: None for c in area["criteria"] if c["kind"] == "judge"},
            "notes": {}}


# ---------- panel: 찬반 배심 집계 ----------

def panel(p: dict) -> dict:
    """{"case": "...", "votes": [{"juror": "...", "vote": "pass"|"fail", "flip": "..."}], "rule": "5:1"}"""
    votes = p.get("votes") or []
    yes = sum(v.get("vote") == "pass" for v in votes)
    no = sum(v.get("vote") == "fail" for v in votes)
    n = yes + no
    need = p.get("need", 5 / 6)
    if n == 0:
        verdict, score_ = "no-votes", None
    elif yes / n >= need:
        verdict, score_ = "pass", 100
    elif yes / n >= 4 / 6:
        verdict, score_ = "lean-pass", 70
    else:
        verdict, score_ = "fail", 40
    flips = [v["flip"] for v in votes if v.get("vote") == "fail" and v.get("flip")]
    return {"case": p.get("case"), "pass": yes, "fail": no, "verdict": verdict, "judge_score": score_,
            "what_would_flip": flips}


# ---------- 기록·보정·비교 ----------

def runtime_of(maker: str | None) -> str:
    head = (maker or "").split(":", 1)[0].strip().lower()
    return head if head in RUNTIMES else "표시 없음"


def read_log(path: Path) -> list[dict]:
    return [json.loads(l) for l in path.read_text(encoding="utf-8").splitlines() if l.strip()] if path.exists() else []


def report(rows: list[dict], since: str | None = None) -> list[dict]:
    by_item: dict[str, list[dict]] = {}
    for r in rows:
        if since and r.get("at", "")[:10] < since:
            continue
        by_item.setdefault(str(r.get("item")), []).append(r)
    groups: dict[tuple[str, str], list[list[dict]]] = {}
    for recs in by_item.values():
        recs.sort(key=lambda r: (int(r.get("round", 1)), r.get("at", "")))
        groups.setdefault((runtime_of(recs[-1].get("maker")), recs[-1]["area"]), []).append(recs)
    out = []
    for (rt, area), items in sorted(groups.items()):
        firsts, lasts = [x[0] for x in items], [x[-1] for x in items]
        out.append({"maker": rt, "area": area, "items": len(items),
                    "first_pass_rate": round(sum(r["verdict"] == "pass" for r in firsts) / len(items), 2),
                    "final_avg": round(sum(r["total"] for r in lasts) / len(items), 1),
                    "passed": sum(r["verdict"] == "pass" for r in lasts),
                    "shelved": sum(r["verdict"] == "shelved" for r in lasts)})
    return out


def calibrate(path: Path) -> dict:
    """한 줄 = {"item", "owner": "like"|"dislike", "gate": "pass"|"fail", "circular": 판정을 보고 나서 매겼는지}"""
    rows = read_log(path)
    judged = [r for r in rows if r.get("owner") in ("like", "dislike") and r.get("gate") in ("pass", "fail")]
    agree = [r for r in judged if (r["owner"] == "like") == (r["gate"] == "pass")]
    honest = [r for r in judged if not r.get("circular")]
    return {"cases": len(judged), "agree": len(agree),
            "agreement": round(len(agree) / len(judged), 3) if judged else None,
            "independent_cases": len(honest),
            "independent_agree": sum((r["owner"] == "like") == (r["gate"] == "pass") for r in honest),
            "false_pass": [r["item"] for r in judged if r["owner"] == "dislike" and r["gate"] == "pass"],
            "false_fail": [r["item"] for r in judged if r["owner"] == "like" and r["gate"] == "fail"]}


def check(rubrics: dict, taste: dict) -> list[str]:
    errs = []
    for k in ("total_min", "criterion_min", "max_rounds"):
        if k not in rubrics.get("pass", {}):
            errs.append(f"pass.{k} 없음")
    for name, area in rubrics["areas"].items():
        w = sum(c["w"] for c in area["criteria"])
        if w != 100:
            errs.append(f"{name}: 가중치 합 {w} ≠ 100")
        ids = [c["id"] for c in area["criteria"]] + [h["id"] for h in area["hard"]]
        if len(ids) != len(set(ids)):
            errs.append(f"{name}: id 중복")
        for c in area["criteria"]:
            if c["kind"] == "judge" and not {"100", "70", "40"} <= set(c.get("anchors") or {}):
                errs.append(f"{name}.{c['id']}: judge 칸에 100/70/40 기준 문장 없음")
            if c["kind"] == "auto":
                map_score(0, c["map"])
            if c["kind"] == "tier" and any(k not in taste for k in c["of"]):
                errs.append(f"{name}.{c['id']}: taste.json에 없는 소재 종류")
    for t in ("good", "trial", "bad", "unknown"):
        if t not in taste.get("tier_score", {}):
            errs.append(f"taste.tier_score.{t} 없음")
    return errs


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="작품 검사소: 재고·채점·기록")
    ap.add_argument("--rubrics", default=str(RUBRICS))
    ap.add_argument("--taste", default=str(TASTE))
    ap.add_argument("--log", default="quality-log.jsonl")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("areas")
    n = sub.add_parser("new"); n.add_argument("area"); n.add_argument("item", nargs="?", default="")
    p = sub.add_parser("probe"); p.add_argument("src")
    s = sub.add_parser("score"); s.add_argument("card"); s.add_argument("--record", action="store_true")
    pa = sub.add_parser("panel"); pa.add_argument("votes")
    w = sub.add_parser("show"); w.add_argument("item")
    c = sub.add_parser("calibrate"); c.add_argument("file", nargs="?", default="calibration.jsonl")
    rp = sub.add_parser("report"); rp.add_argument("--since")
    sub.add_parser("check")
    a = ap.parse_args(argv)
    rubrics, taste, log = load(Path(a.rubrics)), load(Path(a.taste)), Path(a.log)
    dump = lambda o: print(json.dumps(o, ensure_ascii=False, indent=1))
    if a.cmd == "areas":
        for k, ar in rubrics["areas"].items():
            print(f"{k:14} {ar.get('label', '')}: " + ", ".join(f"{x['id']}({x['w']})" for x in ar["criteria"]))
    elif a.cmd == "new":
        dump(new_card(a.area, rubrics, a.item))
    elif a.cmd == "probe":
        dump(probe(a.src))
    elif a.cmd == "score":
        res = score(prepare(load(Path(a.card))), rubrics, taste)
        if a.record:
            with log.open("a", encoding="utf-8") as f:
                f.write(json.dumps(res, ensure_ascii=False) + "\n")
        dump(res)
        return 0 if res["verdict"] == "pass" else 1
    elif a.cmd == "panel":
        dump(panel(load(Path(a.votes))))
    elif a.cmd == "show":
        for r in read_log(log):
            if r.get("item") == a.item:
                print(f"{r['at']} 회차{r['round']} {r['area']} {r['total']}점 {r['verdict']} {' / '.join(r['fix'])}")
    elif a.cmd == "calibrate":
        dump(calibrate(Path(a.file)))
    elif a.cmd == "report":
        print("만든 쪽 | 분야 | 작품 | 첫 회차 합격률 | 마지막 평균 | 합격 | 보류")
        for g in report(read_log(log), a.since):
            print(f"{g['maker']} | {g['area']} | {g['items']} | {g['first_pass_rate']:.0%} | {g['final_avg']} | {g['passed']} | {g['shelved']}")
    elif a.cmd == "check":
        errs = check(rubrics, taste)
        print("\n".join(errs) or "기준표·취향표 OK")
        return 1 if errs else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
