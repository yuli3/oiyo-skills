#!/usr/bin/env node
// World self-employed tax guide (DE, TW, SG, AU) — CLI. Logic: world-self-employed-2026.mjs (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tool).
//   node scripts/calc.mjs <country> '<json>'     country: de | tw | sg | au
import * as w from "./world-self-employed-2026.mjs";

const TOOLS = { de: w.deGewerbesteuer, tw: w.twPracticeIncome, sg: w.sgSelfEmployedMedisave, au: w.auSoleTrader };
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ asOf: w.SELF_EMPLOYED_AS_OF, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
