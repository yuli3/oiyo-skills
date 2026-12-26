#!/usr/bin/env node
// 매매 규칙 백테스트(롱 전용, 한 종목). 주문은 내지 않아요: 과거 가격으로 "이 규칙을 따랐다면"만 계산해요.
// 미래 엿보기 방지: t일 종가로 신호를 만들고 t+1일 시가에 체결해요.
// 비용: 매수·매도 수수료 + 슬리피지, 매도 때 거래세(시장 프리셋). 연 단위 양도세는 여기서 빼고 SKILL.md 절차로 따로 봐요.
// 함께 내는 것: 기간 쪼개기(학습/검증), 비용 2배, 변수 ±25·50% 이웃 점검, 해마다 수익률, 경고 문장.
//
// 사용: node scripts/backtest.mjs '<JSON 또는 JSON 파일>'     예시: node scripts/backtest.mjs help

import path from "node:path";
import { AS_OF, readArg, loadBars, riskStats, mean, printOut, fmtPct } from "./lib.mjs";

// 거래세(매도 때만, bp = 0.01%). 2026-01-01 이후 매도분: 코스피 증권거래세 0.05% + 농어촌특별세 0.15%,
// 코스닥 0.20%, 코넥스 0.10% (증권거래세법 시행령 제5조, 농어촌특별세법 제5조). 미국은 SEC fee가 아주 작아 0으로 둬요.
export const MARKETS = {
  "kr-kospi": { sellTaxBps: 20, label: "코스피(거래세 0.05% + 농특세 0.15%)" },
  "kr-kosdaq": { sellTaxBps: 20, label: "코스닥(거래세 0.20%)" },
  "kr-konex": { sellTaxBps: 10, label: "코넥스(거래세 0.10%)" },
  "kr-etf": { sellTaxBps: 0, label: "국내 상장 ETF(증권거래세 없음)" },
  us: { sellTaxBps: 0, label: "미국 주식(SEC fee 무시, 양도세는 연 단위)" },
  crypto: { sellTaxBps: 0, label: "가상자산(한국 과세 2029-01-01로 연기)" },
  none: { sellTaxBps: 0, label: "비용 없음(비교용)" },
};

const EXAMPLE = {
  data: "examples/sample-prices.csv",
  strategy: "sma-cross",
  params: { fast: 20, slow: 60 },
  market: "kr-kospi",
  commissionBps: 1.5,
  slippageBps: 5,
  rf: 0.03,
  trainRatio: 0.7,
  variantsTried: 1,
};

const PARAM_DEFAULTS = {
  "buy-hold": {},
  "sma-cross": { fast: 20, slow: 60 },
  breakout: { entry: 55, exit: 20 },
  "rsi-revert": { period: 14, low: 30, high: 55, maxHold: 10 },
  momentum: { lookback: 126 },
};

const sma = (c, i, n) => (i + 1 < n ? NaN : mean(c.slice(i + 1 - n, i + 1)));

function rsiSeries(c, n) {
  const out = new Array(c.length).fill(NaN);
  let g = 0, l = 0;
  for (let i = 1; i < c.length; i++) {
    const d = c[i] - c[i - 1];
    const up = Math.max(d, 0), dn = Math.max(-d, 0);
    if (i <= n) { g += up / n; l += dn / n; if (i === n) out[i] = l ? 100 - 100 / (1 + g / l) : 100; }
    else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n; out[i] = l ? 100 - 100 / (1 + g / l) : 100; }
  }
  return out;
}

