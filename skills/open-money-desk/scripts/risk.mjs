#!/usr/bin/env node
// 위험 관리 계산 네 가지. 주문·시세 조회는 하지 않아요(사용자가 준 숫자만 써요).
//   size      : 한 번 거래에 몇 주까지(고정 비율·ATR·켈리 절반) + 한 종목 상한
//   portfolio : 보유 비중과 수익률 CSV → 변동성·VaR·CVaR·최대 낙폭·상관·쏠림(HHI)
//   breaker   : 매매 일지 → 오늘 새 위험을 져도 되는지(일·주·월 손실 한도, 연속 손실 쉬기)
//   gate      : 주문 전 점검표 → GO / NO_GO / REVIEW
//
// 사용: node scripts/risk.mjs '<JSON 또는 JSON 파일>'     예시: node scripts/risk.mjs help

import path from "node:path";
import fs from "node:fs";
import { AS_OF, readArg, parseCsv, riskStats, mean, stdev, printOut, fmtPct } from "./lib.mjs";

const EXAMPLES = {
  size: { mode: "size", account: 30_000_000, entry: 71_200, stop: 67_800, riskPct: 1, maxPositionPct: 20, lot: 1 },
  sizeAtr: { mode: "size", account: 30_000_000, entry: 71_200, atr: 1_900, atrMult: 2, riskPct: 1 },
  kelly: { mode: "size", account: 30_000_000, entry: 71_200, stop: 67_800, winRate: 0.45, avgWin: 2.2, avgLoss: 1 },
  portfolio: { mode: "portfolio", returns: "examples/sample-returns.csv", weights: { A: 0.5, B: 0.3, C: 0.2 }, value: 50_000_000 },
  breaker: {
    mode: "breaker", account: 30_000_000, asOf: "2026-12-24",
    trades: [
      { exitDate: "2026-12-21", pnl: -280_000 },
      { exitDate: "2026-12-23", pnl: -310_000 },
      { exitDate: "2026-12-24", pnl: -150_000 },
    ],
  },
  gate: {
    mode: "gate",
    candidate: { symbol: "예시전자", inWrittenPlan: true, stopSet: true, plannedRisk: 300_000, actualRisk: 300_000, minutesSinceLastLoss: 240, reason: "20일선 위 눌림 매수, 계획서 3번" },
    breaker: "TRADING_ALLOWED",
  },
};

const LIMITS = { maxDailyLossPct: 2, maxWeeklyLossPct: 5, maxMonthlyLossPct: 8, losingStreak: 2, cooldownHours: 24 };

function size(x) {
  const { account, entry } = x;
  if (!(account > 0 && entry > 0)) throw new Error("account(계좌 금액)와 entry(진입가)가 필요해요.");
  const lot = x.lot || 1;
  let stop = x.stop, method;
  if (x.atr) { stop = entry - x.atr * (x.atrMult || 2); method = `ATR ${x.atrMult || 2}배 손절`; }
  if (!(stop > 0 && stop < entry)) throw new Error("손절가(stop)는 0보다 크고 진입가보다 낮아야 해요(롱 기준). ATR이면 atr를 주세요.");
  const perShare = entry - stop;
  let riskPct = x.riskPct, kelly = null;
  if (x.winRate !== undefined) {
    const b = x.avgWin / x.avgLoss, p = x.winRate;
    const f = p - (1 - p) / b;
    kelly = { full: f, half: f / 2, used: Math.min(Math.max(f / 2, 0), (x.kellyCapPct ?? 2) / 100) };
    riskPct = kelly.used * 100;
    method = `켈리 절반(상한 ${x.kellyCapPct ?? 2}%)`;
  }
  if (!(riskPct >= 0)) throw new Error("riskPct(한 번에 잃어도 되는 계좌 %)를 주세요. 보통 0.5~2.");
  method ||= "고정 비율";
  const riskBudget = account * riskPct / 100;
  let shares = Math.floor(riskBudget / perShare / lot) * lot;
  const capPct = x.maxPositionPct ?? 25;
  const capShares = Math.floor(account * capPct / 100 / entry / lot) * lot;
  const capped = shares > capShares;
  shares = Math.min(shares, capShares);
  const scenarios = [0.5, 1, 1.5, 2].map((rp) => {
    const s = Math.min(Math.floor(account * rp / 100 / perShare / lot) * lot, capShares);
    return { riskPct: rp, shares: s, value: s * entry, loss: s * perShare };
  });
  const warnings = [];
  if (riskPct > 2) warnings.push("한 번에 계좌의 2%가 넘는 위험이에요. 연속 손실 5번이면 10% 넘게 빠져요.");
  if (kelly && kelly.full <= 0) warnings.push("기록상 기대값이 0 이하예요(켈리 ≤ 0). 이 규칙으로는 걸지 않는 게 계산 결과예요.");
  if (capped) warnings.push(`한 종목 상한 ${capPct}%에 걸려 줄였어요.`);
  if (perShare / entry < 0.01) warnings.push("손절 폭이 1%보다 좁아요. 하루 흔들림에 쉽게 걸려요(ATR과 비교).");
  return {
    asOf: AS_OF, mode: "size", method,
    perShareRisk: perShare, stop, riskPct, riskBudget,
    shares, positionValue: shares * entry, positionPct: (shares * entry) / account, maxLoss: shares * perShare,
    kelly, scenarios, warnings,
    summary: `${method}: ${shares.toLocaleString("ko-KR")}주(약 ${Math.round(shares * entry).toLocaleString("ko-KR")}원, 계좌의 ${fmtPct((shares * entry) / account)}), 손절 ${stop.toLocaleString("ko-KR")}에서 최대 손실 ${Math.round(shares * perShare).toLocaleString("ko-KR")}원`,
  };
}

