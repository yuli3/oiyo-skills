#!/usr/bin/env node
// Small check for a browser game: about a minute, no human needed.
//   node check.mjs <game folder | http(s) URL> [--keys "Enter ArrowRight:1.5 Space wait:1"] [--out <dir>] [--root <selector>] [--no-sound]
//   --root limits the phone and text rows to the game itself when the page also has a site header, menu or article.
//   A selector with spaces goes in quotes: click:"#stage button.go"
// Rows: boots · blank · responds · frozen · phone (375px fit, no scroll, 44px targets) · text (size, off-screen, overlap)
//       · emoji (in source) · figures (?scene=figures shot) · sound (every cue rendered offline and measured).
// Writes <out>/check.json and screenshots (default <game>/evidence). Exit code 1 when a row fails.
// Needs Playwright with Chromium (npx playwright install chromium). A row that cannot run is "not_assessed", never a pass.
import { createServer } from 'node:http';
import { readFile, readdir, mkdir, writeFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--keys' && args[args.indexOf(a) - 1] !== '--out' && args[args.indexOf(a) - 1] !== '--root');
if (!target) { console.error('usage: node check.mjs <game folder | URL> [--keys "..."] [--out dir] [--no-sound]'); process.exit(2); }
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const keys = opt('--keys', 'Enter ArrowRight:1 ArrowDown:1 Space wait:1');
const root = opt('--root', 'body');
const isUrl = /^https?:\/\//.test(target);
const out = path.resolve(opt('--out', isUrl ? 'evidence' : path.join(target, 'evidence')));
const rows = [];
const row = (name, result, detail = '') => { rows.push({ name, result, detail }); console.log(`${result.padEnd(13)} ${name.padEnd(9)} ${detail}`); };

async function loadPlaywright() {
  for (const from of [process.cwd() + '/', import.meta.url]) {
    try { return createRequire(from)('playwright'); } catch {}
  }
  try { return await import('playwright'); } catch {}
  return null;
}

// Serve the folder over http so modules, fetch and audio behave as on the web.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
async function serve(dir) {
  const root = path.resolve(dir);
  const server = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = path.join(root, p);
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

// "Enter ArrowRight:1.5 Space wait:1 click:text=Start" → actions
const tokens = (script) => (script.match(/(?:"[^"]*"|[^\s"])+/g) || []).map((t) => t.replace(/"/g, ''));
async function runKeys(page, script) {
  for (const tok of tokens(script)) {
    if (tok.startsWith('wait:')) { await page.waitForTimeout(+tok.slice(5) * 1000); continue; }
    if (tok.startsWith('click:')) { const sel = tok.slice(6); if (sel === 'center') { const v = page.viewportSize(); await page.mouse.click(v.width / 2, v.height / 2); } else await page.locator(sel).first().click({ timeout: 2000 }).catch(() => {}); continue; }
    const [k, hold] = tok.split(':');
    const key = k === 'Space' ? ' ' : k;
    if (hold) { await page.keyboard.down(key); await page.waitForTimeout(+hold * 1000); await page.keyboard.up(key); }
    else await page.keyboard.press(key);
    await page.waitForTimeout(80);
  }
}

// A cheap fingerprint of what is on screen: the biggest canvas (2D) downscaled, plus the game's own text picture.
const snap = async (page) => {
  const s = await look(page);
  // A WebGL canvas reads back empty from the page, so measure a picture of it instead.
  if (s.canvas !== null && (s.canvas === 'unreadable' || s.variance < 1)) {
    const big = await page.evaluateHandle(() => [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]);
    const png = await big.asElement()?.screenshot({ timeout: 20000 }).catch(() => null);
    if (png) Object.assign(s, await page.evaluate(measure, png.toString('base64')));
  }
  return s;
};
async function measure(b64) {
  const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
  const c = document.createElement('canvas'); c.width = 64; c.height = 36;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, 64, 36);
  const d = x.getImageData(0, 0, 64, 36).data; let h = 0, sum = 0, sq = 0;
  for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; sum += v; sq += v * v; h = (h * 31 + (v >> 3)) >>> 0; }
  const n = d.length / 4; return { canvas: h, variance: sq / n - (sum / n) ** 2 };
}
const look = (page) => page.evaluate(() => {
  const cs = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height);
  let canvas = null, variance = null;
  if (cs[0]) {
    try {
      const c = document.createElement('canvas'); c.width = 64; c.height = 36;
      const x = c.getContext('2d'); x.drawImage(cs[0], 0, 0, 64, 36);
      const d = x.getImageData(0, 0, 64, 36).data; let h = 0, sum = 0, sq = 0;
      for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; sum += v; sq += v * v; h = (h * 31 + (v >> 3)) >>> 0; }
      const n = d.length / 4; canvas = h; variance = sq / n - (sum / n) ** 2;
    } catch { canvas = 'unreadable'; }
  }
  const text = typeof window.render_game_to_text === 'function' ? window.render_game_to_text() : (window.game?.text?.() ?? null);
  return { canvas, variance, text, dom: document.body.innerText.length };
});

