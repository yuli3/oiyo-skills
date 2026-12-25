#!/usr/bin/env node
// World company annual calendar (JP, UK, US, FR, CN, TW, SG, CA, AU) — CLI. Logic: world-company-calendar-2026.mjs and world-company-calendar-2-2026.mjs (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <country> '<json>'     country: jp | uk | us | fr | cn | tw | sg | ca | au
import * as w from "./world-company-calendar-2026.mjs";
import * as w2 from "./world-company-calendar-2-2026.mjs";

const TOOLS = { jp: w.jpCompanyCalendar, uk: w.ukCompanyCalendar, us: w.usCompanyCalendar, fr: w.frCompanyCalendar, cn: w2.cnCompanyCalendar, tw: w2.twCompanyCalendar, sg: w2.sgCompanyCalendar, ca: w2.caCompanyCalendar, au: w2.auCompanyCalendar };
const AS_OF = { cn: w2.CALENDAR2_AS_OF, tw: w2.CALENDAR2_AS_OF, sg: w2.CALENDAR2_AS_OF, ca: w2.CALENDAR2_AS_OF, au: w2.CALENDAR2_AS_OF };
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ asOf: AS_OF[tool] ?? w.CALENDAR_AS_OF, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
