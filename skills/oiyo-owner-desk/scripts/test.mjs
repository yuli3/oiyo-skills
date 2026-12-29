// node --test scripts/test.mjs — 손으로 검산한 작은 장부로 숫자를 확인해요.
import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv, pearson, weekKey } from "./lib.mjs";
import { analyze } from "./analyze.mjs";
import { dashboardHtml, statementsMd } from "./report.mjs";

const books = (over = {}) => ({ transactions: [], products: [], recipes: [], materials: [], staff: [], attendance: [], utilities: [], ...over });

test("CSV: 따옴표·쉼표·한국어 머리글", () => {
  const r = parseCsv('날짜,구분,금액,메모\n2026-01-05,매출,"1,000","a, b"\n');
  assert.deepEqual(r[0], { date: "2026-01-05", kind: "매출", amount: "1,000", memo: "a, b" });
});

test("월 손익: 매출 1,000 - 재료 300 - 인건비 400 = 300, 세금·인출은 손익에서 빠짐", () => {
  const a = analyze(books({ transactions: [
    { date: "2026-01-10", kind: "매출", amount: "1,000", vat: "100" },
    { date: "2026-01-11", kind: "재료", amount: "300", vat: "30", evidence: "card" },
    { date: "2026-01-25", kind: "급여", amount: "400" },
    { date: "2026-01-26", kind: "세금", amount: "50" },
    { date: "2026-01-27", kind: "사장인출", amount: "100" },
  ] }));
  const m = a.monthly[0];
  assert.equal(m.sales, 1000); assert.equal(m.profit, 300); assert.equal(m.grossMargin, 0.7);
  assert.equal(m.netCash, 1100 - (330 + 400 + 50 + 100));
});

test("상품 원가: 4,400원(세 포함) 라떼, 원두 18g×40 + 우유 200ml×3 = 1,320 → 재료비 비율 33%", () => {
  const a = analyze(books({
    products: [{ product: "라떼", price: "4400", vat_included: "y" }],
    recipes: [{ product: "라떼", material: "원두", qty_per_unit: "18" }, { product: "라떼", material: "우유", qty_per_unit: "200" }],
    materials: [{ date: "2026-01-01", material: "원두", price: "30" }, { date: "2026-02-01", material: "원두", price: "40" }, { date: "2026-01-01", material: "우유", price: "3" }],
    transactions: [{ date: "2026-02-28", kind: "sale", item: "라떼", qty: "10", amount: "40000" }],
  }));
  const p = a.products[0];
  assert.equal(p.netPrice, 4000); assert.equal(p.materialCost, 1320); assert.equal(p.materialRatio, 0.33);
  assert.equal(a.materials.find((m) => m.material === "원두").change, 0.3333);
});

test("손익분기: 고정비 600, 공헌이익률 0.7 → 857", () => {
  const a = analyze(books({ transactions: [
    { date: "2026-01-10", kind: "sale", amount: "1000" }, { date: "2026-01-11", kind: "material", amount: "300" },
    { date: "2026-01-12", kind: "rent", amount: "600" },
  ] }));
  assert.equal(a.breakEven.salesNeeded, 857); assert.equal(a.breakEven.contributionRatio, 0.7);
});

test("성장률: 13개월이면 작년 같은 달 비교", () => {
  const tx = [];
  for (let i = 0; i < 13; i++) { const y = 2025 + Math.floor(i / 12), m = (i % 12) + 1; tx.push({ date: `${y}-${String(m).padStart(2, "0")}-15`, kind: "sale", amount: String(100 + i * 10) }); }
  const a = analyze(books({ transactions: tx }));
  assert.equal(a.growth.yoy, round4((220 - 100) / 100));
  assert.equal(a.growth.mom, round4((220 - 210) / 210));
});
const round4 = (x) => Math.round(x * 10000) / 10000;

test("근태: 한 주 55시간 → 52시간 넘은 주 1번, 연차 날은 시간에서 뺌", () => {
  const att = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"].map((d) => ({ date: d, staff: "A", in: "08:00", out: "20:00", break_min: "60" }));
  att.push({ date: "2026-12-19", staff: "A", in: "09:00", out: "10:00", break_min: "0", leave: "연차" });
  const a = analyze(books({ staff: [{ staff: "A", start: "2026-01-10", pay_type: "monthly" }], attendance: att, transactions: [{ date: "2026-12-20", kind: "sale", amount: "1" }] }));
  assert.equal(a.staff[0].maxWeeklyHours, 55); assert.equal(a.staff[0].weeksOver52, 1); assert.equal(a.staff[0].leaveDays, 1);
  assert.equal(a.staff[0].nextAnniversary.date, "2027-01-10");
  assert.ok(!a.alerts.some((x) => x.text.includes("52시간")), "5인 미만이면 52시간 한도 경고 안 함");
  const b = analyze(books({ staff: [{ staff: "A", start: "2026-01-10", pay_type: "monthly" }], attendance: att, transactions: [{ date: "2026-12-20", kind: "sale", amount: "1" }] }), { workforce: 6 });
  assert.ok(b.alerts.some((x) => x.text.includes("52시간")));
});

test("증빙: 한국 3만 원 넘는 간이영수증 지출만 짚음", () => {
  const a = analyze(books({ transactions: [
    { date: "2026-01-01", kind: "other", amount: "50000", evidence: "receipt" },
    { date: "2026-01-02", kind: "other", amount: "20000", evidence: "receipt" },
    { date: "2026-01-03", kind: "other", amount: "90000", vat: "9000", evidence: "card" },
  ] }));
  assert.equal(a.evidenceGaps.length, 1);
  assert.equal(a.vatLedger[0].purchaseVatQualified, 9000);
});

test("상관·주 열쇠 도우미", () => {
  assert.equal(pearson([1, 2, 3], [2, 4, 6]), 1);
  assert.equal(weekKey("2026-12-20"), "2026-12-14");
});

test("보고서: HTML은 장부 글자를 이스케이프", () => {
  const a = analyze(books({ products: [{ product: "<b>x</b>", price: "100" }], transactions: [{ date: "2026-01-01", kind: "sale", amount: "100" }] }));
  const html = dashboardHtml(a);
  assert.ok(!html.includes("<b>x</b>")); assert.ok(html.includes("&lt;b&gt;x&lt;/b&gt;"));
  assert.ok(statementsMd(a).includes("| 2026-01 |"));
});

test("근태: 7일 내내 일한 주 → 주휴일 경고(5인 미만도)", () => {
  const att = ["14", "15", "16", "17", "18", "19", "20"].map((d) => ({ date: `2026-12-${d}`, staff: "A", in: "09:00", out: "13:00", break_min: "0" }));
  const a = analyze(books({ staff: [{ staff: "A", start: "2026-01-10", pay_type: "hourly" }], attendance: att, transactions: [{ date: "2026-12-20", kind: "sale", amount: "1" }] }));
  assert.equal(a.staff[0].weeksNoRestDay, 1);
  assert.ok(a.alerts.some((x) => x.text.includes("제55조")));
  assert.ok(a.assumptions.some((x) => x.includes("수수료")));
});
