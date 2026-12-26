#!/usr/bin/env node
// 13주 자금 수지표. 매주·매달 반복되는 입출금, 한 번뿐인 입출금, 받을 돈(회수율 반영)에
// 한국 세금·4대보험 납부일을 법정 기한(주말·공휴일이면 다음 영업일)으로 자동으로 끼워 넣어요.
// 금액은 사용자가 준 값만 써요. 세액을 새로 계산하지 않아요(세액은 회계팀 가결산이나 계산 도구로).
//
// 사용: node scripts/cash-forecast.mjs '<JSON>'   (예시: node scripts/cash-forecast.mjs help)

import { krTaxDeadlineUTC, holidaysKnown } from "./kr-business-day.mjs";

export const CASH_FORECAST_AS_OF = "2026-12-24";
const DAY = 86_400_000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const utc = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const nextBiz = (t) => krTaxDeadlineUTC(new Date(t)).getTime(); // 주말·공휴일이면 다음 영업일(은행 입출금 기준)
const roll = (y, m, d) => {
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return krTaxDeadlineUTC(new Date(Date.UTC(y, m - 1, Math.min(d, last)))).getTime();
};

// 법정 납부일(12월 결산 기준). 금액이 들어온 항목만 표에 올라가요.
// cite는 사람이 원문을 확인할 곳이에요.
const STATUTORY = [
  { key: "withholdingMonthly", label: "원천세(지난달 지급분)", months: "all", day: 10, cite: "소득세법 제128조" },
  { key: "socialInsuranceMonthly", label: "4대보험료(지난달분)", months: "all", day: 10, cite: "국민건강보험법 제78조 등" },
  { key: "vatFinal", label: "부가세 확정신고 납부", months: [1, 7], day: 25, cite: "부가가치세법 제49조" },
  { key: "vatPreliminary", label: "부가세 예정신고·예정고지 납부", months: [4, 10], day: 25, cite: "부가가치세법 제48조" },
  { key: "corpTax", label: "법인세(12월 결산)", months: [3], day: 31, cite: "법인세법 제60조·제64조" },
  { key: "corpLocalTax", label: "법인지방소득세", months: [4], day: 30, cite: "지방세법 제103조의23" },
  { key: "corpInterim", label: "법인세 중간예납", months: [8], day: 31, cite: "법인세법 제63조" },
  { key: "incomeTax", label: "종합소득세+개인지방소득세", months: [5], day: 31, cite: "소득세법 제70조, 지방세법 제95조" },
  { key: "incomeInterim", label: "종합소득세 중간예납(고지)", months: [11], day: 30, cite: "소득세법 제65조" },
];

const EXAMPLE = {
  start: "2026-12-28",
  weeks: 13,
  openingCash: 80_000_000,
  minCash: 30_000_000,
  recurring: [
    { label: "카드·PG 정산 입금", amount: 18_000_000, every: "week" },
    { label: "급여(세후)", amount: -32_000_000, every: "month", day: 25 },
    { label: "임차료", amount: -5_500_000, every: "month", day: 1 },
  ],
  oneOff: [{ date: "2027-02-15", label: "장비 잔금", amount: -20_000_000 }],
  receivables: [{ label: "A사 11월 세금계산서", amount: 44_000_000, due: "2027-01-31", collectRate: 0.9 }],
  statutory: { withholdingMonthly: 2_100_000, socialInsuranceMonthly: 6_400_000, vatFinal: 14_000_000, corpTax: 13_000_000, corpLocalTax: 1_300_000 },
};