/** 종가까지의 정보만으로 다음 날 가질 비중(0 또는 1)을 정해요. */
export function targets(bars, strategy, p, stopPct = 0) {
  const c = bars.map((b) => b.close);
  const t = new Array(bars.length).fill(0);
  const rsi = strategy === "rsi-revert" ? rsiSeries(c, p.period) : null;
  let pos = 0, held = 0, entry = 0;
  for (let i = 0; i < bars.length; i++) {
    let want = pos;
    if (strategy === "buy-hold") want = 1;
    else if (strategy === "sma-cross") {
      const f = sma(c, i, p.fast), s = sma(c, i, p.slow);
      want = Number.isFinite(f) && Number.isFinite(s) && f > s ? 1 : 0;
    } else if (strategy === "momentum") {
      want = i >= p.lookback && c[i] / c[i - p.lookback] - 1 > 0 ? 1 : 0;
    } else if (strategy === "breakout") {
      if (i >= p.entry) {
        const hi = Math.max(...bars.slice(i - p.entry, i).map((b) => b.high));
        const lo = Math.min(...bars.slice(Math.max(0, i - p.exit), i).map((b) => b.low));
        if (!pos && c[i] > hi) want = 1;
        else if (pos && c[i] < lo) want = 0;
      }
    } else if (strategy === "rsi-revert") {
      if (!pos && rsi[i] < p.low) want = 1;
      else if (pos && (rsi[i] > p.high || held >= p.maxHold)) want = 0;
    } else throw new Error(`모르는 전략: ${strategy} (가능: ${Object.keys(PARAM_DEFAULTS).join(", ")})`);
    if (pos && stopPct > 0 && c[i] <= entry * (1 - stopPct)) want = 0; // 손절: 종가 기준, 다음 날 시가에 나감
    if (want && !pos) { entry = c[i]; held = 0; }
    if (want) held++;
    pos = want;
    t[i] = want;
  }
  return t;
}

/** 비중 배열로 하루 수익률과 거래 목록을 만들어요. t[i]는 i+1일 시가부터 적용돼요. */
export function simulate(bars, t, { commissionBps = 0, slippageBps = 0, sellTaxBps = 0 } = {}) {
  const buyCost = (commissionBps + slippageBps) / 1e4;
  const sellCost = (commissionBps + slippageBps + sellTaxBps) / 1e4;
  const rets = [], trades = [];
  let pos = 0, open = null, costPaid = 0;
  for (let i = 1; i < bars.length; i++) {
    const b = bars[i], prev = bars[i - 1];
    const want = t[i - 1];
    let r = (1 + pos * (b.open / prev.close - 1));
    if (want !== pos) {
      const cost = want > pos ? buyCost : sellCost;
      r *= 1 - cost;
      costPaid += cost;
      if (want > pos) open = { entryDate: b.date, entryPrice: b.open * (1 + slippageBps / 1e4) };
      else if (open) {
        const exit = b.open * (1 - slippageBps / 1e4);
        // 산 돈 = 체결가 × (1+수수료), 판 돈 = 체결가 × (1-수수료-거래세). 슬리피지는 체결가에 이미 들어 있어요.
        const ret = (exit * (1 - (commissionBps + sellTaxBps) / 1e4)) / (open.entryPrice * (1 + commissionBps / 1e4)) - 1;
        trades.push({ ...open, exitDate: b.date, exitPrice: exit, ret });
        open = null;
      }
      pos = want;
    }
    r *= 1 + pos * (b.close / b.open - 1);
    rets.push({ date: b.date, r: r - 1, pos });
  }
  if (open) {
    const last = bars.at(-1);
    trades.push({ ...open, exitDate: `${last.date}(보유 중)`, exitPrice: last.close, ret: last.close / open.entryPrice - 1, open: true });
  }
  return { rets, trades, costPaid };
}

function tradeStats(trades) {
  const closed = trades.filter((x) => !x.open);
  const wins = closed.filter((x) => x.ret > 0), losses = closed.filter((x) => x.ret <= 0);
  const gw = wins.reduce((s, x) => s + x.ret, 0), gl = -losses.reduce((s, x) => s + x.ret, 0);
  return {
    trades: closed.length,
    winRate: closed.length ? wins.length / closed.length : null,
    avgWin: wins.length ? gw / wins.length : null,
    avgLoss: losses.length ? -gl / losses.length : null,
    profitFactor: gl ? gw / gl : null,
    expectancy: closed.length ? mean(closed.map((x) => x.ret)) : null,
  };
}

function run(bars, strategy, params, costs, opts) {
  const t = targets(bars, strategy, params, opts.stopPct);
  const sim = simulate(bars, t, costs);
  const r = sim.rets.map((x) => x.r);
  return {
    ...riskStats(r, opts),
    exposure: mean(sim.rets.map((x) => x.pos)),
    ...tradeStats(sim.trades),
    sim,
  };
}

const brief = (s) => s && { cagr: s.cagr, sharpe: s.sharpe, maxDrawdown: s.maxDrawdown, totalReturn: s.totalReturn, trades: s.trades };

