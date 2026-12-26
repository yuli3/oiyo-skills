#!/usr/bin/env node
// 내 정보 한 장 → 재무설계 출발점. 나이·일한 이력(직장인·개인사업자·프리랜서·쉰 기간)·업종·가계 숫자를 받아
// (1) 법으로 정해진 사실(국민연금 받는 나이와 가입 개월, 퇴직금·실업급여 자격, 세금 유형과 신고 달)을 정리하고
// (2) 이어서 돌릴 OIYO 계산 MCP 도구와 입력값을 채워 줘요. 세액·연금액은 여기서 계산하지 않아요(계산은 그 도구로).
//
// 사용: node scripts/profile.mjs '<JSON 또는 JSON 파일>'     예시: node scripts/profile.mjs help

import { AS_OF, readArg, printOut } from "./lib.mjs";

const EXAMPLE = {
  asOf: "2026-12-25",
  birthYear: 1990,
  militaryMonths: 21,
  spouse: false,
  dependents: 0,
  work: [
    { type: "employee", from: "2016-03", to: "2021-08", industry: "IT 서비스", monthlyIncome: 3_200_000, sme: true, ageAtContract: 26 },
    { type: "none", from: "2021-09", to: "2022-02" },
    { type: "business", from: "2022-03", to: null, industry: "온라인 쇼핑몰", sector: "retail", group: "a", monthlyIncome: 4_000_000, npsPaid: true },
  ],
  business: { annualSales: 150_000_000, purchases: 95_000_000, cardShare: 0.9, prevRevenue: 140_000_000, actualExpense: 110_000_000 },
  household: { monthlyNet: 4_000_000, monthlySpend: 2_300_000, monthlySaving: 800_000, monthlyDebtPay: 600_000, monthlyInsurance: 200_000, emergencyFund: 9_000_000 },
  yearly: { pensionSaving: 3_000_000, irp: 0, yellowUmbrella: 0 },
  retireAge: 60,
  goals: ["집 사기 5년 안", "은퇴 준비"],
};

// 국민연금 노령연금 받기 시작하는 나이: 국민연금법 부칙(법률 제8541호, 2007-07-23) 제8조
export function npsStartAge(birthYear) {
  if (birthYear <= 1952) return 60;
  if (birthYear <= 1956) return 61;
  if (birthYear <= 1960) return 62;
  if (birthYear <= 1964) return 63;
  if (birthYear <= 1968) return 64;
  return 65;
}

const ym = (s) => { const [y, m] = s.split("-").map(Number); return y * 12 + (m - 1); };
const months = (a, b) => Math.max(0, ym(b) - ym(a) + 1);
// 장부 의무 업종 그룹(소득세법 시행령 제208조): 도소매 a, 제조·음식숙박·건설·정보통신 b, 서비스·전문 c
const GROUP = { retail: "a", manufacturing: "b", lodging: "b", construction: "b", service: "c", professional: "c" };
const LABEL = { employee: "직장인", business: "개인사업자", freelancer: "프리랜서(3.3%)", ceo: "법인 대표", none: "쉼·구직" };

