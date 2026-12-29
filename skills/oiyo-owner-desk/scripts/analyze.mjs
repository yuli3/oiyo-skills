// 장부 CSV → 경영 숫자 한 묶음 (JSON). 같은 장부면 어떤 AI가 돌려도 같은 숫자가 나온다.
import { num, sum, round, monthOf, ratio, pearson, slope, monthsBetween, minutes, weekKey } from "./lib.mjs";

const COST_KINDS = ["material", "labor", "utility", "rent", "other"];
const KIND_ALIASES = {
  매출: "sale", 판매: "sale", sale: "sale", sales: "sale",
  재료: "material", 원재료: "material", 매입: "material", material: "material", cogs: "material",
  인건비: "labor", 급여: "labor", labor: "labor", payroll: "labor",
  공과금: "utility", 공공요금: "utility", utility: "utility",
  임대료: "rent", 월세: "rent", rent: "rent",
  기타: "other", 경비: "other", other: "other", expense: "other",
  세금: "tax", tax: "tax", 자산: "asset", 설비: "asset", asset: "asset",
  대출: "loan", loan: "loan", 인출: "owner", 사장인출: "owner", owner: "owner",
};
const kindOf = (k) => KIND_ALIASES[String(k).trim().toLowerCase()] ?? KIND_ALIASES[String(k).trim()] ?? "other";
const QUALIFIED = new Set(["tax_invoice", "세금계산서", "card", "카드", "cash_receipt", "현금영수증", "계산서", "invoice"]);
const yes = (v) => /^(y|yes|true|1|포함|o)$/i.test(String(v).trim());

export const DEFAULTS = {
  kr: { currency: "KRW", vatRate: 0.1, evidenceThreshold: 30000, labor: true },
  jp: { currency: "JPY", vatRate: 0.1, evidenceThreshold: null, labor: false },
  us: { currency: "USD", vatRate: 0, evidenceThreshold: 75, labor: false },
  uk: { currency: "GBP", vatRate: 0.2, evidenceThreshold: null, labor: false },
  de: { currency: "EUR", vatRate: 0.19, evidenceThreshold: null, labor: false },
  fr: { currency: "EUR", vatRate: 0.2, evidenceThreshold: null, labor: false },
  es: { currency: "EUR", vatRate: 0.21, evidenceThreshold: null, labor: false },
  cn: { currency: "CNY", vatRate: 0.13, evidenceThreshold: null, labor: false },
  tw: { currency: "TWD", vatRate: 0.05, evidenceThreshold: null, labor: false },
  sg: { currency: "SGD", vatRate: 0.09, evidenceThreshold: null, labor: false },
  ca: { currency: "CAD", vatRate: 0.05, evidenceThreshold: null, labor: false },
  au: { currency: "AUD", vatRate: 0.1, evidenceThreshold: 82.5, labor: false },
};

