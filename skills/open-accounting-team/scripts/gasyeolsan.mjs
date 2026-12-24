#!/usr/bin/env node
// 가결산(연말 전 세금 미리 보기). 누계 장부 숫자를 1년 치로 늘리고, 결산 정리 예정 항목과
// "이걸 하면 세금이 얼마 바뀌나" 시험 항목을 넣어 법인세 또는 종합소득세를 어림해요.
// 세율 계산은 tools.oiyo.net과 같은 코드(kr-corp-tax-2026.mjs, kr-payroll-2026.mjs, 생성본)를 그대로 써요.
// 어림이고 세무조정계산서·신고서가 아니에요.
//
// 사용: node scripts/gasyeolsan.mjs '<JSON>'   (예시: node scripts/gasyeolsan.mjs help)

import { corpTax, CORP_TAX_AS_OF } from "./kr-corp-tax-2026.mjs";
import { basicIncomeTax, PERSONAL_DEDUCTION_PER_PERSON } from "./kr-payroll-2026.mjs";

export const GASYEOLSAN_AS_OF = "2026-12-24";
const STANDARD_CREDIT_BUSINESS = 70_000; // 소득세법 제59조의4 ⑨ 표준세액공제(근로소득 없는 종합소득자, 성실신고확인 대상 아님)
const floor10 = (n) => Math.floor(n / 10) * 10;
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const sum = (list, sign) => (list || []).reduce((s, a) => s + num(a.amount) * (sign ? sign(a) : 1), 0);

const EXAMPLE = {
  entity: "corp",
  size: "sme",
  through: "2026-11",
  fiscalYearEndMonth: 12,
  ytd: { revenue: 1_100_000_000, expenses: 900_000_000 },
  adjustments: [
    { label: "감가상각비(올해분 미계상)", amount: 24_000_000 },
    { label: "12월 미지급 급여·상여", amount: 15_000_000 },
    { label: "선급비용 대체(보험료 내년분)", amount: -3_000_000 },
  ],
  corp: { entertainment: 30_000_000, generalDonation: 0, losses: 0, credits: 5_000_000, prepaid: 6_000_000, addBack: 0 },
  levers: [
    { label: "연말 성과상여 2천만 원 지급(근로소득세는 직원 부담)", amount: 20_000_000 },
    { label: "업무용 장비 3천만 원 12월 취득(5년 정액, 1개월분)", amount: 500_000 },
  ],
};

function monthsElapsed(through, fyEnd) {
  const m = Number(String(through).slice(5, 7));
  if (!m) throw new Error("through는 'YYYY-MM' 꼴로 넣어요(장부를 마감한 마지막 달).");
  const start = (fyEnd % 12) + 1; // 사업연도 첫 달
  return ((m - start + 12) % 12) + 1;
}

function taxFor(x, profit) {
  if (x.entity === "corp") {
    const c = x.corp || {};
    const r = corpTax({
      size: x.size === "general" ? "general" : "sme",
      profit,
      addBack: num(c.addBack),
      deduct: num(c.deduct),
      months: 12,
      revenue: Math.max(0, num(c.revenueForLimit) || 0),
      relatedRevenue: num(c.relatedRevenue),
      entertainment: num(c.entertainment),
      cultureEntertainment: num(c.cultureEntertainment),
      entertainmentNoProof: num(c.entertainmentNoProof),
      specialDonation: num(c.specialDonation),
      generalDonation: num(c.generalDonation),
      losses: num(c.losses),
      credits: num(c.credits),
      creditsOutside: num(c.creditsOutside),
      prepaid: num(c.prepaid),
      localCredits: num(c.localCredits),
      smallRealEstate: !!c.smallRealEstate,
    });
    // 법인지방소득세는 국세와 따로 매기는 독립세: 과세표준 × 법인세율의 1/10(지방세법 제103조의19·20).
    // 조특법 공제는 빠지지 않고 지방세특례제한법 공제(localCredits)만 빠진다(제103조의22). corpTax가 계산한다.
    const local = r.local;
    return { national: r.determined, local, total: r.determined + local, due: r.due, base: r.base, detail: { minTax: r.minTax, creditsCut: r.creditsCut, entertainmentDisallowed: r.entertainment.disallowed, nextInterim: r.interim } };
  }
  const p = x.individual || {};
  const people = Math.max(1, num(p.people) || 1);
  const base = Math.max(0, profit - people * PERSONAL_DEDUCTION_PER_PERSON - num(p.otherDeductions));
  const computed = basicIncomeTax(base);
  const credits = p.credits === undefined ? STANDARD_CREDIT_BUSINESS : num(p.credits);
  const national = floor10(Math.max(0, computed - credits));
  // 개인지방소득세는 과세표준 × 소득세율의 1/10(지방세법 제92조)인데, 소득세 세액공제·감면은 지방세특례제한법이
  // 대부분 10%만큼 그대로 빼 줘서 실무 신고값은 결정세액의 10%와 거의 같다. 법인(공제 안 빠짐)과 다르니 섞지 말 것.
  const local = floor10(national * 0.1);
  return { national, local, total: national + local, due: floor10(national - num(p.prepaid)), base, detail: { computed, creditsUsed: Math.min(credits, computed), standardCreditAssumed: p.credits === undefined } };
}

