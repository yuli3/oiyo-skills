#!/usr/bin/env node
// World tax residency guide (US, UK, ES, TW, JP, FR, DE, CN, SG) — CLI. Logic: world-tax-residency-2026.mjs and world-tax-residency-2-2026.mjs (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <country> '<json>'     country: us | uk | es | tw | jp | fr | de | cn | sg
import * as w from "./world-tax-residency-2026.mjs";
import * as w2 from "./world-tax-residency-2-2026.mjs";

const TOOLS = { us: w.usSubstantialPresence, uk: w.ukStatutoryResidence, es: w.esResidency, tw: w.twResidency, jp: w.jpResidency, fr: w.frResidency, de: w2.deResidency, cn: w2.cnResidency, sg: w2.sgResidency };
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
const asOf = ["de", "cn", "sg"].includes(tool) ? w2.RESIDENCY2_AS_OF : w.RESIDENCY_AS_OF;
console.log(JSON.stringify({ asOf, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
