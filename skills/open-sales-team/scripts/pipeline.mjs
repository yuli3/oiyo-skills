#!/usr/bin/env node
// 영업 파이프라인 점검. CRM에서 내려받은 CSV나 JSON 목록으로 가중 예측, 확정·가능·파이프 구분,
// 오래 멈춘 딜, 지난 마감일, 한 고객 쏠림, 목표 대비 커버리지를 계산해요. 외부 연결 없음.
//
// 사용: node scripts/pipeline.mjs <deals.csv|deals.json> [오늘 YYYY-MM-DD] [목표금액] [기간끝 YYYY-MM-DD]
//       node scripts/pipeline.mjs help

import { readFileSync } from "node:fs";

export const PIPELINE_AS_OF = "2026-12-24";
const DAY = 86_400_000;

// 단계 이름 → 기본 확률. 회사 CRM에 확률 열이 있으면 그 값을 먼저 써요.
export const DEFAULT_STAGES = [
  { match: /(won|수주|계약완료|closed.?won)/i, p: 1, bucket: "won" },
  { match: /(lost|실주|드랍|closed.?lost)/i, p: 0, bucket: "lost" },
  { match: /(commit|계약|발주|po|구두확정|협상)/i, p: 0.8, bucket: "commit" },
  { match: /(proposal|제안|견적|quote)/i, p: 0.5, bucket: "best" },
  { match: /(demo|시연|poc|검토|evaluation)/i, p: 0.3, bucket: "pipeline" },
  { match: /(qualif|미팅|discovery|발굴)/i, p: 0.15, bucket: "pipeline" },
  { match: /./, p: 0.05, bucket: "pipeline" },
];

const ALIAS = {
  name: ["name", "deal", "딜", "딜명", "건명", "opportunity", "프로젝트"],
  account: ["account", "company", "고객", "고객사", "회사", "거래처"],
  stage: ["stage", "단계", "상태"],
  amount: ["amount", "금액", "예상금액", "계약금액", "value"],
  closeDate: ["closedate", "close", "마감", "마감일", "예상마감일", "계약예정일"],
  lastActivity: ["lastactivity", "lastactivitydate", "최근활동", "마지막활동", "최근접촉일"],
  probability: ["probability", "확률", "가능성"],
  owner: ["owner", "담당", "담당자"],
};

function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  const split = (l) => {
    const out = [];
    let cur = "", q = false;
    for (const ch of l) {
      if (ch === '"') q = !q;
      else if (ch === "," && !q) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const head = split(lines[0]).map((h) => h.toLowerCase().replace(/[\s_]/g, ""));
  const idx = {};
  for (const [k, names] of Object.entries(ALIAS)) idx[k] = head.findIndex((h) => names.includes(h));
  return lines.slice(1).map((l) => {
    const c = split(l);
    const o = {};
    for (const k of Object.keys(ALIAS)) if (idx[k] >= 0) o[k] = c[idx[k]];
    return o;
  });
}

const money = (v) => Number(String(v ?? "").replace(/[^0-9.-]/g, "")) || 0;
const t = (s) => (s ? Date.parse(String(s).slice(0, 10) + "T00:00:00Z") : NaN);

export function reviewPipeline(deals, { today, target = 0, periodEnd, staleDays = 21 } = {}) {
  const now = t(today);
  const end = periodEnd ? t(periodEnd) : Infinity;
  const rows = deals.map((d) => {
    const stage = DEFAULT_STAGES.find((s) => s.match.test(String(d.stage || "")));
    const pRaw = d.probability !== undefined && d.probability !== "" ? money(d.probability) : NaN;
    const p = Number.isFinite(pRaw) && !Number.isNaN(pRaw) ? (pRaw > 1 ? pRaw / 100 : pRaw) : stage.p;
    const amount = money(d.amount);
    const close = t(d.closeDate);
    const last = t(d.lastActivity);
    const flags = [];
    if (stage.bucket !== "won" && stage.bucket !== "lost") {
      if (Number.isFinite(close) && close < now) flags.push("마감일 지남");
      if (Number.isFinite(last) && (now - last) / DAY > staleDays) flags.push(`${Math.round((now - last) / DAY)}일째 활동 없음`);
      if (!Number.isFinite(last)) flags.push("최근 활동 기록 없음");
      if (!Number.isFinite(close)) flags.push("마감 예정일 없음");
      if (stage.bucket === "commit" && Number.isFinite(last) && (now - last) / DAY > 14) flags.push("확정인데 2주 넘게 조용함");
    }
    return { name: d.name || "(이름 없음)", account: d.account || d.name || "", owner: d.owner || "", stage: d.stage || "", bucket: stage.bucket, p, amount, weighted: Math.round(amount * p), closeDate: d.closeDate || "", inPeriod: !Number.isFinite(close) ? false : close <= end, flags };
  });
  const open = rows.filter((r) => r.bucket !== "won" && r.bucket !== "lost");
  const inPeriod = open.filter((r) => r.inPeriod);
  const sumBy = (list, k) => list.reduce((s, r) => s + r[k], 0);
  const won = sumBy(rows.filter((r) => r.bucket === "won" && (!Number.isFinite(end) || r.inPeriod)), "amount");
  const commit = sumBy(inPeriod.filter((r) => r.bucket === "commit"), "amount");
  const best = commit + sumBy(inPeriod.filter((r) => r.bucket === "best"), "amount");
  const weighted = sumBy(inPeriod, "weighted");
  const byAccount = {};
  for (const r of open) byAccount[r.account] = (byAccount[r.account] || 0) + r.amount;
  const totalOpen = sumBy(open, "amount");
  const top = Object.entries(byAccount).sort((a, b) => b[1] - a[1])[0];
  const gap = target ? Math.max(0, target - won) : 0;
  return {
    asOf: PIPELINE_AS_OF,
    today,
    forecast: { won, commit: won + commit, bestCase: won + best, weighted: won + weighted, target: target || null, gapToTarget: target ? gap : null, coverage: target && gap ? Math.round((sumBy(inPeriod, "amount") / gap) * 10) / 10 : null },
    concentration: top && totalOpen ? { account: top[0], share: Math.round((top[1] / totalOpen) * 100) } : null,
    attention: open.filter((r) => r.flags.length).sort((a, b) => b.amount - a.amount).map((r) => ({ name: r.name, amount: r.amount, stage: r.stage, flags: r.flags })),
    deals: rows,
    note: "단계 확률은 기본값이에요(DEFAULT_STAGES). 회사의 실제 단계별 수주율이 있으면 probability 열로 넣어요. 커버리지는 남은 목표 대비 기간 안 열린 파이프 금액 배수예요(보통 3배 안팎을 봐요, 업종마다 다름).",
  };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const [file, today = new Date().toISOString().slice(0, 10), target, periodEnd] = process.argv.slice(2);
  if (!file || file === "help") {
    console.log("node scripts/pipeline.mjs <deals.csv|deals.json> [오늘] [목표금액] [기간끝]\nCSV 머리글(한글·영문 둘 다): " + Object.entries(ALIAS).map(([k, v]) => `${k}=${v.slice(0, 3).join("/")}`).join(", "));
    process.exit(0);
  }
  try {
    const text = readFileSync(file, "utf8");
    const deals = file.endsWith(".json") ? JSON.parse(text) : parseCsv(text);
    console.log(JSON.stringify(reviewPipeline(deals, { today, target: money(target), periodEnd }), null, 2));
  } catch (e) {
    console.error(String(e.message || e));
    process.exit(1);
  }
}
