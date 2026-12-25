#!/usr/bin/env node
// Home loans and home sale/purchase tax — CLI. Logic: world-home-2026.mjs (same code as the tools.oiyo.net pages and the OIYO MCP tools).
//   node scripts/calc.mjs '{"country":"fr","loan":220000,"ratePct":3.3,"years":25,"netIncome":3200}'
import { HOME_AS_OF, ukMortgage, deMortgage, frMortgage, esMortgage, twYouthLoan, auMortgage, usHomeSaleExclusion, onLandTransferTax } from "./world-home-2026.mjs";

const FN = { uk: ukMortgage, de: deMortgage, fr: frMortgage, es: esMortgage, tw: twYouthLoan, au: auMortgage, "us-sale": usHomeSaleExclusion, "on-ltt": onLandTransferTax };
const [json] = process.argv.slice(2);
if (!json) {
  console.error("usage: node scripts/calc.mjs '{\"country\":\"uk|de|fr|es|tw|au|us-sale|on-ltt\", ...}'");
  process.exit(2);
}
const { country, ...input } = JSON.parse(json);
const f = FN[String(country).toLowerCase()];
if (!f) {
  console.error(`not covered: ${country}. Covered: ${Object.keys(FN).join(", ")}`);
  process.exit(1);
}
console.log(JSON.stringify({ asOf: HOME_AS_OF, result: f(input) }, null, 2));
