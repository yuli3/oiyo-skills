// 사장님 경영 데스크 — 장부 CSV 읽기와 숫자 계산. 바깥 패키지 없음 (Node 18+).
// 세금·급여 금액은 계산하지 않는다. 그건 OIYO 계산 MCP나 각 나라 스킬로 넘긴다.
import fs from "node:fs";
import path from "node:path";

// ── CSV ──────────────────────────────────────────────────────────────
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== "")) rows.push(row);
  if (!rows.length) return [];
  const head = rows[0].map((h) => alias(h.trim()));
  return rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
}

export function toCsv(rows, cols) {
  const esc = (v) => (/[",\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ""));
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n") + "\n";
}

// 한국어 머리글도 받는다 (구글 시트에서 사장님이 직접 쓴 표).
const ALIASES = {
  날짜: "date", 일자: "date", 월: "month", 구분: "kind", 종류: "kind", 계정: "category", 분류: "category",
  품목: "item", 상품: "product", 메뉴: "product", 수량: "qty", 금액: "amount", 공급가액: "amount", 부가세: "vat", 세액: "vat",
  거래처: "counterparty", 증빙: "evidence", 메모: "memo", 판매가: "price", 단위: "unit", 부가세포함: "vat_included",
  재료: "material", 원재료: "material", 사용량: "qty_per_unit", 단가: "price", 이름: "staff", 직원: "staff", 직무: "role",
  입사일: "start", 퇴사일: "end", 급여형태: "pay_type", 시급: "wage", 월급: "wage", 임금: "wage", 주소정근로시간: "weekly_hours",
  출근: "in", 퇴근: "out", 휴게분: "break_min", 휴가: "leave", 사용량값: "usage",
};
const alias = (h) => ALIASES[h] ?? h.toLowerCase();

export const TABLES = {
  transactions: ["date", "kind", "category", "item", "qty", "amount", "vat", "counterparty", "evidence", "memo"],
  products: ["product", "price", "vat_included"],
  recipes: ["product", "material", "qty_per_unit", "unit"],
  materials: ["date", "material", "unit", "price"],
  staff: ["staff", "role", "start", "end", "pay_type", "wage", "weekly_hours"],
  attendance: ["date", "staff", "in", "out", "break_min", "leave"],
  utilities: ["month", "kind", "amount", "usage"],
};

export function readBooks(dir) {
  const books = {};
  for (const t of Object.keys(TABLES)) {
    const f = path.join(dir, `${t}.csv`);
    books[t] = fs.existsSync(f) ? parseCsv(fs.readFileSync(f, "utf8")) : [];
  }
  return books;
}

// ── 숫자 도우미 ───────────────────────────────────────────────────────
export const num = (v) => {
  if (v === undefined || v === null || v === "") return 0;
  const n = Number(String(v).replace(/[,\s원₩$€£¥]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const round = (x, d = 0) => (x === null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
export const monthOf = (d) => String(d).slice(0, 7);
export const ratio = (a, b) => (b ? a / b : null);

export function pearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return null;
  const mx = sum(xs) / n, my = sum(ys) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
}

// 최소제곱 기울기 (y = a + b·x)
export function slope(xs, ys) {
  const n = xs.length;
  if (n < 2) return null;
  const mx = sum(xs) / n, my = sum(ys) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  return sxx ? sxy / sxx : null;
}

export function monthsBetween(a, b) {
  const [ya, ma] = a.split("-").map(Number), [yb, mb] = b.split("-").map(Number);
  return (yb - ya) * 12 + (mb - ma);
}

export function minutes(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm).trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

// ISO 주 (월요일 시작) 열쇠
export function weekKey(dateStr) {
  const d = new Date(dateStr + "T00:00:00Z");
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}