export function backtest(x) {
  const strategy = x.strategy || "sma-cross";
  const params = { ...PARAM_DEFAULTS[strategy], ...(x.params || {}) };
  const market = MARKETS[x.market || "none"];
  if (!market) throw new Error(`모르는 market: ${x.market} (가능: ${Object.keys(MARKETS).join(", ")})`);
  const costs = { commissionBps: x.commissionBps ?? 1.5, slippageBps: x.slippageBps ?? 5, sellTaxBps: x.sellTaxBps ?? market.sellTaxBps };
  const opts = { periodsPerYear: x.periodsPerYear || 252, rf: x.rf ?? 0, stopPct: x.stopPct || 0 };
  const src = x.bars || (path.isAbsolute(x.data) ? x.data : path.resolve(process.cwd(), x.data));
  const { bars, dupes } = loadBars(src);
  if (bars.length < 60) throw new Error(`가격이 ${bars.length}개뿐이에요. 최소 60개(권장 5년 이상)가 필요해요.`);

  const base = run(bars, strategy, params, costs, opts);
  const hold = run(bars, "buy-hold", {}, costs, opts);
  const doubled = run(bars, strategy, params, { ...costs, commissionBps: costs.commissionBps * 2, slippageBps: costs.slippageBps * 2 }, opts);

  // 기간 쪼개기: 앞 trainRatio 구간과 뒤 구간을 따로 돌려요(변수는 같음). 지표 계산용 워밍업은 앞 구간에서 빌려 와요.
  const split = Math.floor(bars.length * (x.trainRatio ?? 0.7));
  const warm = Math.max(0, ...Object.values(params).filter(Number.isFinite)) + 1;
  const inS = run(bars.slice(0, split), strategy, params, costs, opts);
  const outBars = bars.slice(Math.max(0, split - warm));
  const outRun = (() => {
    const t = targets(outBars, strategy, params, opts.stopPct);
    const sim = simulate(outBars, t, costs);
    const r = sim.rets.slice(Math.min(warm, split) - 1).map((q) => q.r);
    return { ...riskStats(r, opts), ...tradeStats(sim.trades.filter((q) => q.entryDate >= bars[split].date)) };
  })();

  // 변수 이웃: 숫자 변수 하나씩 0.5·0.75·1.25·1.5배로 바꿔 봐요.
  const neighbors = [];
  for (const [k, v] of Object.entries(params)) {
    if (!Number.isFinite(v) || ["low", "high"].includes(k)) continue;
    for (const m of [0.5, 0.75, 1.25, 1.5]) {
      const p2 = { ...params, [k]: Math.max(1, Math.round(v * m)) };
      if (strategy === "sma-cross" && p2.fast >= p2.slow) continue;
      const s = run(bars, strategy, p2, costs, opts);
      neighbors.push({ change: `${k} ${v}→${p2[k]}`, ...brief(s) });
    }
  }
  const okNeighbors = neighbors.filter((n) => n.totalReturn > 0 && base.sharpe && n.sharpe >= base.sharpe * 0.5).length;

  // 변수 격자: 숫자 변수 둘까지 0.5~2배 조합을 모두 돌려 지금 변수가 몇 등인지 봐요("제일 좋았다"가 진짜인지).
  const keys = Object.keys(params).filter((k) => Number.isFinite(params[k]) && !["low", "high"].includes(k)).slice(0, 2);
  const mults = [0.5, 0.75, 1, 1.25, 1.5, 2];
  let combos = [{}];
  for (const k of keys) combos = combos.flatMap((c) => mults.map((m) => ({ ...c, [k]: Math.max(1, Math.round(params[k] * m)) })));
  const grid = combos
    .map((c) => ({ ...params, ...c }))
    .filter((p2) => !(strategy === "sma-cross" && p2.fast >= p2.slow))
    .map((p2) => ({ params: p2, sharpe: run(bars, strategy, p2, costs, opts).sharpe }))
    .sort((a, b) => (b.sharpe ?? -9) - (a.sharpe ?? -9));
  const rank = grid.findIndex((g) => JSON.stringify(g.params) === JSON.stringify(params)) + 1;
  const sharpes = grid.map((g) => g.sharpe).filter(Number.isFinite);

  // 해마다
  const byYear = {};
  for (const q of base.sim.rets) {
    const y = q.date.slice(0, 4);
    byYear[y] = (byYear[y] ?? 1) * (1 + q.r);
  }
  const years = Object.fromEntries(Object.entries(byYear).map(([y, v]) => [y, v - 1]));
  const posYears = Object.values(years).filter((v) => v > 0).length;

  const warnings = [];
  if (dupes) warnings.push(`같은 날짜가 ${dupes}번 겹쳐요. 데이터부터 고치세요.`);
  if (base.years < 5) warnings.push(`기간이 ${base.years.toFixed(1)}년이에요. 상승·하락장을 다 담으려면 5년 이상(권장 10년)이 필요해요.`);
  if (base.trades < 30) warnings.push(`끝난 거래가 ${base.trades}번이에요. 30번 미만이면 우연과 구별이 안 돼요(100번 이상 권장).`);
  if (inS.sharpe > 0 && outRun.sharpe !== null && outRun.sharpe < inS.sharpe * 0.5) warnings.push("검증 구간 샤프가 학습 구간의 절반도 안 돼요: 과최적화 의심.");
  if (base.totalReturn > 0 && doubled.totalReturn <= 0) warnings.push("비용을 2배로 하면 손실이에요: 비용에 약한 규칙.");
  if (neighbors.length && okNeighbors / neighbors.length < 0.6) warnings.push(`변수를 조금 바꾸면 무너져요(이웃 ${neighbors.length}개 중 ${okNeighbors}개만 버팀): 뾰족한 봉우리일 수 있어요.`);
  if (base.sharpe !== null && hold.sharpe !== null && base.sharpe <= hold.sharpe && base.maxDrawdown <= hold.maxDrawdown) warnings.push("그냥 사서 들고 있기보다 수익·낙폭 둘 다 못해요.");
  if ((x.variantsTried ?? 1) > 1) warnings.push(`지금까지 ${x.variantsTried}가지를 시험했어요. 많이 시험할수록 가장 좋은 결과는 운일 가능성이 커요(검증 구간·새 데이터로 다시 확인).`);
  if (!x.variantsTried) warnings.push("몇 가지 변형을 시험했는지 기록하세요(variantsTried). 버린 것까지 세요.");

  const strip = ({ sim, ...rest }) => rest;
  return {
    asOf: AS_OF,
    note: "과거 가격으로 한 계산이에요. 미래 수익을 보장하지 않고, 매수·매도 권유가 아니에요. 주문 기능은 없어요.",
    input: { strategy, params, market: x.market || "none", marketLabel: market.label, costs, bars: bars.length, from: bars[0].date, to: bars.at(-1).date, stopPct: opts.stopPct },
    result: strip(base),
    buyHold: brief(hold),
    costsDoubled: brief(doubled),
    walkForward: { split: bars[split].date, inSample: brief(inS), outOfSample: brief(outRun) },
    neighbors: { holding: `${okNeighbors}/${neighbors.length}`, list: neighbors },
    grid: { rank: `${rank}/${grid.length}`, sharpeRange: sharpes.length ? [Math.min(...sharpes), Math.max(...sharpes)] : null, best: grid.slice(0, 3) },
    execution: "t일 종가로 신호, t+1일 시가에 체결(미래 엿보기 없음). 롱 전용, 한 번에 전액.",
    years,
    positiveYears: `${posYears}/${Object.keys(years).length}`,
    lastTrades: base.sim.trades.slice(-10),
    warnings,
    summary: `${strategy} ${JSON.stringify(params)}: 연 ${fmtPct(base.cagr)}, 최대 낙폭 ${fmtPct(base.maxDrawdown)}, 샤프 ${base.sharpe?.toFixed(2) ?? "—"}, 거래 ${base.trades}번 | 사서 들고 있기: 연 ${fmtPct(hold.cagr)}, 낙폭 ${fmtPct(hold.maxDrawdown)}`,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { help, input } = readArg(process.argv[2], EXAMPLE);
  if (help) {
    console.log(`전략: ${Object.entries(PARAM_DEFAULTS).map(([k, v]) => `${k} ${JSON.stringify(v)}`).join(" | ")}`);
    console.log(`market: ${Object.entries(MARKETS).map(([k, v]) => `${k}=${v.label}`).join(" | ")}`);
    console.log("CSV 머리글: date, open, high, low, close(또는 adj close) — 한글 날짜·시가·고가·저가·종가도 돼요.");
    console.log(`예시 입력:\n${JSON.stringify(input, null, 2)}`);
    process.exit(0);
  }
  printOut(backtest(input));
}