export function gasyeolsan(x) {
  const fyEnd = num(x.fiscalYearEndMonth) || 12;
  const months = monthsElapsed(x.through, fyEnd);
  const ytdRev = num(x.ytd?.revenue);
  const ytdExp = num(x.ytd?.expenses);
  const rest = x.remaining
    ? { revenue: num(x.remaining.revenue), expenses: num(x.remaining.expenses), how: "입력한 남은 달 예상" }
    : { revenue: Math.round((ytdRev / months) * (12 - months)), expenses: Math.round((ytdExp / months) * (12 - months)), how: `누계 ${months}개월 평균으로 남은 ${12 - months}개월을 채움` };
  const revenue = ytdRev + rest.revenue;
  const bookProfit = revenue - ytdExp - rest.expenses;
  const adj = sum(x.adjustments);
  const profit = bookProfit - adj;
  const input = x.entity === "corp" ? { ...x, corp: { ...x.corp, revenueForLimit: num(x.corp?.revenueForLimit) || revenue } } : x;
  const base = taxFor(input, profit);
  const marginal = taxFor(input, profit + 1_000_000).total - base.total;
  const levers = (x.levers || []).map((l) => {
    const t = taxFor(input, profit - num(l.amount));
    const out = { label: l.label, amount: num(l.amount), taxChange: t.total - base.total, cashAfterTax: -(num(l.amount)) + (base.total - t.total) };
    if (t.detail.creditsCut > 0) out.minimumTaxBites = t.detail.creditsCut;
    return out;
  });
  const warnings = [];
  if (months < 3) warnings.push("누계가 3개월 미만이라 1년 치로 늘린 숫자가 많이 흔들려요. 남은 달 예상(remaining)을 직접 넣는 게 나아요.");
  if (x.entity === "corp" && base.detail.creditsCut > 0) warnings.push(`최저한세 때문에 세액공제·감면 ${base.detail.creditsCut.toLocaleString("ko-KR")}원이 이번에 못 쓰여요. 최저한세로 못 쓴 세액공제는 10년 동안 이월돼요(조세특례제한법 제144조). 감면은 이월되지 않으니 어느 쪽인지 확인해요.`);
  if (profit < 0) warnings.push("결손이에요. 이월결손금으로 다음 해 이후 공제할 수 있는지(법인 15년, 개인 15년) 기록해 둬요.");
  if (levers.some((l) => l.cashAfterTax < 0)) warnings.push("절세 시험 항목은 세금이 줄어도 현금은 그보다 더 나가요(cashAfterTax). 원래 필요한 지출만 앞당겨요.");
  return {
    asOf: GASYEOLSAN_AS_OF,
    taxRulesAsOf: CORP_TAX_AS_OF,
    entity: x.entity,
    monthsClosed: months,
    projection: { revenue, expenses: ytdExp + rest.expenses, bookProfit, how: rest.how },
    adjustments: { total: adj, items: x.adjustments || [] },
    profitAfterAdjustments: profit,
    tax: base,
    effectiveRate: profit > 0 ? Math.round((base.total / profit) * 1000) / 10 : 0,
    marginalRatePct: Math.round(marginal / 100) / 100,
    levers,
    warnings,
    note: "어림 계산이에요. 세무조정(감가상각 한도, 업무무관 경비, 가지급금 인정이자 등)은 addBack·deduct에 합계로만 반영돼요. 신고서와 세무조정계산서를 대신하지 않아요.",
  };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const arg = process.argv[2];
  if (!arg || arg === "help") {
    console.log("node scripts/gasyeolsan.mjs '<JSON>'\n개인사업자는 entity:\"individual\"과 individual:{people, otherDeductions, credits, prepaid}.\n예시:\n" + JSON.stringify(EXAMPLE, null, 2));
    process.exit(0);
  }
  try {
    console.log(JSON.stringify(gasyeolsan(JSON.parse(arg)), null, 2));
  } catch (e) {
    console.error(String(e.message || e));
    process.exit(1);
  }
}
