#!/usr/bin/env node
// Builds the field and country bundles: plugins/open-oiyo-<id>/ and their entries in .claude-plugin/marketplace.json.
//
// Why (2026-12-24, 세운 「우리 스킬들도 도메인 나누고 나라별로 나눠서 스킬 배포」): the one plugin `oiyo-skills` loads
// all skills and the full MCP server (360+ tools). Someone in Japan who only wants Japanese tax help should be able
// to install just that. Each bundle is a small plugin whose skills/ holds symlinks to ../../../skills/<name>; Claude
// Code copies the target into its cache when it installs (symlinks within the marketplace are dereferenced), so the
// skills keep one source. The `oiyo-skills` entry stays first and unchanged, so existing installs keep working.
//
// Country bundles connect that country's own MCP address (/mcp/<cc>, only its tools). Field bundles and Korea use
// /mcp/lite (finder plus describe/run gateway for every tool), so no bundle loads the full tool list.
// No `version` in the bundle manifests: Claude Code then uses the git commit, so every merge reaches users.
//
// Run from the repo root:  node scripts/build-bundles.mjs           (rewrite)
//                          node scripts/build-bundles.mjs --check   (CI: fail if anything is out of date)
// Source of truth: scripts/bundles.json. Every folder in skills/ must be listed there.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CHECK = process.argv.includes("--check");
const MCP_BASE = "https://api-oiyo.861106.workers.dev/mcp";
const PREFIX = "open-oiyo-";
const README_START = "<!-- bundles:start (scripts/build-bundles.mjs) -->";
const README_END = "<!-- bundles:end -->";

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "bundles.json"), "utf8"));
const problems = [];

