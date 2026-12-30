// node scripts/test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "./check.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(dir, "..", "examples", f), "utf8");
let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok", name); };

t("좋은 예시는 전부 통과", () => {
  const r = check(read("game-portfolio-memo.md"));
  assert.equal(r.score, r.total, JSON.stringify(r.findings.filter((f) => !f.ok)));
});
t("나쁜 예시는 떨어짐", () => {
  const r = check(read("bad-memo.md"));
  assert.equal(r.pass, false);
  for (const id of ["sentence-titles", "answer-first", "next-actions", "plain-words", "boundary", "alternatives"])
    assert.equal(r.findings.find((f) => f.id === id).ok, false, id);
});
t("번역투를 줄 번호와 함께 잡음", () => {
  const r = check("# 가격을 올리자\n가격을 5% 올리자(가정).\n이 안에 대한 의견");
  assert.match(r.findings.find((f) => f.id === "plain-words").detail, /3줄 「에 대한」/);
});
t("틀의 칸 이름 제목은 문장 아니어도 됨", () => {
  const r = check("# 이번 달은 광고를 멈추자\n## 가정\n## 다음 행동\n| 할 일 | 담당 | 기한 |\n|---|---|---|\n| 끄기 | 대표 | 1월 3일까지 |");
  assert.equal(r.findings.find((f) => f.id === "sentence-titles").ok, true);
  assert.equal(r.findings.find((f) => f.id === "next-actions").ok, true);
});
t("출처 없는 숫자를 셈", () => {
  const r = check("# 늘리자\n매출 3억 원\n고객 1,200명\n전환 3%");
  assert.equal(r.findings.find((f) => f.id === "numbers-sourced").ok, false);
});
console.log(`${n} tests passed`);
