#!/usr/bin/env node
// World claims and time-limits guide (JP, England & Wales, California, FR, TW, CN, Singapore, Ontario, NSW) — CLI. Logic: world-limitation-pack-2026.mjs (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <place> '<json>'     place: jp | uk | ca | fr | tw | cn | sg | on | nsw (ca = California, on = Ontario)
import * as w from "./world-limitation-pack-2026.mjs";
import * as c from "./world-claims-2026.mjs";

const TOOLS = { jp: w.jpLimitation, uk: w.ukLimitation, ca: w.caLimitation, fr: w.frLimitation, tw: w.twLimitation, cn: w.cnSmallClaims, sg: c.sgSmallClaims, on: c.onClaims, nsw: c.nswDebtClaim };
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ asOf: w.LIMITATION_AS_OF, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