// 1. Every skill folder is tagged, every tag is known.
const folders = fs.readdirSync(path.join(ROOT, "skills"), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
for (const name of folders) if (!cfg.skills[name]) problems.push(`skills/${name} is not listed in scripts/bundles.json`);
for (const [name, tag] of Object.entries(cfg.skills)) {
  if (!folders.includes(name)) problems.push(`scripts/bundles.json lists ${name}, but skills/${name} does not exist`);
  for (const d of tag.domains) if (!cfg.domains[d]) problems.push(`${name}: unknown domain ${d}`);
  for (const c of tag.countries) if (!cfg.countries[c]) problems.push(`${name}: unknown country ${c}`);
  if (!tag.domains.length) problems.push(`${name}: needs at least one domain`);
}
if (problems.length) fail();

// 2. Bundles: countries first (most people know where they live), then fields.
const bundles = [
  ...Object.entries(cfg.countries).map(([id, c]) => ({
    id, kind: "country", title: `${c.flag} ${c.title}`, en: c.en,
    mcp: c.mcp, skills: folders.filter(s => cfg.skills[s].countries.includes(id)),
  })),
  ...Object.entries(cfg.domains).map(([id, d]) => ({
    id, kind: "domain", title: d.title, en: d.en, about: d.description,
    mcp: id === "make" ? null : "lite", skills: folders.filter(s => cfg.skills[s].domains.includes(id)),
  })),
];

const author = { name: "Seun Cho (Oiyo Tech)", url: "https://github.com/yuli3" };
const files = new Map(); // relative path -> content (text) or { link: target }

for (const b of bundles) {
  const name = PREFIX + b.id;
  const description = b.kind === "country"
    ? `Open OIYO Skills for ${b.en}: ${b.skills.length} tax, work and everyday-law guide skills that cover ${b.en}${b.mcp ? `, with the read-only ${b.mcp === "lite" ? "OIYO" : b.en} calculator MCP server` : ""}. Official-source guidance, not legal or tax advice.`
    : `Open OIYO Skills, ${b.en}: ${b.skills.length} skills. ${b.about}${b.mcp ? " Uses the read-only OIYO calculator MCP server." : ""}`;
  const manifest = {
    name,
    description,
    author,
    homepage: "https://tools.oiyo.net",
    repository: "https://github.com/yuli3/oiyo-skills",
    license: "CC-BY-4.0",
    keywords: b.kind === "country" ? [b.id, b.en.toLowerCase(), "tax", "law", "labor", "calculator"] : [b.id, "tax", "law", "calculator"],
    ...(b.mcp ? { mcpServers: { [`oiyo-${b.mcp}`]: { type: "http", url: `${MCP_BASE}/${b.mcp}` } } } : {}),
  };
  b.name = name;
  b.description = description;
  const dir = `plugins/${name}`;
  files.set(`${dir}/.claude-plugin/plugin.json`, JSON.stringify(manifest, null, 2) + "\n");
  for (const s of b.skills) files.set(`${dir}/skills/${s}`, { link: `../../../skills/${s}` });
}

// 3. Marketplace: keep the all-in-one entry exactly as it is, replace the bundle entries.
const mpPath = ".claude-plugin/marketplace.json";
const mp = JSON.parse(fs.readFileSync(path.join(ROOT, mpPath), "utf8"));
const keep = mp.plugins.filter(p => !p.name.startsWith(PREFIX));
mp.plugins = [
  ...keep,
  ...bundles.map(b => ({
    name: b.name,
    source: `./plugins/${b.name}`,
    description: b.description,
    category: "productivity",
    tags: b.kind === "country" ? [b.id, "country", "tax", "law"] : [b.id, "field", "tax", "law"],
  })),
];
files.set(mpPath, JSON.stringify(mp, null, 2) + "\n");

// 4. README table between the markers.
const readmePath = "README.md";
const readme = fs.readFileSync(path.join(ROOT, readmePath), "utf8");
const s = readme.indexOf(README_START), e = readme.indexOf(README_END);
if (s < 0 || e < s) problems.push(`README.md needs the markers ${README_START} … ${README_END}`);
else {
  const row = b => `| \`${b.name}\` | ${b.title} | ${b.skills.length} | ${b.mcp ? `\`/mcp/${b.mcp}\`` : "없음"} | ${b.skills.map(x => `\`${x}\``).join(" ")} |`;
  const head = "| 플러그인 | 묶음 | 스킬 | 계산 MCP | 들어 있는 스킬 |\n| --- | --- | --- | --- | --- |";
  const table = [
    README_START,
    "**나라별 묶음** — 사는 곳(또는 일하는 곳) 하나만 고르면 그 나라를 다루는 스킬만 들어와요.",
    "",
    head,
    ...bundles.filter(b => b.kind === "country").map(row),
    "",
    "**분야별 묶음** — 나라와 상관없이 한 분야만 필요할 때 골라요.",
    "",
    head,
    ...bundles.filter(b => b.kind === "domain").map(row),
    README_END,
  ].join("\n");
  files.set(readmePath, readme.slice(0, s) + table + readme.slice(e + README_END.length));
}
if (problems.length) fail();

// 5. Write or compare. Stale bundle folders and links are removed too.
const want = new Set(files.keys());
const stale = [];
const pluginsDir = path.join(ROOT, "plugins");
if (fs.existsSync(pluginsDir)) {
  for (const p of fs.readdirSync(pluginsDir)) {
    if (!p.startsWith(PREFIX)) continue;
    if (!bundles.some(b => b.name === p)) { stale.push(`plugins/${p}`); continue; }
    const sk = path.join(pluginsDir, p, "skills");
    if (fs.existsSync(sk)) for (const l of fs.readdirSync(sk)) if (!want.has(`plugins/${p}/skills/${l}`)) stale.push(`plugins/${p}/skills/${l}`);
  }
}

const changed = [];
for (const [rel, content] of files) {
  const abs = path.join(ROOT, rel);
  if (typeof content === "string") {
    const cur = fs.existsSync(abs) ? fs.readFileSync(abs, "utf8") : null;
    if (cur === content) continue;
    changed.push(rel);
    if (!CHECK) { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, content); }
  } else {
    let cur = null;
    try { cur = fs.readlinkSync(abs); } catch {}
    if (cur === content.link) continue;
    changed.push(rel);
    if (!CHECK) { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.rmSync(abs, { recursive: true, force: true }); fs.symlinkSync(content.link, abs); }
  }
}
if (!CHECK) for (const rel of stale) fs.rmSync(path.join(ROOT, rel), { recursive: true, force: true });

const out = [...changed, ...stale.map(x => `${x} (remove)`)];
if (CHECK && out.length) {
  problems.push(`Bundles are out of date. Run: node scripts/build-bundles.mjs and commit.\n  ${out.join("\n  ")}`);
  fail();
}
console.log(`${bundles.length} bundles (${bundles.filter(b => b.kind === "country").length} countries, ${bundles.filter(b => b.kind === "domain").length} fields) from ${folders.length} skills.${CHECK ? " Up to date." : ` ${out.length} file(s) changed.`}`);

function fail() {
  console.error(problems.join("\n"));
  process.exit(1);
}
