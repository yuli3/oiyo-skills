#!/usr/bin/env node
// Family money abroad — CLI. Logic: world-child-benefit-2026.mjs and world-loans-medical-2026.mjs (same code as the tools.oiyo.net pages and the OIYO MCP tools).
//   node scripts/calc.mjs '{"topic":"child","country":"de","children":2}'
import { CHILD_BENEFIT_AS_OF, usChildTaxCredit, deKindergeld, caChildBenefit, auFtbA, frAllocationsFamiliales } from "./world-child-benefit-2026.mjs";
import { LOANS_MEDICAL_AS_OF, usRapPayment, jpJassoIncomeLinked, deBafoegRepayment, usAcaOutOfPocket, jpKogakuLimit, deBelastungsgrenze } from "./world-loans-medical-2026.mjs";

const FN = {
  child: { us: usChildTaxCredit, de: deKindergeld, ca: caChildBenefit, au: auFtbA, fr: frAllocationsFamiliales },
  studentLoan: { us: usRapPayment, jp: jpJassoIncomeLinked, de: deBafoegRepayment },
  medical: { us: usAcaOutOfPocket, jp: jpKogakuLimit, de: deBelastungsgrenze },
};
const [json] = process.argv.slice(2);
if (!json) {
  console.error("usage: node scripts/calc.mjs '{\"topic\":\"child|studentLoan|medical\",\"country\":\"us\", ...}'");
  process.exit(2);
}
const { topic, country, ...input } = JSON.parse(json);
const f = FN[topic]?.[String(country).toLowerCase()];
if (!f) {
  console.error(`not covered: topic ${topic}, country ${country}. Covered: ${Object.entries(FN).map(([t, m]) => `${t} ${Object.keys(m).join("/")}`).join("; ")}`);
  process.exit(1);
}
console.log(JSON.stringify({ asOf: topic === "child" ? CHILD_BENEFIT_AS_OF : LOANS_MEDICAL_AS_OF, result: f(input) }, null, 2));
