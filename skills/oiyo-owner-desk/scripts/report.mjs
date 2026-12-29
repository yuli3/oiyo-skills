// 분석 결과 → 대시보드 HTML 한 장, 마크다운 손익표·보고서. 바깥 파일·글꼴·스크립트 없음.
import { pct, fmt } from "./analyze.mjs";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fp = (x) => (Math.abs(x) < 100 ? Number(x).toFixed(1) : fmt(x));
const ACCENT = "#0f766e", MUTED = "#94a3b8", NEG = "#b91c1c";

function bars(rows, { key, label, line, lineLabel }) {
  const W = 640, H = 220, P = 36, n = rows.length || 1;
  const max = Math.max(1, ...rows.map((r) => Math.abs(r[key])));
  const bw = (W - P * 2) / n;
  const y = (v) => H - P - (v / max) * (H - P * 2);
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
  svg += `<line x1="${P}" x2="${W - P}" y1="${y(0)}" y2="${y(0)}" stroke="#e2e8f0"/>`;
  rows.forEach((r, i) => {
    const v = r[key], x = P + i * bw + bw * 0.15, top = Math.min(y(v), y(0)), h = Math.abs(y(v) - y(0));
    const last = i === n - 1;
    svg += `<rect x="${x}" y="${top}" width="${bw * 0.7}" height="${Math.max(1, h)}" fill="${v < 0 ? NEG : last ? ACCENT : MUTED}"><title>${esc(r.month)} ${fmt(v)}</title></rect>`;
    if (n <= 14 || i % 2 === 0) svg += `<text x="${x + bw * 0.35}" y="${H - 12}" font-size="10" text-anchor="middle" fill="#64748b">${esc(r.month.slice(2))}</text>`;
  });
  if (line) {
    const pts = rows.map((r, i) => (r[line] === null ? null : `${P + i * bw + bw / 2},${P + (1 - r[line]) * (H - P * 2) * 0.9}`)).filter(Boolean);
    svg += `<polyline points="${pts.join(" ")}" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="4 3"><title>${esc(lineLabel)}</title></polyline>`;
  }
  return svg + "</svg>";
}