function events(x, t0, t1) {
  const out = [];
  const months = [];
  for (let t = Date.UTC(new Date(t0).getUTCFullYear(), new Date(t0).getUTCMonth(), 1); t <= t1; ) {
    const d = new Date(t);
    months.push([d.getUTCFullYear(), d.getUTCMonth() + 1]);
    t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
  }
  for (const r of x.recurring || []) {
    if (r.every === "week") {
      for (let t = t0; t <= t1; t += 7 * DAY) out.push({ t, label: r.label, amount: num(r.amount), kind: "반복" });
    } else {
      for (const [y, m] of months) {
        const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
        out.push({ t: Date.UTC(y, m - 1, Math.min(num(r.day) || 1, last)), label: r.label, amount: num(r.amount), kind: "반복" });
      }
    }
  }
  for (const o of x.oneOff || []) {
    const t = nextBiz(utc(o.date));
    out.push({ t, label: o.label + (t !== utc(o.date) ? ` (${o.date} 휴일 → 다음 영업일)` : ""), amount: num(o.amount), kind: "한 번" });
  }
  for (const r of x.receivables || []) {
    const rate = r.collectRate === undefined ? 1 : Math.max(0, Math.min(1, num(r.collectRate)));
    const t = nextBiz(utc(r.due));
    out.push({ t, label: `${r.label} 회수(${Math.round(rate * 100)}%)` + (t !== utc(r.due) ? ` (${r.due} 휴일 → 다음 영업일)` : ""), amount: Math.round(num(r.amount) * rate), kind: "받을 돈" });
  }
  const st = x.statutory || {};
  for (const s of STATUTORY) {
    const amount = num(st[s.key]);
    if (!amount) continue;
    for (const [y, m] of months) {
      if (s.months !== "all" && !s.months.includes(m)) continue;
      out.push({ t: roll(y, m, s.day), label: s.label, amount: -Math.abs(amount), kind: "세금·보험", cite: s.cite });
    }
  }
  return out.filter((e) => e.t >= t0 && e.t <= t1);
}

export function cashForecast(x) {
  const weeks = Math.max(1, Math.min(52, num(x.weeks) || 13));
  const t0 = utc(x.start);
  const t1 = t0 + weeks * 7 * DAY - DAY;
  const ev = events(x, t0, t1).sort((a, b) => a.t - b.t);
  let cash = num(x.openingCash);
  const minCash = num(x.minCash);
  const rows = [];
  for (let w = 0; w < weeks; w++) {
    const ws = t0 + w * 7 * DAY;
    const we = ws + 6 * DAY;
    const items = ev.filter((e) => e.t >= ws && e.t <= we);
    const inflow = items.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0);
    const outflow = items.filter((e) => e.amount < 0).reduce((s, e) => s + e.amount, 0);
    const opening = cash;
    cash = opening + inflow + outflow;
    rows.push({ week: w + 1, from: iso(ws), to: iso(we), opening, inflow, outflow, closing: cash, belowMin: cash < minCash, items: items.map((e) => ({ date: iso(e.t), label: e.label, amount: e.amount, kind: e.kind, ...(e.cite ? { cite: e.cite } : {}) })) });
  }
  const low = rows.reduce((a, r) => (r.closing < a.closing ? r : a), rows[0]);
  const years = [...new Set(rows.flatMap((r) => [r.from.slice(0, 4), r.to.slice(0, 4)]))].map(Number);
  const warnings = [];
  if (years.some((y) => !holidaysKnown(y))) warnings.push(`공휴일 목록이 없는 해(${years.filter((y) => !holidaysKnown(y)).join(", ")})는 주말만 미뤘어요.`);
  if (rows.some((r) => r.belowMin)) warnings.push(`최소 보유 현금 ${minCash.toLocaleString("ko-KR")}원 아래로 내려가는 주가 ${rows.filter((r) => r.belowMin).length}개예요. 가장 낮은 주는 ${low.week}주차(${low.from}~${low.to}).`);
  if (!x.statutory || !Object.values(x.statutory).some(Boolean)) warnings.push("세금·4대보험 금액을 안 넣었어요. 원천세·4대보험·부가세를 빼면 자금표가 실제보다 좋아 보여요.");
  return {
    asOf: CASH_FORECAST_AS_OF,
    weeks: rows,
    summary: { opening: num(x.openingCash), closing: cash, lowest: { week: low.week, from: low.from, closing: low.closing }, weeksBelowMin: rows.filter((r) => r.belowMin).map((r) => r.week), taxAndInsuranceOut: ev.filter((e) => e.kind === "세금·보험").reduce((s, e) => s + e.amount, 0) },
    warnings,
    note: "납부일은 12월 결산 기준 법정 기한이고 주말·공휴일이면 다음 영업일로 옮겼어요. 반기납부 원천세, 다른 결산월, 분납, 연장은 oneOff로 직접 넣어요.",
  };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const arg = process.argv[2];
  if (!arg || arg === "help") {
    console.log("node scripts/cash-forecast.mjs '<JSON>'\nstatutory 키: " + STATUTORY.map((s) => `${s.key}(${s.label})`).join(", ") + "\n예시:\n" + JSON.stringify(EXAMPLE, null, 2));
    process.exit(0);
  }
  try {
    console.log(JSON.stringify(cashForecast(JSON.parse(arg)), null, 2));
  } catch (e) {
    console.error(String(e.message || e));
    process.exit(1);
  }
}
