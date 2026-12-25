#!/usr/bin/env node
// World parcel import guide (JP, UK, CA, DE, FR, ES, AU, SG, CN, TW, US) — CLI. Logic: small-parcel-import-2026.mjs, world-parcel-import-2-2026.mjs and world-parcel-import-3-2026.mjs (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tool).
//   node scripts/calc.mjs <country> '<json>'     country: jp | uk | ca | de | fr | es | au | sg | cn | tw | us
import * as a from "./small-parcel-import-2026.mjs";
import * as b from "./world-parcel-import-2-2026.mjs";
import * as c from "./world-parcel-import-3-2026.mjs";

const eu = (country) => (x) => b.euParcel({ ...x, country });
const TOOLS = { jp: a.jpSmallParcel, uk: a.ukSmallParcel, ca: a.caMailParcel, de: eu("de"), fr: eu("fr"), es: eu("es"), au: b.auParcel, sg: b.sgParcel, cn: b.cnCrossBorder, tw: c.twParcel, us: c.usParcel };
const AS_OF = { jp: a.PARCEL_AS_OF, uk: a.PARCEL_AS_OF, ca: a.PARCEL_AS_OF, tw: c.PARCEL3_AS_OF, us: c.PARCEL3_AS_OF };
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ asOf: AS_OF[tool] ?? b.PARCEL2_AS_OF, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