function portfolio(x) {
  const file = path.isAbsolute(x.returns) ? x.returns : path.resolve(process.cwd(), x.returns);
  const rows = parseCsv(fs.readFileSync(file, "utf8"));
  const names = Object.keys(x.weights);
  const sumW = names.reduce((s, k) => s + x.weights[k], 0);
  const w = Object.fromEntries(names.map((k) => [k, x.weights[k] / sumW]));
  const series = Object.fromEntries(names.map((k) => [k, rows.map((r) => Number(r[k.toLowerCase()]))]));
  for (const k of names) if (series[k].some((v) => !Number.isFinite(v))) throw new Error(`${k} 열에 숫자가 아닌 값이 있어요(머리글 date,${names.join(",")}; 값은 0.012 같은 기간 수익률).`);
  const port = rows.map((_, i) => names.reduce((s, k) => s + w[k] * series[k][i], 0));
  const ppy = x.periodsPerYear || 252;
  const stats = riskStats(port, { periodsPerYear: ppy, rf: x.rf ?? 0 });
  const corr = {};
  for (const a of names) for (const b of names) if (a < b) {
    const ma = mean(series[a]), mb = mean(series[b]);
    const cov = series[a].reduce((s, v, i) => s + (v - ma) * (series[b][i] - mb), 0) / (rows.length - 1);
    corr[`${a}~${b}`] = cov / (stdev(series[a]) * stdev(series[b]));
  }
  const vol = Object.fromEntries(names.map((k) => [k, stdev(series[k]) * Math.sqrt(ppy)]));
  const hhi = names.reduce((s, k) => s + w[k] ** 2, 0);
  const pVolP = stdev(port);
  const contrib = Object.fromEntries(names.map((k) => {
    const mk = mean(series[k]), mp = mean(port);
    const cov = series[k].reduce((s, v, i) => s + (v - mk) * (port[i] - mp), 0) / (rows.length - 1);
    return [k, (w[k] * cov) / (pVolP ** 2)];
  }));
  const warnings = [];
  if (hhi > 0.25) warnings.push(`쏠림 지수(HHI) ${hhi.toFixed(2)}: 사실상 ${(1 / hhi).toFixed(1)}종목에 나눠 담은 것과 같아요.`);
  for (const [k, v] of Object.entries(corr)) if (v > 0.8) warnings.push(`${k} 상관 ${v.toFixed(2)}: 둘이 거의 같이 움직여요.`);
  for (const [k, v] of Object.entries(contrib)) if (v > w[k] * 1.5 && v > 0.3) warnings.push(`${k}가 비중 ${fmtPct(w[k])}인데 위험의 ${fmtPct(v)}를 차지해요.`);
  if (rows.length < ppy) warnings.push("수익률이 1년 치도 안 돼요. VaR·상관이 흔들려요.");
  const value = x.value || 0;
  return {
    asOf: AS_OF, mode: "portfolio", periods: rows.length, weights: w,
    stats, volatilityByAsset: vol, correlation: corr, riskContribution: contrib,
    effectiveHoldings: 1 / hhi, hhi,
    money: value ? { var95: value * stats.var95, cvar95: value * stats.cvar95, worstDrawdown: value * stats.maxDrawdown } : null,
    warnings,
    summary: `연 변동성 ${fmtPct(stats.volatility)}, 최대 낙폭 ${fmtPct(stats.maxDrawdown)}, 하루 95% VaR ${fmtPct(stats.var95, 2)}${value ? `(약 ${Math.round(value * stats.var95).toLocaleString("ko-KR")}원)` : ""}, 실질 종목 수 ${(1 / hhi).toFixed(1)}`,
  };
}

const dayMs = 86_400_000;
const d0 = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));

