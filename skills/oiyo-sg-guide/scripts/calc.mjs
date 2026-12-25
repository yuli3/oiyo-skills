#!/usr/bin/env node
// Singapore guide (income tax, CPF contributions, notice period, annual leave, overtime, rest-day pay) — CLI. Logic: world-de-sg-pack-2026.mjs (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <tool> '<json>'     tool: tax | cpf | notice | leave | overtime | restDay
import * as w from "./world-de-sg-pack-2026.mjs";
import { sgAnnualLeave } from "./world-work-tenancy-2026.mjs";
import { calculateSingaporeOvertime, calculateSingaporeRestDay } from "./singapore-work-pay.mjs";

const TOOLS = { tax: w.sgIncomeTax, cpf: w.sgCpf, notice: w.sgNotice, leave: sgAnnualLeave, overtime: (x) => calculateSingaporeOvertime({ ...x, scopeConfirmed: true }), restDay: (x) => calculateSingaporeRestDay({ ...x, scopeConfirmed: true }) };
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ asOf: w.DESG_AS_OF, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