export function analyze(books, opts = {}) {
  const country = (opts.country || "kr").toLowerCase();
  const cfg = { ...(DEFAULTS[country] || DEFAULTS.kr), ...opts };
  const assumptions = [];
  const tx = books.transactions.map((r) => ({ ...r, kind: kindOf(r.kind), amount: num(r.amount), vat: num(r.vat), qty: num(r.qty), month: monthOf(r.date) }))
    .filter((r) => r.date);
  const months = [...new Set(tx.map((r) => r.month))].sort();
  const asOf = opts.asOf || (tx.length ? tx.map((r) => r.date).sort().at(-1) : null);

  // ── 월별 손익·현금 ──
  const usesUtilityTable = !tx.some((r) => r.kind === "utility") && books.utilities.length > 0;
  if (usesUtilityTable) assumptions.push("공공요금은 utilities.csv 금액을 비용으로 썼어요(거래 장부에 공공요금 줄이 없음).");
  const utilByMonth = {};
  for (const u of books.utilities) utilByMonth[u.month] = (utilByMonth[u.month] || 0) + num(u.amount);
  const allMonths = [...new Set([...months, ...(usesUtilityTable ? Object.keys(utilByMonth) : [])])].sort();

  const monthly = allMonths.map((m) => {
    const rows = tx.filter((r) => r.month === m);
    const by = (k) => sum(rows.filter((r) => r.kind === k).map((r) => r.amount));
    const sales = by("sale");
    const cost = Object.fromEntries(COST_KINDS.map((k) => [k, by(k)]));
    if (usesUtilityTable) cost.utility = utilByMonth[m] || 0;
    const totalCost = sum(Object.values(cost));
    const profit = sales - totalCost;
    const cashIn = sum(rows.filter((r) => r.kind === "sale" || (r.kind === "loan" && r.amount > 0)).map((r) => r.amount + r.vat));
    const cashOut = sum(rows.filter((r) => r.kind !== "sale" && !(r.kind === "loan" && r.amount > 0)).map((r) => Math.abs(r.amount) + r.vat))
      + (usesUtilityTable ? cost.utility : 0);
    return {
      month: m, sales, ...cost, totalCost, profit,
      grossMargin: round(ratio(sales - cost.material, sales), 4),
      operatingMargin: round(ratio(profit, sales), 4),
      laborShare: round(ratio(cost.labor, sales), 4),
      cashIn, cashOut, netCash: cashIn - cashOut,
    };
  });

  // ── 성장률 ──
  const salesSeries = monthly.map((r) => r.sales);
  const growth = { months: monthly.length };
  if (monthly.length >= 2) {
    const last = monthly.at(-1), prev = monthly.at(-2);
    growth.lastMonth = last.month;
    growth.mom = round(ratio(last.sales - prev.sales, prev.sales), 4);
    const yoyMonth = monthly.find((r) => monthsBetween(r.month, last.month) === 12);
    growth.yoy = yoyMonth ? round(ratio(last.sales - yoyMonth.sales, yoyMonth.sales), 4) : null;
    const b = slope(salesSeries.map((_, i) => i), salesSeries);
    const mean = sum(salesSeries) / salesSeries.length;
    growth.trendPerMonth = round(ratio(b, mean), 4);
    if (monthly.length >= 6) {
      const head = sum(salesSeries.slice(0, 3)) / 3, tail = sum(salesSeries.slice(-3)) / 3;
      const span = monthsBetween(monthly[1].month, monthly.at(-2).month);
      growth.annualized = head > 0 && span > 0 ? round((tail / head) ** (12 / span) - 1, 4) : null;
      growth.method = "앞 3개월 평균과 뒤 3개월 평균을 이어 1년 치로 늘림(계절 영향 남아 있음)";
    }
    if (growth.yoy === null) assumptions.push("13개월치가 없어 작년 같은 달 비교는 비워 뒀어요.");
  }

  // ── 상품별 단가·이익률 ──
  const vatRate = cfg.vatRate;
  const priceAt = (material, date) => {
    const list = books.materials.filter((p) => p.material === material && (!date || p.date <= date)).sort((a, b) => a.date.localeCompare(b.date));
    return list.length ? num(list.at(-1).price) : null;
  };
  const recent = monthly.slice(-3).map((r) => r.month);
  const unitsRecent = {};
  for (const r of tx.filter((r) => r.kind === "sale" && recent.includes(r.month) && r.item)) unitsRecent[r.item] = (unitsRecent[r.item] || 0) + (r.qty || 0);
  const totalUnits = sum(Object.values(unitsRecent));
  const recentRows = monthly.slice(-3);
  const avg = (k) => (recentRows.length ? sum(recentRows.map((r) => r[k])) / recentRows.length : 0);
  const overheadPerUnit = totalUnits ? (avg("labor") + avg("utility") + avg("rent") + avg("other")) * recentRows.length / totalUnits : null;
  const laborPerUnit = totalUnits ? avg("labor") * recentRows.length / totalUnits : null;
  const missingPrices = new Set();
  const products = books.products.map((p) => {
    const price = num(p.price);
    const net = yes(p.vat_included) ? price / (1 + vatRate) : price;
    const parts = books.recipes.filter((r) => r.product === p.product).map((r) => {
      const unitPrice = priceAt(r.material, asOf);
      if (unitPrice === null) missingPrices.add(r.material);
      return { material: r.material, qty: num(r.qty_per_unit), unitPrice, cost: unitPrice === null ? 0 : num(r.qty_per_unit) * unitPrice };
    });
    const materialCost = sum(parts.map((x) => x.cost));
    const fullCost = overheadPerUnit === null ? null : materialCost + overheadPerUnit;
    return {
      product: p.product, price, netPrice: round(net, 2), materialCost: round(materialCost, 2),
      materialRatio: round(ratio(materialCost, net), 4),
      unitMargin: round(net - materialCost, 2), contributionRatio: round(ratio(net - materialCost, net), 4),
      laborPerUnit: round(laborPerUnit, 2), fullCost: round(fullCost, 2),
      fullMargin: fullCost === null ? null : round(ratio(net - fullCost, net), 4),
      unitsRecent: unitsRecent[p.product] || 0, parts,
    };
  });
  if (missingPrices.size) assumptions.push(`단가가 없는 재료: ${[...missingPrices].join(", ")} (원가에서 0으로 빠짐)`);
  if (overheadPerUnit !== null) assumptions.push("전체 원가의 인건비·고정비는 최근 3개월을 판매 개수로 똑같이 나눈 어림이에요(상품마다 손이 다르면 고쳐 주세요).");

  // ── 원재료 가격 ↔ 이익률 ──
  const materials = [...new Set(books.materials.map((m) => m.material))].map((name) => {
    const pts = books.materials.filter((m) => m.material === name).sort((a, b) => a.date.localeCompare(b.date));
    const first = num(pts[0].price), last = num(pts.at(-1).price);
    // 최근 판매 구성에서 이 재료가 매출원가에 차지하는 몫과 +10% 때 이익 감소
    let monthlyCost = 0;
    for (const p of products) for (const part of p.parts) if (part.material === name) monthlyCost += part.cost * p.unitsRecent / Math.max(1, recentRows.length);
    return {
      material: name, unit: pts[0].unit || "", first: { date: pts[0].date, price: first }, last: { date: pts.at(-1).date, price: last },
      change: round(ratio(last - first, first), 4), monthlyCost: round(monthlyCost), profitHitIf10pct: round(monthlyCost * 0.1),
    };
  }).sort((a, b) => b.monthlyCost - a.monthlyCost);

  // 월별 "한 개당 재료비" 지수(판매 구성 고정)와 매출총이익률의 상관
  let correlation = null;
  if (books.recipes.length && books.materials.length) {
    const weights = {};
    for (const p of products) for (const part of p.parts) weights[part.material] = (weights[part.material] || 0) + part.qty * (p.unitsRecent || 1);
    const idx = monthly.map((r) => {
      const end = r.month + "-31";
      let v = 0;
      for (const [m, w] of Object.entries(weights)) v += w * (priceAt(m, end) ?? 0);
      return v;
    });
    const base = idx.find((v) => v > 0) || 1;
    const pairs = monthly.map((r, i) => [idx[i] / base, r.grossMargin]).filter(([x, y]) => x > 0 && y !== null);
    const r = pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
    const b = slope(pairs.map((p) => p[0] * 100), pairs.map((p) => p[1] * 100));
    correlation = {
      n: pairs.length, r: round(r, 3), marginPointsPer1pct: round(b, 3),
      index: monthly.map((m, i) => ({ month: m.month, index: round(idx[i] / base * 100, 1), grossMargin: m.grossMargin })),
      reading: pairs.length < 6 ? "6개월보다 짧아 믿기 어려움" : r === null ? "변화가 없어 계산 안 됨"
        : Math.abs(r) < 0.4 ? "뚜렷한 관계 없음"
        : `${Math.abs(r) >= 0.7 ? "강하게" : "어느 정도"} ${r < 0 ? "반대로 움직임(재료 값이 오르면 이익률이 내려감)" : "같이 움직임"}`,
    };
  }

  // ── 손익분기 ──
  let breakEven = null;
  if (recentRows.length) {
    const fixed = avg("labor") + avg("utility") + avg("rent") + avg("other");
    const s = avg("sales"), cm = ratio(s - avg("material"), s);
    breakEven = cm && cm > 0 ? {
      basis: `최근 ${recentRows.length}개월 평균`, fixedCost: round(fixed), contributionRatio: round(cm, 4),
      salesNeeded: round(fixed / cm), currentSales: round(s), safetyMargin: round(ratio(s - fixed / cm, s), 4),
    } : null;
    assumptions.push("손익분기는 재료비만 변동비, 인건비·임대료·공공요금·기타는 고정비로 봤어요.");
  }

  // ── 인력·근태 ──
  const staff = books.staff.map((s) => {
    const start = s.start, end = s.end || null;
    const weeks = {}, days = {};
    for (const a of books.attendance.filter((a) => a.staff === s.staff && !a.leave?.match(/annual|연차|sick|병가|휴가/i))) {
      const i = minutes(a.in), o = minutes(a.out);
      if (i === null || o === null) continue;
      const h = ((o >= i ? o - i : o + 1440 - i) - num(a.break_min)) / 60;
      const w = weekKey(a.date);
      weeks[w] = (weeks[w] || 0) + h;
      days[w] = (days[w] || new Set()).add(a.date);
    }
    const wk = Object.values(weeks);
    const leaveDays = books.attendance.filter((a) => a.staff === s.staff && a.leave && a.leave !== "none" && a.leave !== "").length;
    const anniversary = start && !end && asOf ? nextAnniversary(start, asOf) : null;
    return {
      staff: s.staff, role: s.role, start, end, payType: s.pay_type, wage: num(s.wage), weeklyHoursContract: num(s.weekly_hours),
      avgWeeklyHours: wk.length ? round(sum(wk) / wk.length, 1) : null, maxWeeklyHours: wk.length ? round(Math.max(...wk), 1) : null,
      weeksOver52: wk.filter((h) => h > 52).length, weeksNoRestDay: Object.values(days).filter((d) => d.size >= 7).length, leaveDays, nextAnniversary: anniversary,
    };
  });

  // ── 공공요금 ──
  const utilKinds = [...new Set(books.utilities.map((u) => u.kind))];
  const utilities = utilKinds.map((k) => {
    const pts = books.utilities.filter((u) => u.kind === k).sort((a, b) => a.month.localeCompare(b.month));
    const last = pts.at(-1), prev3 = pts.slice(-4, -1).map((p) => num(p.amount));
    const avg3 = prev3.length ? sum(prev3) / prev3.length : null;
    const ly = pts.find((p) => monthsBetween(p.month, last.month) === 12);
    return {
      kind: k, lastMonth: last.month, last: num(last.amount), avgPrev3: round(avg3), jump: round(ratio(num(last.amount) - avg3, avg3), 4),
      yoy: ly ? round(ratio(num(last.amount) - num(ly.amount), num(ly.amount)), 4) : null,
      series: pts.map((p) => ({ month: p.month, amount: num(p.amount), usage: p.usage ? num(p.usage) : null })),
    };
  });

  // ── 증빙·부가세 장부 합계 ──
  const costRows = tx.filter((r) => COST_KINDS.includes(r.kind) || r.kind === "asset");
  const evidenceGaps = cfg.evidenceThreshold === null ? [] : costRows
    .filter((r) => r.kind !== "labor" && r.amount + r.vat > cfg.evidenceThreshold && !QUALIFIED.has(String(r.evidence).trim()))
    .map((r) => ({ date: r.date, item: r.item || r.category, counterparty: r.counterparty, amount: r.amount + r.vat, evidence: r.evidence || "없음" }));
  const vatLedger = {};
  if (vatRate > 0) {
    for (const r of tx) {
      const key = periodKey(r.month, country);
      vatLedger[key] ??= { period: key, salesVat: 0, purchaseVatQualified: 0, purchaseVatOther: 0 };
      if (r.kind === "sale") vatLedger[key].salesVat += r.vat;
      else if (r.vat) QUALIFIED.has(String(r.evidence).trim()) ? (vatLedger[key].purchaseVatQualified += r.vat) : (vatLedger[key].purchaseVatOther += r.vat);
    }
  }

  // ── 알림 (영향 큰 순) ──
  const alerts = [];
  const last = monthly.at(-1);
  if (last && last.profit < 0) alerts.push({ level: 3, text: `${last.month} 영업손실 ${fmt(last.profit)}. 고정비와 재료비 중 무엇이 늘었는지 먼저 보세요.` });
  if (breakEven && breakEven.safetyMargin !== null && breakEven.safetyMargin < 0.1) alerts.push({ level: 3, text: `매출이 손익분기에 가까워요(안전 여유 ${pct(breakEven.safetyMargin)}).` });
  for (const p of products) if (p.materialRatio !== null && p.materialRatio > 0.4) alerts.push({ level: 2, text: `${p.product} 재료비 비율 ${pct(p.materialRatio)}. 가격·양·재료 대체를 검토하세요.` });
  for (const m of materials.slice(0, 3)) if (m.change !== null && m.change >= 0.15) alerts.push({ level: 2, text: `${m.material} 값이 ${pct(m.change)} 올랐어요. 10% 더 오르면 한 달 이익 ${fmt(m.profitHitIf10pct)} 줄어요.` });
  for (const u of utilities) if (u.yoy !== null ? u.yoy >= 0.2 : u.jump !== null && u.jump >= 0.3) alerts.push({ level: 2, text: `${u.kind} 요금이 ${u.yoy !== null ? `작년 같은 달보다 ${pct(u.yoy)}` : `직전 3개월 평균보다 ${pct(u.jump)}`} 많아요(${u.lastMonth}). 사용량·요금제를 확인하세요.` });
  if (last && last.laborShare !== null && last.laborShare > 0.35) alerts.push({ level: 2, text: `인건비가 매출의 ${pct(last.laborShare)}예요.` });
  const activeStaff = staff.filter((s) => !s.end).length;
  const workforce = cfg.workforce !== undefined ? Number(cfg.workforce) : activeStaff;
  const under5 = workforce < 5;
  if (cfg.labor && staff.length) assumptions.push(`상시 근로자 ${workforce}명으로 봤어요(${under5 ? "5인 미만: 연장근로 한도·연차·가산수당 조항은 적용 안 됨, 주휴일·퇴직금·최저임금은 적용" : "5인 이상"}). 다르면 --workforce로 알려 주세요.`);
  if (cfg.labor) for (const s of staff) {
    if (s.weeksNoRestDay) alerts.push({ level: 3, text: `${s.staff}: 7일 내내 일한 주가 ${s.weeksNoRestDay}번(주휴일 1일, 근로기준법 제55조 — 5인 미만도 적용).` });
    if (s.weeksOver52 && !under5) alerts.push({ level: 3, text: `${s.staff}: 주 52시간 넘은 주가 ${s.weeksOver52}번(연장근로 한도, 근로기준법 제53조).` });
    if (s.payType === "monthly" && s.weeklyHoursContract && s.avgWeeklyHours !== null && s.avgWeeklyHours > s.weeklyHoursContract + 4) alerts.push({ level: 2, text: `${s.staff}: 계약(주 ${s.weeklyHoursContract}시간)보다 주 평균 ${round(s.avgWeeklyHours - s.weeklyHoursContract, 1)}시간 더 일함 → 추가 임금과 실제 시간 기준 최저임금 확인(MCP calculate_kr_ordinary_wage).` });
    if (s.payType === "hourly" && s.avgWeeklyHours !== null && s.avgWeeklyHours >= 15) alerts.push({ level: 1, text: `${s.staff}: 주 평균 ${s.avgWeeklyHours}시간(주 15시간 이상 → 주휴수당·4대보험 대상 여부 확인).` });
    if (s.nextAnniversary && s.nextAnniversary.daysLeft <= 60) alerts.push({ level: 1, text: `${s.staff}: ${s.nextAnniversary.date}에 근속 ${s.nextAnniversary.years}년(${under5 ? "퇴직금" : "연차·퇴직금"} 대상 여부 확인).` });
  }
  if (evidenceGaps.length) alerts.push({ level: 2, text: `적격증빙 없는 ${fmt(cfg.evidenceThreshold)} 넘는 지출 ${evidenceGaps.length}건. 세금계산서·카드·현금영수증으로 받았는지 확인하세요.` });
  alerts.sort((a, b) => b.level - a.level);

  return {
    asOf, country, currency: cfg.currency, monthly, growth, products, materials, correlation, breakEven,
    staff, utilities, evidenceGaps, vatLedger: Object.values(vatLedger), alerts, thisWeek: alerts.slice(0, 3).map((a) => a.text),
    assumptions: assumptions.concat(missingCosts(tx)), notCalculated: ["세금·4대보험·급여 금액은 계산하지 않았어요. OIYO 계산 MCP나 나라별 스킬로 넘기세요."],
  };
}

