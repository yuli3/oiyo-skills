// 공용: CSV 읽기, 수익률·위험 지표. 외부 패키지 없이 Node 18+ 표준만 써요.

import fs from "node:fs";

export const AS_OF = "2026-12-25";

/** JSON 문자열, JSON 파일 경로, 또는 "help" 를 받아 객체로 바꿔요. */
export function readArg(arg, example) {
  if (!arg || arg === "help" || arg === "--help") return { help: true, input: example };
  const text = fs.existsSync(arg) ? fs.readFileSync(arg, "utf8") : arg;
  return { help: false, input: JSON.parse(text) };
}

/** 첫 줄이 머리글인 CSV → 객체 배열. 따옴표 안의 쉼표와 천 단위 쉼표("1,234")를 처리해요. */
export function parseCsv(text) {
  const rows = [];
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = [];
    let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q;
      } else if (c === "," && !q) { cells.push(cur); cur = ""; }
      else cur += c;
    }
    cells.push(cur);
    rows.push(cells.map((s) => s.trim()));
  }
  const head = rows.shift().map((h) => h.toLowerCase());
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

const ALIAS = {
  date: ["date", "날짜", "일자", "datetime", "time", "timestamp"],
  open: ["open", "시가"],
  high: ["high", "고가"],
  low: ["low", "저가"],
  close: ["adj close", "adj_close", "adjclose", "close", "종가"],
};

/** CSV 경로나 [{date, close, ...}] 배열을 날짜순 가격 막대로 바꿔요. 수정종가(adj close)가 있으면 그걸 써요. */
export function loadBars(src) {
  const raw = typeof src === "string" ? parseCsv(fs.readFileSync(src, "utf8")) : src;
  const pick = (row, key) => {
    for (const k of ALIAS[key]) if (row[k] !== undefined && row[k] !== "") return row[k];
    return undefined;
  };
  const n = (v) => (v === undefined ? NaN : Number(String(v).replace(/,/g, "")));
  const bars = raw
    .map((r) => {
      const close = n(pick(r, "close"));
      const o = n(pick(r, "open"));
      return {
        date: String(pick(r, "date")).slice(0, 10),
        open: Number.isFinite(o) ? o : close,
        high: Number.isFinite(n(pick(r, "high"))) ? n(pick(r, "high")) : close,
        low: Number.isFinite(n(pick(r, "low"))) ? n(pick(r, "low")) : close,
        close,
      };
    })
    .filter((b) => Number.isFinite(b.close) && b.close > 0 && b.date && b.date !== "undefined")
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const dupes = bars.filter((b, i) => i && b.date === bars[i - 1].date).length;
  return { bars, dupes };
}

export const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
export function stdev(a) {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
}
export const round = (x, d = 4) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);

/** 하루 단위 수익률 배열로 위험 지표를 계산해요. periodsPerYear: 일봉 252, 주봉 52, 월봉 12. */
export function riskStats(rets, { periodsPerYear = 252, rf = 0 } = {}) {
  const n = rets.length;
  if (!n) return null;
  let eq = 1, peak = 1, mdd = 0, ddLen = 0, maxDdLen = 0;
  for (const r of rets) {
    eq *= 1 + r;
    if (eq > peak) { peak = eq; ddLen = 0; } else { ddLen++; maxDdLen = Math.max(maxDdLen, ddLen); }
    mdd = Math.min(mdd, eq / peak - 1);
  }
  const years = n / periodsPerYear;
  const cagr = eq > 0 ? eq ** (1 / years) - 1 : -1;
  const rfP = (1 + rf) ** (1 / periodsPerYear) - 1;
  const ex = rets.map((r) => r - rfP);
  const vol = stdev(rets) * Math.sqrt(periodsPerYear);
  const downside = Math.sqrt(mean(ex.map((r) => Math.min(0, r) ** 2))) * Math.sqrt(periodsPerYear);
  const sorted = [...rets].sort((a, b) => a - b);
  const k = Math.max(1, Math.floor(n * 0.05));
  return {
    totalReturn: eq - 1,
    cagr,
    volatility: vol,
    sharpe: vol ? (mean(ex) * periodsPerYear) / vol : null,
    sortino: downside ? (mean(ex) * periodsPerYear) / downside : null,
    maxDrawdown: mdd,
    maxDrawdownPeriods: maxDdLen,
    calmar: mdd < 0 ? cagr / -mdd : null,
    var95: -sorted[k - 1],
    cvar95: -mean(sorted.slice(0, k)),
    periods: n,
    years,
  };
}

export function fmtPct(x, d = 1) {
  return x === null || x === undefined || !Number.isFinite(x) ? "—" : `${(x * 100).toFixed(d)}%`;
}

export function printOut(obj) {
  process.stdout.write(JSON.stringify(obj, (k, v) => (typeof v === "number" ? round(v, 6) : v), 2) + "\n");
}