async function sourceEmoji(dir) {
  const hits = [];
  const walk = async (d) => {
    for (const e of await readdir(d, { withFileTypes: true })) {
      if (['node_modules', 'dist', 'evidence', '.git', 'vendor'].includes(e.name)) continue;
      const f = path.join(d, e.name);
      if (e.isDirectory()) await walk(f);
      else if (/\.(html|js|mjs|ts|tsx|jsx|json|css)$/.test(e.name)) {
        const lines = (await readFile(f, 'utf8')).split('\n');
        lines.forEach((l, i) => { const m = l.match(/\p{Extended_Pictographic}/u); if (m && !/^\s*(\/\/|\*|#)/.test(l)) hits.push(`${path.relative(dir, f)}:${i + 1} ${m[0]}`); });
      }
    }
  };
  await walk(dir);
  return hits;
}

// ---- sound: render each cue offline in the page, measure it here (thresholds from OIYO's sfx audit) ----
const BAR = { maxPeakDb: -1, cue: [-40, -8], ambience: [-58, -28], maxSpreadDb: 24, minAbove200: 0.5, maxSimilarity: 0.95 };
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr]; } }
  }
}
const EDGES = Array.from({ length: 25 }, (_, i) => 60 * Math.pow(16000 / 60, i / 24));
function spectrum(x, sr) {
  let n = 1; while (n < Math.min(x.length, 1 << 16)) n <<= 1;
  const re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < Math.min(n, x.length); i++) re[i] = x[i];
  fft(re, im);
  let total = 0, high = 0; const bands = new Array(24).fill(0);
  for (let k = 1; k < n / 2; k++) { const f = (k * sr) / n, e = re[k] ** 2 + im[k] ** 2; total += e; if (f >= 200) high += e; for (let b = 0; b < 24; b++) if (f >= EDGES[b] && f < EDGES[b + 1]) { bands[b] += e; break; } }
  return { total, high, bands };
}
function analyse(x, sr) {
  let first = -1, last = -1, peak = 0;
  for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; if (a > 1e-3) { if (first < 0) first = i; last = i; } }
  if (first < 0) return null;
  const act = x.subarray(first, last + 1), win = Math.round(sr * 0.05);
  let acc = 0, loud = 0;
  for (let i = 0; i < act.length; i++) { acc += act[i] ** 2; if (i >= win) acc -= act[i - win] ** 2; loud = Math.max(loud, Math.sqrt(Math.max(0, acc) / win)); }
  // clicks: from near silence to half the attack's peak within 0.5 ms (30 dB up), or 20 dB down within 0.5 ms, above -40 dBFS
  const step = Math.round(sr * 0.0005), env = [];
  for (let i = 0; i < x.length; i += step) { let p = 0; for (let j = i; j < Math.min(x.length, i + step); j++) p = Math.max(p, Math.abs(x[j])); env.push(p); }
  const mx = (a, b) => { let p = 1e-7; for (let k = Math.max(0, a); k < Math.min(env.length, b); k++) p = Math.max(p, env[k]); return p; };
  const floor = 10 ** (-40 / 20), clicks = [];
  for (let k = 0; k < env.length; k++) {
    if (20 * Math.log10(Math.max(env[k], 1e-7) / mx(k - 8, k)) >= 30 && env[k] >= floor && env[k] >= 0.5 * mx(k, k + 12)) clicks.push(`onset ${((k * step) / sr).toFixed(3)}s`);
    else if (k > 0 && 20 * Math.log10(mx(k - 2, k) / mx(k, k + 8)) >= 20 && mx(k - 2, k) >= floor) clicks.push(`cut ${((k * step) / sr).toFixed(3)}s`);
  }
  const whole = spectrum(act, sr), third = Math.max(1, Math.floor(act.length / 3)), prof = [];
  for (let s = 0; s < 3; s++) for (const e of spectrum(act.subarray(s * third, s === 2 ? act.length : (s + 1) * third), sr).bands) prof.push(Math.log10(1 + e * 1e6));
  const norm = Math.hypot(...prof) || 1;
  return { peakDb: 20 * Math.log10(peak), loudDb: 20 * Math.log10(loud || 1e-9), dur: (last - first + 1) / sr, clicks: [...new Set(clicks)].slice(0, 3), above200: whole.total ? whole.high / whole.total : 0, prof: prof.map((v) => v / norm) };
}
async function soundRow(page) {
  const cues = await page.evaluate(() => (window.game?.sfx || window.sfx)?.cues || null);
  if (!cues) return row('sound', 'not_assessed', 'no game.sfx.cues + render(name, offlineCtx) hook; check sound by hand or add the hook');
  const sr = 48000, fails = [], rep = {};
  for (const [name, meta] of Object.entries(cues)) {
    const len = Math.min(6, (meta.max || 1) + 0.5);
    const data = await page.evaluate(async ({ name, len, sr }) => {
      const ctx = new OfflineAudioContext(1, Math.ceil(len * sr), sr);
      (window.game?.sfx || window.sfx).render(name, ctx);
      return Array.from((await ctx.startRendering()).getChannelData(0));
    }, { name, len, sr }).catch((e) => { fails.push(`${name}: render failed (${e.message.split('\n')[0]})`); return null; });
    if (!data) continue;
    const r = analyse(Float32Array.from(data), sr);
    if (!r) { fails.push(`${name}: silent`); continue; }
    rep[name] = { ...r, ambience: meta.ambience };
    if (r.peakDb > BAR.maxPeakDb) fails.push(`${name}: peak ${r.peakDb.toFixed(1)} dBFS`);
    const [lo, hi] = meta.ambience ? BAR.ambience : BAR.cue;
    if (r.loudDb < lo || r.loudDb > hi) fails.push(`${name}: loudness ${r.loudDb.toFixed(1)} dBFS outside ${lo}..${hi}`);
    if (!meta.ambience && meta.max && r.dur > meta.max + 0.02) fails.push(`${name}: rings ${r.dur.toFixed(2)}s > ${meta.max}s`);
    if (!meta.ambience && r.clicks.length) fails.push(`${name}: hard ${r.clicks.join(', ')}`);
    if (r.above200 < BAR.minAbove200) fails.push(`${name}: ${(r.above200 * 100).toFixed(0)}% energy above 200 Hz (phone speakers lose it)`);
  }
  const shots = Object.entries(rep).filter(([, r]) => !r.ambience);
  if (shots.length) {
    const ls = shots.map(([, r]) => r.loudDb); if (Math.max(...ls) - Math.min(...ls) > BAR.maxSpreadDb) fails.push(`loudness spread ${(Math.max(...ls) - Math.min(...ls)).toFixed(1)} dB`);
    for (let i = 0; i < shots.length; i++) for (let j = i + 1; j < shots.length; j++) {
      const [an, a] = shots[i], [bn, b] = shots[j];
      const sim = a.prof.reduce((s, v, k) => s + v * b.prof[k], 0) * (Math.min(a.dur, b.dur) / Math.max(a.dur, b.dur)) * Math.exp(-Math.abs(a.loudDb - b.loudDb) / 30);
      if (sim > BAR.maxSimilarity) fails.push(`${an} and ${bn} sound alike (${sim.toFixed(3)})`);
    }
  }
  const distinct = shots.length;
  row('sound', fails.length ? 'fail' : 'pass', `${distinct} cues${Object.values(rep).some((r) => r.ambience) ? ' + ambience' : ''}${distinct < 6 ? ' (indie bar wants 6+)' : ''}${fails.length ? ' · ' + fails.join(' · ') : ''}`);
}