export function profile(x) {
  const asOf = x.asOf || AS_OF;
  const nowYm = asOf.slice(0, 7);
  const age = x.birthYear ? Number(asOf.slice(0, 4)) - x.birthYear : x.age;
  const birthYear = x.birthYear || Number(asOf.slice(0, 4)) - x.age;
  const work = (x.work || []).map((w) => ({ ...w, to: w.to || nowYm, current: !w.to, months: months(w.from, w.to || nowYm) }));
  const current = work.filter((w) => w.current);
  const kinds = new Set(current.map((w) => w.type));

  // 국민연금 가입 개월(어림): 직장 = 사업장가입, 사업·프리랜서 = 지역가입(npsPaid가 false면 뺌), 쉼 = 0
  const npsMonths = work.reduce((s, w) => s + (w.type === "employee" || w.type === "ceo" ? w.months : (w.type === "business" || w.type === "freelancer") && w.npsPaid !== false ? w.months : 0), 0);
  const startAge = npsStartAge(birthYear);
  const yearsLeft = Math.max(0, (Math.min(x.retireAge ?? startAge, 60) - age));
  const projected = npsMonths + yearsLeft * 12;
  const firstYear = Math.min(...work.filter((w) => w.type !== "none").map((w) => Number(w.from.slice(0, 4))));
  const lastYear = Number(asOf.slice(0, 4)) + yearsLeft;
  const avgIncome = (() => {
    const paid = work.filter((w) => w.type !== "none" && w.monthlyIncome);
    const m = paid.reduce((s, w) => s + w.months, 0);
    return m ? paid.reduce((s, w) => s + w.monthlyIncome * w.months, 0) / m : 0;
  })();
  // 빈 달: 첫 가입 달부터 지금까지 중 쉰 기간과 보험료를 안 낸 사업·프리랜서 기간
  const realGap = work.filter((w) => w.type === "none" || ((w.type === "business" || w.type === "freelancer") && w.npsPaid === false)).reduce((s, w) => s + w.months, 0);
  // 계산 도구는 연 단위(시작 연도 1월~끝 연도 12월)로 세니, 첫 해 시작 전 달까지 빈 달로 넘겨요
  const firstFrom = work.filter((w) => w.type !== "none").map((w) => w.from).sort()[0];
  const gapMonths = realGap + (firstFrom ? Number(firstFrom.slice(5, 7)) - 1 : 0);

  const facts = [];
  const runs = [];
  const todo = [];

  facts.push({ topic: "국민연금", text: `${birthYear}년생은 ${startAge}세(${birthYear + startAge}년)부터 노령연금을 받아요. 지금까지 가입 약 ${npsMonths}개월, ${x.retireAge ?? 60}세까지 계속 내면 약 ${projected}개월(최소 120개월 필요).`, cite: "국민연금법 제61조, 부칙(법률 제8541호) 제8조" });
  if (realGap > 0) facts.push({ topic: "국민연금", text: `낸 기간 사이 빈 달이 약 ${realGap}개월이에요. 쉰 기간·실업 기간은 추후납부(추납)로 채울 수 있는지 공단(1355)에 확인하세요.`, cite: "국민연금법 제92조" });
  runs.push({ tool: "estimate_kr_national_pension", why: "예상 노령연금 월액(오늘 돈 가치). gapMonths는 도구가 연 단위로 세서 첫 해 가입 전 달까지 넣은 값이에요", args: { startYear: firstYear, endYear: lastYear, monthlyIncome: Math.round(avgIncome), gapMonths, spouse: !!x.spouse, dependents: x.dependents || 0 } });
  runs.push({ tool: "compare_kr_national_pension_early_deferred", why: "일찍(최대 5년) 받기 vs 늦춰(최대 5년) 받기 누적 비교", args: { birthYear, monthly: "위 결과의 월액(부양가족연금 뺀 것)", mode: "early", earlyYears: 5 } });

  for (const w of current) {
    if (w.type === "employee") {
      const years = w.months / 12;
      facts.push({ topic: "퇴직금", text: years >= 1 ? `지금 직장 ${years.toFixed(1)}년: 퇴직금 대상이에요(1년 이상, 4주 평균 주 15시간 이상).` : `지금 직장 ${w.months}개월: 1년이 안 돼 퇴직금 대상이 아니에요.`, cite: "근로자퇴직급여 보장법 제4조·제8조" });
      runs.push({ tool: "plan_kr_quit", why: "그만둘 때 퇴직금·퇴직소득세·실업급여 합계와 기한", args: { monthlyWage: w.monthlyIncome, years: Number(years.toFixed(2)), insuredYears: Number((work.filter((q) => q.type === "employee").reduce((s, q) => s + q.months, 0) / 12).toFixed(2)), involuntary: false, age50OrDisabled: age >= 50 } });
      runs.push({ tool: "calculate_net_salary", why: "세후 월급과 4대보험", args: { salary: w.monthlyIncome, dependents: 1 + (x.spouse ? 1 : 0) + (x.dependents || 0) } });
      if (w.sme && w.ageAtContract !== undefined) runs.push({ tool: "calculate_kr_sme_youth_tax_reduction", why: "중소기업 청년 소득세 감면(15~34세, 군 복무 빼고, 5년)", args: { salary: w.monthlyIncome * 12, ageAtContract: w.ageAtContract, start: w.from, militaryMonths: x.militaryMonths || 0 } });
      todo.push("1~2월 연말정산(간소화 자료) · 5월은 다른 소득이 있을 때만 종합소득세");
    }
    if (w.type === "business") {
      const b = x.business || {};
      facts.push({ topic: "세금 유형", text: `개인사업자(${w.industry || "업종 미상"}): 종합소득세 5월, 부가세는 일반과세자 1·7월(예정 4·10월), 간이과세자 1월. 간이 기준은 연 매출 1억 400만 원 미만(부동산임대 등 4,800만 원).`, cite: "소득세법 제70조, 부가가치세법 제61조·같은 법 시행령 제109조" });
      if (b.annualSales) runs.push({ tool: "compare_kr_general_vs_simplified_vat", why: "일반 vs 간이 부가세", args: { sector: w.sector || "service", sales: b.annualSales, purchases: b.purchases ?? 0, cardShare: b.cardShare ?? 0.8 } });
      if (b.annualSales) runs.push({ tool: "compare_kr_bookkeeping_vs_estimate", why: "장부 vs 추계 신고, 무기장 가산세", args: { group: w.group || GROUP[w.sector] || "c", prevRevenue: b.prevRevenue ?? b.annualSales, revenue: b.annualSales, actualExpense: b.actualExpense ?? 0, simpleRate: "업종코드 단순경비율(홈택스)", standardRate: "업종코드 기준경비율" } });
      runs.push({ tool: "calculate_kr_yellow_umbrella_deduction", why: "노란우산공제 소득공제(사업소득 구간별 한도)", args: { kind: "business", income: Math.round((w.monthlyIncome || 0) * 12), paid: x.yearly?.yellowUmbrella ?? 0 } });
      facts.push({ topic: "고용보험·퇴직", text: "개인사업자는 퇴직금이 없고, 실업급여는 자영업자 고용보험에 스스로 들어 있어야 받아요. 노란우산공제가 폐업 때 퇴직금 구실을 해요.", cite: "고용보험법 제69조의2 이하, 중소기업협동조합법 제115조" });
      todo.push("5월 종합소득세 · 1·7월 부가세 · 11월 중간예납 고지");
    }
    if (w.type === "freelancer") {
      facts.push({ topic: "세금 유형", text: "프리랜서(사업소득 3.3% 원천징수): 5월 종합소득세로 정산해요. 덜 뗐으면 더 내고 더 뗐으면 돌려받아요.", cite: "소득세법 제127조·제70조" });
      runs.push({ tool: "calculate_kr_freelancer_income_tax", why: "5월 정산 예상(환급·추가 납부)", args: { revenue: Math.round((w.monthlyIncome || 0) * 12), people: 1 + (x.spouse ? 1 : 0) + (x.dependents || 0) } });
      todo.push("5월 종합소득세(3.3% 정산) · 다음 해 건강보험료 지역가입 확인");
    }
  }

  // 지난 기간에 놓쳤을 수 있는 감면: 경정청구는 법정 신고기한부터 5년(국세기본법 제45조의2)
  const fiveYearsAgo = Number(asOf.slice(0, 4)) - 6; // 귀속연도 기준: 다음 해 5월이 신고기한
  for (const w of work.filter((q) => !q.current && q.type === "employee" && q.sme)) {
    if (Number(w.to.slice(0, 4)) > fiveYearsAgo) facts.push({ topic: "놓친 감면", text: `지난 중소기업 근무(${w.from}~${w.to})에 청년 소득세 감면(15~34세, 5년, 90%, 연 한도 2022년 귀속까지 150만 원·2023년부터 200만 원)을 받았는지 확인하세요. 안 받았으면 ${fiveYearsAgo + 1}년 귀속분부터 경정청구로 돌려받을 수 있어요.`, cite: "조세특례제한법 제30조, 국세기본법 제45조의2" });
  }
  for (const w of current.filter((q) => q.type === "business")) {
    const ageAtStart = Number(w.from.slice(0, 4)) - birthYear;
    facts.push({ topic: "놓친 감면", text: `창업 ${w.from} (그때 약 ${ageAtStart}세): 창업중소기업 세액감면(5년, 청년 창업이면 수도권 과밀억제권역 밖 100%·안 50%, 업종 제한)을 받는지 확인하세요. 안 받았으면 경정청구. 감면이 크면 낼 세금이 거의 없어 연금저축·IRP 세액공제·노란우산 소득공제의 효과가 줄어요(돈을 넣기 전에 감면 뒤 세액부터 확인).`, cite: "조세특례제한법 제6조" });
  }

  runs.push({ tool: "compare_kr_private_pension_tax", why: "연금저축·IRP를 받을 때 분리 vs 종합", args: { privatePension: 12_000_000, age: startAge, note: "받을 계획 금액으로 바꿔요" } });
  if (x.household) runs.push({ tool: "check_kr_household_finance", why: "비상금 개월·저축률·상환 비율·보험 비율", args: x.household });

  const yearly = x.yearly || {};
  const pensionPaid = (yearly.pensionSaving || 0) + (yearly.irp || 0);
  facts.push({ topic: "절세 계좌", text: `올해 연금저축+IRP 납입 ${pensionPaid.toLocaleString("ko-KR")}원. 세액공제 한도는 합쳐 연 900만 원(연금저축만은 600만 원)이에요.`, cite: "소득세법 제59조의3" });

  // 챙길 것: 보험·금융 "제도"만(회사·상품 이름 없음). 사람마다 해당하는 줄만 넣어요.
  const check = [];
  const add = (area, item, why, cite) => check.push({ area, item, why, cite });
  const isBiz = kinds.has("business") || kinds.has("freelancer");
  add("보험", "국민건강보험 실손 보장 범위부터", "실손보험은 건강보험이 안 내주는 몫만 메워요. 겹치는 특약이 없는지 보장 목록으로 확인", "국민건강보험법");
  if (isBiz) {
    add("보험", "자영업자 고용보험(임의가입)", "가입해 있어야 폐업 때 실업급여를 받아요(가입 1년 이상 등 요건)", "고용보험 및 산업재해보상보험의 보험료징수 등에 관한 법률 제49조의2");
    add("보험", "중소기업 사업주 산재보험(임의가입)", "일하다 다쳤을 때 본인도 산재 보상", "산업재해보상보험법 제124조");
    add("보험", "가게·물건 배상책임·화재 보험", "손님·제3자 피해와 재고 손실. 업종에 따라 의무 가입이 있는지 확인", "재난배상책임보험(재난안전법 제76조) 등");
    if (["retail", "manufacturing"].includes(current.find((q) => q.type === "business")?.sector)) add("보험", "생산물(PL) 배상책임보험", "판 물건 때문에 소비자가 다치거나 손해를 보면 판매자도 배상 책임을 질 수 있어요", "제조물 책임법 제3조");
    add("세금 대비", "부가세·종소세 떼어 둘 통장", "카드 정산금이 다 내 돈이 아니에요. 매출의 일부를 따로 모아 1·5·7월에 대비", "");
    add("공제", "노란우산공제", "소득공제 + 폐업·노령 때 목돈(압류 금지). 한도는 계산 도구로", "조세특례제한법 제86조의3");
  }
  if (x.spouse || (x.dependents || 0) > 0) add("보험", "정기 사망·소득 보장", "내 소득에 기대는 가족이 있으면 그 기간·금액만큼. 저축성과 섞지 않기", "");
  const daysToYearEnd = Math.round((Date.UTC(Number(asOf.slice(0, 4)), 11, 31) - Date.UTC(Number(asOf.slice(0, 4)), Number(asOf.slice(5, 7)) - 1, Number(asOf.slice(8, 10)))) / 86_400_000);
  add("노후", "연금저축·IRP 세액공제 한도 채우기", `합쳐 연 900만 원까지 공제(올해 ${(9_000_000 - pensionPaid).toLocaleString("ko-KR")}원 남음). 55세 전 해지하면 공제받은 세금을 다시 내요${daysToYearEnd <= 31 ? `. 올해분은 12월 31일까지 넣어야 해요(${daysToYearEnd}일 남음). 집·비상금 돈은 넣지 않기` : ""}`, "소득세법 제59조의3·제64조의4");
  add("보험", "일상생활배상책임", "남의 물건·사람에게 입힌 손해. 이미 다른 보험 특약으로 있는지(중복 보상 안 됨) 확인", "");
  add("노후", "ISA 만기 → 연금 계좌로 옮기기", "옮긴 금액의 10%(최대 300만 원) 추가 세액공제", "소득세법 제59조의3 제3항");
  if (realGap > 0) add("노후", "국민연금 추후납부·임의가입", "빈 달을 채우면 가입기간과 연금액이 늘어요. 납부예외였던 기간만 추납 대상", "국민연금법 제92조");
  if ((x.goals || []).some((g) => /집|주택|내 집/.test(g))) {
    add("집", "주택청약종합저축", "청약 자격·순위의 기본. 소득공제는 무주택 세대주·총급여 요건", "주택공급에 관한 규칙, 조세특례제한법 제87조");
    add("집", "정책 주택대출(디딤돌·보금자리 등)", "소득·자산·주택가격 요건을 먼저 확인. 한도는 신고 소득으로 잡혀요", "주택도시기금·한국주택금융공사 안내");
  }
  if (age <= 34) add("청년", "청년 정책 금융(청년미래적금·청년도약계좌 등)", "나이·소득 요건과 가입 시기를 확인. 34세를 넘기면 대부분 못 들어요", "서민금융진흥원·금융위원회 안내");
  add("예금", "예금자보호 1억 원", "2025-09-01부터 금융회사 한 곳당 원리금 1억 원까지 보호. 넘는 돈은 나눠 맡기기", "예금자보호법 시행령(금융위원회 2025-09-01 시행)");
  add("점검", "내 보험 다 찾기·숨은 돈 찾기", "가입한 보험 목록은 「내보험다보여」, 잠든 예금·보험금은 「파인 잠자는 내 돈 찾기」", "생명·손해보험협회, 금융감독원");

  const warnings = [];
  if (!x.birthYear && !x.age) warnings.push("나이(출생 연도)가 없어요. 연금 나이·청년 감면이 달라져요.");
  if (!work.length) warnings.push("일한 이력이 없어요. 언제부터 어떤 형태로 일했는지 받아야 해요.");
  if (work.some((w) => w.type !== "none" && !w.monthlyIncome)) warnings.push("소득이 빠진 기간이 있어요. 연금 어림이 낮게 나와요.");
  if (npsMonths + yearsLeft * 12 < 120) warnings.push("이대로면 국민연금 최소 가입 10년(120개월)에 못 미쳐요.");

  return {
    asOf, mode: "profile",
    who: { age, birthYear, now: [...kinds].map((k) => LABEL[k]).join(" + ") || "일하지 않음" },
    timeline: work.map((w) => ({ from: w.from, to: w.current ? "지금" : w.to, kind: LABEL[w.type], industry: w.industry || "", months: w.months })),
    facts, runs, todo, checklist: check, goals: x.goals || [],
    warnings,
    note: "법으로 정해진 사실과 계산 순서만 정리해요. 세액·연금액은 runs의 OIYO 계산 도구로 내고, 상품 추천은 하지 않아요.",
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { help, input } = readArg(process.argv[2], EXAMPLE);
  if (help) { console.log(`예시 입력:\n${JSON.stringify(input, null, 2)}`); process.exit(0); }
  printOut(profile(input));
}