// 장부에 흔히 빠지는 비용 — 있으면 이익이 실제보다 좋아 보인다
function missingCosts(tx) {
  const text = tx.filter((r) => r.kind !== "sale").map((r) => `${r.category} ${r.item}`).join(" ");
  const miss = [];
  if (!/수수료|fee/i.test(text)) miss.push("카드·배달앱 수수료");
  if (!/4대|보험료|국민연금|건강보험|insurance/i.test(text)) miss.push("사업주 몫 4대보험");
  if (!tx.some((r) => r.kind === "asset") && !/감가|depreciation/i.test(text)) miss.push("설비 감가상각");
  return miss.length ? [`장부에 ${miss.join("·")}이(가) 안 보여요. 빠졌다면 실제 이익은 이보다 적어요.`] : [];
}

function nextAnniversary(start, asOf) {
  const s = new Date(start + "T00:00:00Z"), now = new Date(asOf + "T00:00:00Z");
  let years = now.getUTCFullYear() - s.getUTCFullYear();
  let d = new Date(Date.UTC(s.getUTCFullYear() + years, s.getUTCMonth(), s.getUTCDate()));
  if (d < now) { years += 1; d = new Date(Date.UTC(s.getUTCFullYear() + years, s.getUTCMonth(), s.getUTCDate())); }
  return { date: d.toISOString().slice(0, 10), years, daysLeft: Math.round((d - now) / 86400000) };
}

function periodKey(month, country) {
  const [y, m] = month.split("-").map(Number);
  if (country === "kr") return `${y}-${m <= 6 ? "1기" : "2기"}`;
  return `${y}-Q${Math.ceil(m / 3)}`;
}

export const pct = (x) => (x === null || x === undefined ? "-" : `${(x * 100).toFixed(1)}%`);
export const fmt = (x) => (x === null || x === undefined ? "-" : Math.round(x).toLocaleString("ko-KR"));
