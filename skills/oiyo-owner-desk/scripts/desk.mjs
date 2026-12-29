#!/usr/bin/env node
// 사장님 경영 데스크 명령
//   node scripts/desk.mjs init <폴더>                      빈 장부 CSV 7개 만들기 (있는 파일은 안 덮음)
//   node scripts/desk.mjs analyze <폴더> [--country kr]     경영 숫자 JSON
//   node scripts/desk.mjs dashboard <폴더> <out.html>       대시보드 한 장
//   node scripts/desk.mjs statements <폴더>                 월별 손익 마크다운
//   node scripts/desk.mjs check <폴더>                      장부 빈칸·형식 점검
import fs from "node:fs";
import path from "node:path";
import { readBooks, TABLES, toCsv, num } from "./lib.mjs";
import { analyze, DEFAULTS } from "./analyze.mjs";
import { dashboardHtml, statementsMd } from "./report.mjs";

const [cmd, dir, ...rest] = process.argv.slice(2);
const flag = (n, d) => { const i = rest.indexOf(`--${n}`); return i >= 0 ? rest[i + 1] : d; };
const opts = { country: flag("country", "kr"), asOf: flag("as-of") };
if (flag("workforce") !== undefined) opts.workforce = Number(flag("workforce"));

function check(books) {
  const issues = [];
  const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
  books.transactions.forEach((r, i) => {
    if (!isDate(r.date)) issues.push(`transactions ${i + 2}줄: 날짜는 2026-12-29 꼴로`);
    if (!r.kind) issues.push(`transactions ${i + 2}줄: 구분(kind)이 비었어요`);
    if (r.amount === "" || Number.isNaN(num(r.amount))) issues.push(`transactions ${i + 2}줄: 금액이 숫자가 아니에요`);
  });
  const products = new Set(books.products.map((p) => p.product));
  books.recipes.forEach((r, i) => { if (!products.has(r.product)) issues.push(`recipes ${i + 2}줄: products에 없는 상품 ${r.product}`); });
  const mats = new Set(books.materials.map((m) => m.material));
  for (const r of books.recipes) if (!mats.has(r.material)) issues.push(`recipes: ${r.material} 단가가 materials에 없어요`);
  const staff = new Set(books.staff.map((s) => s.staff));
  for (const a of books.attendance) if (!staff.has(a.staff)) { issues.push(`attendance: staff에 없는 이름 ${a.staff}`); break; }
  return { ok: issues.length === 0, issues: [...new Set(issues)].slice(0, 50), counts: Object.fromEntries(Object.entries(books).map(([k, v]) => [k, v.length])) };
}

if (!cmd || !dir) {
  console.log(fs.readFileSync(new URL(import.meta.url)).toString().split("\n").slice(1, 8).join("\n"));
  console.log(`\n나라: ${Object.keys(DEFAULTS).join(", ")}`);
  process.exit(cmd ? 1 : 0);
}

if (cmd === "init") {
  fs.mkdirSync(dir, { recursive: true });
  const made = [];
  for (const [t, cols] of Object.entries(TABLES)) {
    const f = path.join(dir, `${t}.csv`);
    if (!fs.existsSync(f)) { fs.writeFileSync(f, toCsv([], cols)); made.push(f); }
  }
  console.log(JSON.stringify({ made, skipped: Object.keys(TABLES).length - made.length }, null, 2));
} else {
  const books = readBooks(dir);
  if (cmd === "check") console.log(JSON.stringify(check(books), null, 2));
  else if (cmd === "analyze") console.log(JSON.stringify(analyze(books, opts), null, 2));
  else if (cmd === "statements") console.log(statementsMd(analyze(books, opts)));
  else if (cmd === "dashboard") {
    const out = rest[0] && !rest[0].startsWith("--") ? rest[0] : path.join(dir, "dashboard.html");
    fs.writeFileSync(out, dashboardHtml(analyze(books, opts), flag("title", "우리 가게 경영 한 장")));
    console.log(out);
  } else { console.error(`모르는 명령: ${cmd}`); process.exit(1); }
}
