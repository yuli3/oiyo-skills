// node --test scripts/test.mjs  — 손으로 검산한 값과 맞는지 봐요.
import test from "node:test";
import assert from "node:assert/strict";
import { riskStats } from "./lib.mjs";
import { simulate, targets, backtest } from "./backtest.mjs";
import { MODES } from "./risk.mjs";

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("riskStats: +10%, -20%, +10% → 총 -3.2%, 최대 낙폭 -20%", () => {
  const s = riskStats([0.1, -0.2, 0.1], { periodsPerYear: 3 });
  near(s.totalReturn, 1.1 * 0.8 * 1.1 - 1);
  near(s.maxDrawdown, -0.2);
  near(s.cagr, s.totalReturn); // 1년
});

test("simulate: t일 신호는 t+1일 시가에 체결, 매도 때만 거래세", () => {
  const bars = [
    { date: "2026-01-02", open: 100, high: 100, low: 100, close: 100 },
    { date: "2026-01-05", open: 110, high: 120, low: 110, close: 120 },
    { date: "2026-01-06", open: 130, high: 130, low: 130, close: 130 },
    { date: "2026-01-07", open: 125, high: 125, low: 125, close: 125 },
  ];
  // 첫날 종가에 매수 신호 → 둘째 날 시가 110에 삼, 셋째 날 종가 신호로 넷째 날 시가 125에 팖
  const { rets, trades } = simulate(bars, [1, 1, 0, 0], { commissionBps: 0, slippageBps: 0, sellTaxBps: 20 });
  near(rets[0].r, 120 / 110 - 1);
  near(rets[2].r, (125 / 130) * (1 - 0.002) - 1);
  near(trades[0].ret, (125 * 0.998) / 110 - 1);
});

test("sma-cross는 미래 가격을 보지 않아요", () => {
  const bars = Array.from({ length: 80 }, (_, i) => ({ date: `2026-${String(1 + Math.floor(i / 28)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`, open: 100 + i, high: 100 + i, low: 100 + i, close: 100 + i }));
  const a = targets(bars, "sma-cross", { fast: 5, slow: 20 });
  const b = targets([...bars.slice(0, 40), ...bars.slice(40).map((x) => ({ ...x, close: 1, open: 1, high: 1, low: 1 }))], "sma-cross", { fast: 5, slow: 20 });
  assert.deepEqual(a.slice(0, 40), b.slice(0, 40));
});

test("예시 데이터로 백테스트가 돌고 경고를 내요", () => {
  const r = backtest({ data: new URL("../examples/sample-prices.csv", import.meta.url).pathname, strategy: "sma-cross", market: "kr-kospi" });
  assert.equal(r.input.costs.sellTaxBps, 20);
  assert.ok(r.result.trades > 0);
  assert.ok(r.warnings.length > 0);
});

test("size: 3천만 원, 1% 위험, 진입 71,200 손절 67,800 → 88주인데 상한 20%면 84주", () => {
  const free = MODES.size({ account: 30e6, entry: 71200, stop: 67800, riskPct: 1, maxPositionPct: 100 });
  assert.equal(free.shares, Math.floor(300000 / 3400)); // 88
  const capped = MODES.size({ account: 30e6, entry: 71200, stop: 67800, riskPct: 1, maxPositionPct: 20 });
  assert.equal(capped.shares, Math.floor(6e6 / 71200)); // 84
});

test("size: 켈리 = p - (1-p)/b, 절반, 상한 2%", () => {
  const r = MODES.size({ account: 1e7, entry: 100, stop: 90, winRate: 0.5, avgWin: 2, avgLoss: 1, maxPositionPct: 100 });
  near(r.kelly.full, 0.25);
  near(r.kelly.used, 0.02);
});

test("breaker: 오늘 -2% 이상이면 HALTED, 연속 2번 손실이면 COOLDOWN", () => {
  const h = MODES.breaker({ account: 1e7, asOf: "2026-12-24", trades: [{ exitDate: "2026-12-24", pnl: -200000 }] });
  assert.equal(h.state, "HALTED");
  const c = MODES.breaker({ account: 1e7, asOf: "2026-12-24", trades: [{ exitDate: "2026-12-22", pnl: -1000 }, { exitDate: "2026-12-23", pnl: -1000 }] });
  assert.equal(c.state, "COOLDOWN");
});

test("gate: 계획에 없거나 위험이 커지면 NO_GO", () => {
  assert.equal(MODES.gate({ candidate: { inWrittenPlan: false, stopSet: true, plannedRisk: 1, actualRisk: 1, reason: "계획 밖 충동 매수" } }).decision, "NO_GO");
  assert.equal(MODES.gate({ candidate: { inWrittenPlan: true, stopSet: true, plannedRisk: 100, actualRisk: 200, reason: "계획서 1번 눌림목" } }).decision, "NO_GO");
});

import { profile, npsStartAge } from "./profile.mjs";

test("npsStartAge: 국민연금법 부칙 제8조 출생 연도별", () => {
  assert.deepEqual([1952, 1953, 1957, 1961, 1965, 1969, 1990].map(npsStartAge), [60, 61, 62, 63, 64, 65, 65]);
});

test("profile: 직장 66개월 + 쉼 6개월 + 사업 58개월 → 가입 124개월, 빈 달 6, 사업자 도구 연결", () => {
  const r = profile({
    asOf: "2026-12-25", birthYear: 1990,
    work: [
      { type: "employee", from: "2016-03", to: "2021-08", monthlyIncome: 3_000_000 },
      { type: "none", from: "2021-09", to: "2022-02" },
      { type: "business", from: "2022-03", to: null, sector: "retail", monthlyIncome: 4_000_000 },
    ],
    business: { annualSales: 150_000_000, purchases: 90_000_000 },
  });
  assert.match(r.facts[0].text, /124개월/);
  assert.match(r.facts[1].text, /6개월/);
  const tools = r.runs.map((q) => q.tool);
  assert.ok(tools.includes("compare_kr_general_vs_simplified_vat"));
  assert.ok(!tools.includes("plan_kr_quit"));
});

test("profile: 입사 11개월이면 퇴직금 대상 아님", () => {
  const r = profile({ asOf: "2026-12-25", birthYear: 2000, work: [{ type: "employee", from: "2026-02", to: null, monthlyIncome: 2_500_000 }] });
  assert.match(r.facts.find((f) => f.topic === "퇴직금").text, /대상이 아니에요/);
});

test("profile: 사업자 + 집 목표면 고용보험·노란우산·청약 줄이 들어가고, 상품 이름은 없음", () => {
  const r = profile({ asOf: "2026-12-25", birthYear: 1991, goals: ["집 사기"], work: [{ type: "business", from: "2023-01", to: null, sector: "retail", monthlyIncome: 3_500_000 }] });
  const items = r.checklist.map((c) => c.item).join(" ");
  assert.match(items, /자영업자 고용보험/);
  assert.match(items, /노란우산/);
  assert.match(items, /주택청약/);
  assert.doesNotMatch(items, /청년미래적금/); // 35세
});