export function dashboardHtml(a, title = "우리 가게 경영 한 장") {
  const last = a.monthly.at(-1) || {};
  const kpi = [
    ["이번 달 매출", fmt(last.sales), a.growth.mom === undefined ? "" : `지난달보다 ${pct(a.growth.mom)}`],
    ["영업이익", fmt(last.profit), `이익률 ${pct(last.operatingMargin)}`],
    ["손익분기 매출", a.breakEven ? fmt(a.breakEven.salesNeeded) : "-", a.breakEven ? `여유 ${pct(a.breakEven.safetyMargin)}` : "재료비·고정비가 필요해요"],
    ["인건비 비율", pct(last.laborShare), "매출 대비"],
  ];
  const prodRows = a.products.map((p) => `<tr><td>${esc(p.product)}</td><td>${fmt(p.netPrice)}</td><td>${fmt(p.materialCost)}</td><td>${pct(p.materialRatio)}</td><td>${p.fullMargin === null ? "-" : pct(p.fullMargin)}</td><td>${fmt(p.unitsRecent)}</td></tr>`).join("");
  const matRows = a.materials.slice(0, 8).map((m) => `<tr><td>${esc(m.material)}</td><td>${fp(m.first.price)} → ${fp(m.last.price)}</td><td>${pct(m.change)}</td><td>${fmt(m.monthlyCost)}</td><td>${fmt(m.profitHitIf10pct)}</td></tr>`).join("");
  const utilRows = a.utilities.map((u) => `<tr><td>${esc(u.kind)}</td><td>${esc(u.lastMonth)}</td><td>${fmt(u.last)}</td><td>${pct(u.jump)}</td><td>${pct(u.yoy)}</td></tr>`).join("");
  const staffRows = a.staff.map((s) => `<tr><td>${esc(s.staff)}</td><td>${esc(s.role)}</td><td>${s.avgWeeklyHours ?? "-"}</td><td>${s.maxWeeklyHours ?? "-"}</td><td>${s.leaveDays}</td><td>${s.nextAnniversary ? esc(s.nextAnniversary.date) : "-"}</td></tr>`).join("");
  const corr = a.correlation ? `<p class="note">재료 값 지수와 매출총이익률의 상관 r = <b>${a.correlation.r ?? "-"}</b> (${a.correlation.n}개월, ${esc(a.correlation.reading)}). 재료 값이 1% 오르면 이익률이 약 ${a.correlation.marginPointsPer1pct ?? "-"}%p 움직였어요.</p>` : "";
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>
body{font-family:system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;margin:0;background:#f8fafc;color:#0f172a;line-height:1.5}
main{max-width:960px;margin:0 auto;padding:24px 16px 48px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:32px 0 8px;padding-top:16px;border-top:1px solid #e2e8f0}
.sub{color:#64748b;font-size:13px}.kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:16px 0}
.kpi div{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:12px}.kpi b{display:block;font-size:22px}.kpi span{color:#64748b;font-size:12px}
ol.todo{background:#f0fdfa;border-left:4px solid ${ACCENT};padding:12px 12px 12px 32px;margin:0}
table{width:100%;border-collapse:collapse;font-size:13px;background:#fff}th,td{padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:right}th:first-child,td:first-child{text-align:left}
th{color:#475569;font-weight:600}svg{width:100%;height:auto;background:#fff}.note{color:#475569;font-size:13px}
details{margin-top:24px;font-size:13px;color:#475569}
@media (prefers-color-scheme:dark){body{background:#0b1220;color:#e2e8f0}.kpi div,table,svg{background:#111a2c;border-color:#1e293b}th,td{border-color:#1e293b}ol.todo{background:#0f2a28}}
</style>
<main>
<h1>${esc(title)}</h1>
<div class="sub">기준 ${esc(a.asOf)} · 단위 ${esc(a.currency)} · 부가세 뺀 금액</div>
<section class="kpi">${kpi.map(([k, v, s]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b><span>${esc(s)}</span></div>`).join("")}</section>
<h2>이번 주 할 일</h2>
<ol class="todo">${(a.thisWeek.length ? a.thisWeek : ["큰 경고는 없어요. 다음 달 장부를 이어서 넣어 주세요."]).map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
<h2>돈이 남고 있나 — 월 매출과 영업이익</h2>
<p class="note">월 매출 (점선: 매출총이익률)</p>
${bars(a.monthly, { key: "sales", label: "월 매출", line: "grossMargin", lineLabel: "매출총이익률" })}
<p class="note">월 영업이익 (빨간 막대는 손실)</p>
${bars(a.monthly, { key: "profit", label: "월 영업이익" })}
<p class="note">성장: 지난달 ${pct(a.growth.mom)}, 작년 같은 달 ${pct(a.growth.yoy)}, 추세 월 ${pct(a.growth.trendPerMonth)}${a.growth.annualized != null ? `, 1년 치로 늘리면 ${pct(a.growth.annualized)}` : ""}.</p>
<h2>무엇이 남기나 — 상품별 한 개 원가</h2>
<table><tr><th>상품</th><th>판매가(세 뺌)</th><th>재료비</th><th>재료비 비율</th><th>전체 이익률(어림)</th><th>최근 판매</th></tr>${prodRows || '<tr><td colspan="6">products.csv와 recipes.csv를 넣으면 보여요.</td></tr>'}</table>
<h2>무엇이 흔드나 — 원재료 값</h2>
<table><tr><th>재료</th><th>값 변화</th><th>오른 비율</th><th>한 달 재료비</th><th>10% 오르면 이익 감소</th></tr>${matRows || '<tr><td colspan="5">materials.csv를 넣으면 보여요.</td></tr>'}</table>
${corr}
<h2>새는 돈 — 공공요금</h2>
<table><tr><th>종류</th><th>달</th><th>금액</th><th>직전 3개월 대비</th><th>작년 같은 달 대비</th></tr>${utilRows || '<tr><td colspan="5">utilities.csv를 넣으면 보여요.</td></tr>'}</table>
<h2>사람 — 근무 시간·휴가</h2>
<table><tr><th>직원</th><th>직무</th><th>주 평균 시간</th><th>가장 긴 주</th><th>휴가 일수</th><th>다음 근속 기념일</th></tr>${staffRows || '<tr><td colspan="6">staff.csv와 attendance.csv를 넣으면 보여요.</td></tr>'}</table>
<details><summary>어떻게 계산했나</summary><ul>${a.assumptions.concat(a.notCalculated).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>
</main></html>`;
}

export function statementsMd(a) {
  const head = "| 달 | 매출 | 재료비 | 인건비 | 공공요금 | 임대료 | 기타 | 영업이익 | 이익률 | 현금 증감 |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|";
  const rows = a.monthly.map((r) => `| ${r.month} | ${fmt(r.sales)} | ${fmt(r.material)} | ${fmt(r.labor)} | ${fmt(r.utility)} | ${fmt(r.rent)} | ${fmt(r.other)} | ${fmt(r.profit)} | ${pct(r.operatingMargin)} | ${fmt(r.netCash)} |`);
  const tot = (k) => a.monthly.reduce((s, r) => s + r[k], 0);
  rows.push(`| **합계** | ${fmt(tot("sales"))} | ${fmt(tot("material"))} | ${fmt(tot("labor"))} | ${fmt(tot("utility"))} | ${fmt(tot("rent"))} | ${fmt(tot("other"))} | ${fmt(tot("profit"))} | ${pct(tot("sales") ? tot("profit") / tot("sales") : null)} | ${fmt(tot("netCash"))} |`);
  return `## 월별 손익 (관리용, 부가세 뺀 금액, 기준 ${a.asOf})\n\n${head}\n${rows.join("\n")}\n\n세무 신고용 재무제표가 아니에요. 감가상각·미지급 비용·재고 증감은 회계팀 결산에서 더합니다.\n`;
}