// ---- main ----
const pw = await loadPlaywright();
if (!pw) { console.error('not_assessed: Playwright not found. Install it: npm i -D playwright && npx playwright install chromium'); process.exit(3); }
await mkdir(out, { recursive: true });
const srv = isUrl ? null : await serve(target);
const base = isUrl ? target : srv.url;
const launch = { headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] };
let browser;
try { browser = await pw.chromium.launch(launch); }
catch { browser = await pw.chromium.launch({ ...launch, executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium' }).catch(() => null); }
if (!browser) { row('boots', 'not_assessed', 'no headless Chromium: npx playwright install chromium'); await writeFile(path.join(out, 'check.json'), JSON.stringify({ rows }, null, 2)); process.exit(3); }

try {
  // Desktop run
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  // An advert or analytics host that does not load here is not the game's fault.
  const foreign = (m) => { try { return /Failed to load resource/.test(m.text()) && new URL(m.location().url).origin !== new URL(base).origin; } catch { return false; } };
  page.on('pageerror', (e) => errors.push('uncaught: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !foreign(m)) errors.push('console: ' + m.text()); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(out, 'title.png') });
  const s0 = await snap(page);
  const hasHooks = await page.evaluate(() => !!(window.game && typeof window.game.press === 'function'));
  await runKeys(page, keys);
  const s1 = await snap(page);
  await page.screenshot({ path: path.join(out, 'play.png') });
  await page.waitForTimeout(1500);
  const s2 = await snap(page);
  const bad = errors.filter((e) => !/favicon/.test(e));
  row('boots', bad.length ? 'fail' : 'pass', bad.length ? bad.slice(0, 3).join(' | ') : 'no errors');
  if (s1.canvas === 'unreadable' || (s1.canvas === null && !s1.dom)) row('blank', 'not_assessed', 'canvas not readable (WebGL without preserveDrawingBuffer?): look at play.png');
  else row('blank', s1.canvas !== null && s1.variance < 4 ? 'fail' : 'pass', s1.variance !== null ? `screen variance ${s1.variance.toFixed(0)}` : 'DOM page');

  // Responds: the same wait with no input should give a different picture than the keyed run.
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const c0 = await snap(page);
  const waitOnly = tokens(keys).reduce((t, k) => t + (k.startsWith('wait:') ? +k.slice(5) : k.startsWith('click:') ? 0.3 : k.includes(':') ? +k.split(':')[1] : 0.08), 0);
  await page.waitForTimeout(waitOnly * 1000);
  const c1 = await snap(page);
  const keyed = s1.text ?? s1.canvas, idle = c1.text ?? c1.canvas;
  row('responds', keyed === idle ? 'fail' : 'pass', keyed === idle ? `the keys "${keys}" changed nothing: check the game's own controls` : (s1.text ? 'state differs from a run with no input' : 'screen differs from a run with no input'));
  const moving = s1.canvas !== s2.canvas || s1.text !== s2.text;
  const scene = await page.evaluate(() => window.game?.scene ?? null);
  row('frozen', moving || s1.text?.includes('"over"') || s1.text?.includes('"paused"') ? 'pass' : 'warn', moving ? 'screen moves after input' : `no change for 1.5 s after the keys${scene ? ' (scene ' + scene + ')' : ''}: a frozen screen, or a calm one by design`);
  void c0; void s0; void hasHooks;

  // Figures
  const sep = base.includes('?') ? '&' : '?';
  await page.goto(base + sep + 'scene=figures', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(out, 'figures.png') });
  const figScene = await page.evaluate(() => window.game?.scene ?? null);
  row('figures', figScene === 'figures' ? 'look' : 'not_assessed', figScene === 'figures' ? 'figures.png: look at it, every kind needs its own outline' : 'no ?scene=figures support');

  // Sound
  if (!args.includes('--no-sound')) await soundRow(page);
  await page.close();

  // Phone run
  const ctx = await browser.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const ph = await ctx.newPage();
  await ph.goto(base, { waitUntil: 'load' });
  await ph.waitForTimeout(1000);
  await ph.screenshot({ path: path.join(out, 'phone.png') });
  await ph.locator(root).first().scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
  const fit = await ph.evaluate((root) => {
    const top = document.querySelector(root) || document.body;
    const vw = innerWidth, vh = innerHeight, issues = [];
    if (document.documentElement.scrollWidth > vw + 1) issues.push(`sideways scroll (${document.documentElement.scrollWidth}px wide)`);
    const big = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (big) { const r = big.getBoundingClientRect(); if (r.bottom > vh + 1 || r.right > vw + 1) issues.push(`playfield runs off the first screen (${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.top)})`); }
    const small = [...top.querySelectorAll('button, a, [role=button], input, select')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.width < 44 || r.height < 44) && getComputedStyle(e).visibility !== 'hidden'; });
    if (small.length) issues.push(`${small.length} touch targets under 44px (${small.slice(0, 3).map((e) => e.textContent.trim().slice(0, 12) || e.tagName).join(', ')})`);
    return issues;
  }, root);
  row('phone', fit.length ? 'fail' : 'pass', fit.length ? fit.join(' · ') : '375px: fits, no sideways scroll, targets 44px+ (canvas-drawn buttons: check phone.png)');
  const txt = await ph.evaluate((root) => {
    const vw = innerWidth, vh = innerHeight, boxes = [], issues = [];
    const walker = document.createTreeWalker(document.querySelector(root) || document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode; if (!n.textContent.trim()) continue;
      const el = n.parentElement, cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (!r.width) continue;
      if (parseFloat(cs.fontSize) < 12) issues.push(`"${n.textContent.trim().slice(0, 16)}" ${cs.fontSize}`);
      if (r.right > vw + 1 || r.left < -1 || r.bottom > vh + 1) issues.push(`"${n.textContent.trim().slice(0, 16)}" off screen`);
      boxes.push(r);
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j], w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 0 && h > 0 && w * h > 0.25 * Math.min(a.width * a.height, b.width * b.height)) { issues.push('two texts overlap'); i = boxes.length; break; }
    }
    return { issues, count: boxes.length };
  }, root);
  row('text', txt.issues.length ? 'fail' : txt.count ? 'pass' : 'look', txt.count ? (txt.issues.slice(0, 4).join(' · ') || `${txt.count} DOM texts ok at 375px`) : 'text is drawn on canvas: check phone.png for size (12px+), clipping and overlap');
  await ctx.close();

  // Phone held sideways: after the first keys, is every control still inside the screen?
  const sctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const side = await sctx.newPage();
  await side.goto(base, { waitUntil: 'load' });
  await side.waitForTimeout(1000);
  await runKeys(side, keys);
  await side.locator(root).first().evaluate((e) => e.scrollIntoView({ block: 'start' })).catch(() => {});
  await side.waitForTimeout(300);
  await side.screenshot({ path: path.join(out, 'sideways.png') });
  const cut = await side.evaluate((root) => {
    const top = document.querySelector(root) || document.body, out = [];
    // Cut by the screen or by a parent that hides what sticks out. Inside a parent that scrolls it can be reached.
    for (const e of top.querySelectorAll('button, [role=button], [role=slider], input, select')) {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || !r.height || cs.visibility === 'hidden') continue;
      let box = { l: 0, t: 0, r: innerWidth, b: innerHeight }, scrolls = false;
      for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) {
        const o = getComputedStyle(p); if (/auto|scroll/.test(o.overflowY + o.overflowX) && p !== document.body) { scrolls = true; break; }
        if (/hidden|clip/.test(o.overflowY)) { const q = p.getBoundingClientRect(); box = { l: Math.max(box.l, q.left), t: Math.max(box.t, q.top), r: Math.min(box.r, q.right), b: Math.min(box.b, q.bottom) }; }
      }
      if (!scrolls && (r.bottom > box.b + 2 || r.top < box.t - 2 || r.right > box.r + 2 || r.left < box.l - 2)) out.push((e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 16));
    }
    return out;
  }, root);
  row('sideways', cut.length ? 'fail' : 'look', cut.length ? `844x390: ${cut.length} controls cut off (${cut.slice(0, 4).join(', ')})` : '844x390: DOM controls fit; look at sideways.png for canvas-drawn ones and for cards that cover the play');
  await sctx.close();

  if (!isUrl) { const hits = await sourceEmoji(path.resolve(target)); row('emoji', hits.length ? 'fail' : 'pass', hits.length ? hits.slice(0, 5).join(' · ') : 'no emoji or pictographs in source'); }
  else row('emoji', 'not_assessed', 'URL target: source not scanned');
} finally {
  await browser.close();
  srv?.close();
}

await writeFile(path.join(out, 'check.json'), JSON.stringify({ target, keys, at: new Date().toISOString(), rows }, null, 2));
console.log(`\nshots and check.json in ${out}`);
process.exit(rows.some((r) => r.result === 'fail') ? 1 : 0);