function breaker(x) {
  const L = { ...LIMITS, ...(x.limits || {}) };
  const asOf = x.asOf || new Date().toISOString().slice(0, 10);
  const t = d0(asOf);
  const dow = (new Date(t).getUTCDay() + 6) % 7; // 월=0
  const weekStart = t - dow * dayMs, monthStart = Date.UTC(+asOf.slice(0, 4), +asOf.slice(5, 7) - 1, 1);
  const trades = (x.trades || []).filter((q) => Number.isFinite(q.pnl) && q.exitDate && d0(q.exitDate) <= t).sort((a, b) => (a.exitDate < b.exitDate ? -1 : 1));
  const sum = (from) => trades.filter((q) => d0(q.exitDate) >= from).reduce((s, q) => s + q.pnl, 0);
  const day = sum(t), week = sum(weekStart), month = sum(monthStart);
  let streak = 0;
  for (const q of [...trades].reverse()) { if (q.pnl < 0) streak++; else break; }
  const rules = [];
  const pct = (v) => (-v / x.account) * 100;
  if (pct(day) >= L.maxDailyLossPct) rules.push({ rule: "일 손실 한도", value: pct(day), limit: L.maxDailyLossPct, state: "HALTED", until: "다음 거래일" });
  if (pct(week) >= L.maxWeeklyLossPct) rules.push({ rule: "주 손실 한도", value: pct(week), limit: L.maxWeeklyLossPct, state: "HALTED", until: "다음 주 첫 거래일" });
  if (pct(month) >= L.maxMonthlyLossPct) rules.push({ rule: "월 손실 한도", value: pct(month), limit: L.maxMonthlyLossPct, state: "HALTED", until: "다음 달 첫 거래일" });
  if (streak >= L.losingStreak) rules.push({ rule: `연속 손실 ${streak}번`, value: streak, limit: L.losingStreak, state: "COOLDOWN", until: `마지막 손실 뒤 ${L.cooldownHours}시간` });
  const state = rules.some((r) => r.state === "HALTED") ? "HALTED" : rules.length ? "COOLDOWN" : "TRADING_ALLOWED";
  return {
    asOf, mode: "breaker", limits: L, state,
    pnl: { day, week, month, dayPct: -pct(day), weekPct: -pct(week), monthPct: -pct(month) },
    losingStreak: streak, triggered: rules,
    summary: state === "TRADING_ALLOWED" ? "오늘 새 위험을 져도 되는 상태예요(한도 안)." : `${state === "HALTED" ? "멈춤" : "쉬기"}: ${rules.map((r) => r.rule).join(", ")}. 새 진입 말고 일지 복기부터.`,
    note: "권고와 기록용이에요. 증권사 주문을 막지는 않아요.",
  };
}

function gate(x) {
  const c = x.candidate || {};
  const fails = [], reviews = [];
  if (x.breaker && x.breaker !== "TRADING_ALLOWED") fails.push(`손실 차단기 상태 ${x.breaker}`);
  if (c.inWrittenPlan !== true) (c.inWrittenPlan === false ? fails : reviews).push("미리 적어 둔 계획에 있는 진입인가요?");
  if (c.stopSet !== true) (c.stopSet === false ? fails : reviews).push("손절가를 주문 전에 정했나요?");
  if (!Number.isFinite(c.plannedRisk) || !Number.isFinite(c.actualRisk)) reviews.push("계획 위험 금액과 실제 위험 금액을 둘 다 적어 주세요.");
  else if (c.actualRisk > c.plannedRisk * 1.1) fails.push(`실제 위험 ${c.actualRisk.toLocaleString("ko-KR")}이 계획 ${c.plannedRisk.toLocaleString("ko-KR")}보다 10% 넘게 커요.`);
  if (Number.isFinite(c.minutesSinceLastLoss) && c.minutesSinceLastLoss < (x.revengeMinutes ?? 60)) fails.push(`직전 손실 뒤 ${c.minutesSinceLastLoss}분: 복수 매매 위험(기준 ${x.revengeMinutes ?? 60}분).`);
  if (!c.reason || String(c.reason).trim().length < 8) reviews.push("진입 이유를 한 문장으로 적어 주세요(일지용).");
  const decision = fails.length ? "NO_GO" : reviews.length ? "REVIEW" : "GO";
  return { asOf: AS_OF, mode: "gate", symbol: c.symbol, decision, fails, reviews, summary: { GO: "점검 통과. 주문은 직접 내세요.", NO_GO: `멈춤: ${fails.join(" / ")}`, REVIEW: `확인 필요: ${reviews.join(" / ")}` }[decision], note: "주문을 내거나 막지 않아요. 결과를 일지에 남기세요." };
}

export const MODES = { size, portfolio, breaker, gate };

if (import.meta.url === `file://${process.argv[1]}`) {
  const { help, input } = readArg(process.argv[2], null);
  if (help) {
    console.log("mode: size | portfolio | breaker | gate. 예시:");
    for (const [k, v] of Object.entries(EXAMPLES)) console.log(`# ${k}\n${JSON.stringify(v)}`);
    process.exit(0);
  }
  const fn = MODES[input.mode];
  if (!fn) throw new Error(`mode를 주세요: ${Object.keys(MODES).join(", ")}`);
  printOut(fn(input));
}
