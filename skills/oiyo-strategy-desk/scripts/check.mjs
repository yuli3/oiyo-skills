#!/usr/bin/env node
// 경영기법 데스크 결과물 검사기 (명령줄). 검사 내용은 check-core.mjs.
// 사용: node check.mjs <파일.md> [--json] [--strict]   (--strict: 통과 못 하면 종료 코드 1)
import fs from "node:fs";
import { check } from "./check-core.mjs";

export { check };

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  if (!file) {
    console.error("사용: node check.mjs <결과물.md> [--json] [--strict]");
    process.exit(2);
  }
  const res = check(fs.readFileSync(file, "utf8"));
  if (args.includes("--json")) console.log(JSON.stringify(res, null, 2));
  else {
    console.log(`점수 ${res.score}/${res.total} — ${res.pass ? "통과" : "고칠 것 있음"} (형식 검사. 논리는 references/review.md로)`);
    for (const f of res.findings) console.log(`${f.ok ? "✓" : "✗"} ${f.label}${f.detail ? " — " + f.detail : ""}`);
  }
  if (args.includes("--strict") && !res.pass) process.exit(1);
}
