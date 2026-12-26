// Starter: fixed step, scenes, input, save, juice, check hooks. The tiny demo (a lantern keeper
// gathering sparks while moths close in) only shows the patterns: replace the game, keep the hooks.
(function () {
  const STEP = 1 / 60;
  const SAVE = 'game:save:v1';
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('game');
  const g2 = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;

  const save = Object.assign({ best: 0, cleared: 0 }, JSON.parse(localStorage.getItem(SAVE) || '{}'));
  const persist = () => localStorage.setItem(SAVE, JSON.stringify(save));

  // ---- state (plain data: the rules read and write only this) ----
  const S = { scene: 'title', t: 0, score: 0, hp: 3, player: { x: 0, y: 0 }, sparks: [], moths: [], spawn: 0, shake: 0, stop: 0, rng: 1 };
  const rand = () => ((S.rng = (S.rng * 16807) % 2147483647) / 2147483647); // seeded: a run replays the same
  function reset() {
    Object.assign(S, { scene: 'play', t: 0, score: 0, hp: 3, sparks: [], moths: [], spawn: 0, shake: 0, stop: 0, rng: 1 });
    S.player = { x: W / 2, y: H / 2 };
    for (let i = 0; i < 4; i++) addSpark();
    sfx.startAmbience();
  }
  const addSpark = () => S.sparks.push({ x: 40 + rand() * (W - 80), y: 90 + rand() * (H - 140) });
  const addMoth = () => { const a = rand() * Math.PI * 2, r = Math.max(W, H) * 0.6; S.moths.push({ x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r, kind: S.t > tune.firstTroubleAt && rand() < 0.4 ? 'dart' : 'drift' }); };

  // ---- input: keyboard, pointer, and the same path for scripted presses ----
  const held = new Set();
  let pointer = null;
  function press(k) {
    if (k === 'm' || k === 'M') { sfx.toggleMute(); return; }
    if (S.scene === 'title' || S.scene === 'over' || S.scene === 'clear') { if (k === 'Enter' || k === ' ' || k === 'tap') { sfx.play('tap'); reset(); } return; }
    if (S.scene === 'play' && (k === 'Escape' || k === 'p')) { S.scene = 'paused'; return; }
    if (S.scene === 'paused' && (k === 'Escape' || k === 'p' || k === 'Enter' || k === 'tap')) { S.scene = 'play'; }
  }
  addEventListener('keydown', (e) => { if (e.repeat) return; held.add(e.key); press(e.key); if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); });
  addEventListener('keyup', (e) => held.delete(e.key));
  cv.addEventListener('pointerdown', (e) => {
    const p = { x: e.offsetX, y: e.offsetY };
    if (p.x > W - 56 && p.y < 56) { sfx.toggleMute(); return; } // mute button, 44px+ target
    pointer = p; press('tap');
  });
  cv.addEventListener('pointermove', (e) => { if (pointer) pointer = { x: e.offsetX, y: e.offsetY }; });
  addEventListener('pointerup', () => { pointer = null; });

  // ---- rules: one fixed step ----
  function update(dt) {
    if (S.scene !== 'play') return;
    if (S.stop > 0) { S.stop -= dt * 1000; return; } // hit-stop
    S.t += dt;
    const p = S.player;
    let dx = (held.has('ArrowRight') || held.has('d')) - (held.has('ArrowLeft') || held.has('a'));
    let dy = (held.has('ArrowDown') || held.has('s')) - (held.has('ArrowUp') || held.has('w'));
    if (pointer) { dx = pointer.x - p.x; dy = pointer.y - p.y; if (Math.hypot(dx, dy) < 6) dx = dy = 0; }
    const len = Math.hypot(dx, dy) || 1;
    p.x = Math.max(16, Math.min(W - 16, p.x + (dx / len) * tune.playerSpeed * dt * (dx || dy ? 1 : 0)));
    p.y = Math.max(70, Math.min(H - 16, p.y + (dy / len) * tune.playerSpeed * dt * (dx || dy ? 1 : 0)));
    S.spawn -= dt;
    if (S.spawn <= 0) { addMoth(); S.spawn = tune.spawnEvery * (S.t < tune.firstTroubleAt ? 2 : 1); }
    for (const m of S.moths) {
      const a = Math.atan2(p.y - m.y, p.x - m.x), v = tune.enemySpeed * (m.kind === 'dart' ? 1.7 : 1);
      m.x += Math.cos(a) * v * dt + (m.kind === 'drift' ? Math.sin(S.t * 3 + m.y) * 30 * dt : 0);
      m.y += Math.sin(a) * v * dt;
    }
    S.sparks = S.sparks.filter((s) => { if (Math.hypot(s.x - p.x, s.y - p.y) < 24) { S.score++; sfx.play(S.score % 5 ? 'pickup' : 'combo'); addSpark(); return false; } return true; });
    const before = S.moths.length;
    S.moths = S.moths.filter((m) => Math.hypot(m.x - p.x, m.y - p.y) > 20);
    if (S.moths.length < before) { S.hp--; sfx.play('hurt'); S.stop = tune.hitStopMs; S.shake = reduced ? 0 : tune.shake; navigator.vibrate?.(40); }
    S.shake *= 0.85;
    if (S.hp <= 0) end('over');
    else if (S.score >= tune.winAt) end('clear');
  }
  function end(scene) {
    S.scene = scene; sfx.stopAmbience(); sfx.play(scene === 'clear' ? 'clear' : 'fail');
    save.best = Math.max(save.best, S.score); if (scene === 'clear') save.cleared++; persist();
  }

  // ---- drawing: every figure drawn, each kind with its own outline ----
  const C = { ground: '#14202b', groundEdge: '#1d3140', player: '#ffd27a', glow: 'rgba(255,200,110,0.18)', spark: '#fff1b8', drift: '#9fb4c8', dart: '#e0607a', text: '#f3ead8', dim: '#8aa0b2' };
  function drawLantern(x, y, s = 1) {
    g2.save(); g2.translate(x, y); g2.scale(s, s);
    g2.fillStyle = C.glow; g2.beginPath(); g2.arc(0, 0, 46, 0, 7); g2.fill();
    g2.fillStyle = '#5a4630'; g2.fillRect(-9, -18, 18, 4); g2.fillRect(-7, 12, 14, 4);
    g2.fillStyle = C.player; g2.beginPath(); g2.moveTo(-10, -14); g2.lineTo(10, -14); g2.lineTo(12, 12); g2.lineTo(-12, 12); g2.closePath(); g2.fill();
    g2.strokeStyle = '#5a4630'; g2.lineWidth = 2; g2.beginPath(); g2.arc(0, -22, 6, Math.PI, 0); g2.stroke();
    g2.restore();
  }
  function drawSpark(x, y, t) { g2.save(); g2.translate(x, y); g2.rotate(t * 2); g2.fillStyle = C.spark; g2.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 10, a = (i * Math.PI) / 4; g2.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g2.fill(); g2.restore(); }
  function drawMoth(x, y, kind, t) {
    g2.save(); g2.translate(x, y); g2.scale(1.6, 1.6); g2.fillStyle = kind === 'dart' ? C.dart : C.drift;
    const flap = Math.sin(t * 18) * 0.35 + 0.65;
    if (kind === 'dart') { g2.beginPath(); g2.moveTo(0, -12); g2.lineTo(14 * flap, 8); g2.lineTo(0, 3); g2.lineTo(-14 * flap, 8); g2.closePath(); g2.fill(); }
    else { g2.beginPath(); g2.ellipse(-8 * flap, 0, 9 * flap, 7, -0.4, 0, 7); g2.ellipse(8 * flap, 0, 9 * flap, 7, 0.4, 0, 7); g2.fill(); g2.fillRect(-2, -8, 4, 16); }
    g2.restore();
  }
  function text(s, x, y, size, color = C.text, align = 'center') { g2.fillStyle = color; g2.font = `600 ${size}px system-ui, sans-serif`; g2.textAlign = align; g2.fillText(s, x, y); }
  function drawMute() { // a drawn speaker, crossed out when muted
    g2.save(); g2.translate(W - 29, 29); g2.fillStyle = C.dim; g2.strokeStyle = C.dim; g2.lineWidth = 2;
    g2.beginPath(); g2.moveTo(-10, -4); g2.lineTo(-4, -4); g2.lineTo(3, -10); g2.lineTo(3, 10); g2.lineTo(-4, 4); g2.lineTo(-10, 4); g2.closePath(); g2.fill();
    if (sfx.muted) { g2.beginPath(); g2.moveTo(7, -6); g2.lineTo(15, 6); g2.moveTo(15, -6); g2.lineTo(7, 6); g2.stroke(); }
    else { g2.beginPath(); g2.arc(4, 0, 8, -0.8, 0.8); g2.stroke(); }
    g2.restore();
  }

  function draw() {
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sx = S.shake ? (Math.random() - 0.5) * S.shake : 0, sy = S.shake ? (Math.random() - 0.5) * S.shake : 0;
    g2.fillStyle = C.ground; g2.fillRect(0, 0, W, H);
    g2.translate(sx, sy);
    g2.strokeStyle = C.groundEdge; g2.lineWidth = 1;
    for (let x = 0; x < W; x += 48) { g2.beginPath(); g2.moveTo(x, 60); g2.lineTo(x, H); g2.stroke(); }
    if (S.scene === 'figures') {
      [['keeper', (x, y) => drawLantern(x, y)], ['spark', (x, y) => drawSpark(x, y, 0)], ['drift moth', (x, y) => drawMoth(x, y, 'drift', 0)], ['dart moth', (x, y) => drawMoth(x, y, 'dart', 0)]]
        .forEach(([n, f], i, a) => { const x = (W / (a.length + 1)) * (i + 1); f(x, H / 2); text(n, x, H / 2 + 60, 14); });
      return;
    }
    for (const s of S.sparks) drawSpark(s.x, s.y, S.t);
    for (const m of S.moths) drawMoth(m.x, m.y, m.kind, S.t);
    if (S.scene !== 'title') drawLantern(S.player.x, S.player.y);
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    text(`sparks ${S.score}/${tune.winAt}`, 16, 36, 16, C.text, 'left');
    text(`lamp ${S.hp}`, 16, 56, 14, C.dim, 'left');
    drawMute();
    if (S.scene === 'title') { drawLantern(W / 2, H / 2 - 110, 1.6); text('Lantern Keeper', W / 2, H / 2 + 10, 30); text('Gather sparks. Moths put out the lamp.', W / 2, H / 2 + 42, 15, C.dim); text('Arrows / drag to move · Enter / tap to start · M mute', W / 2, H / 2 + 70, 14, C.dim); text(`best ${save.best}`, W / 2, H / 2 + 98, 14, C.dim); }
    if (S.scene === 'paused') text('Paused · Enter / tap to go on', W / 2, H / 2, 20);
    if (S.scene === 'over') { text('The lamp went out', W / 2, H / 2 - 10, 28, C.dart); text(`${S.score} sparks · best ${save.best} · Enter / tap to retry`, W / 2, H / 2 + 24, 15); }
    if (S.scene === 'clear') { text('Lamp full!', W / 2, H / 2 - 10, 30, C.player); text(`${S.t.toFixed(1)} s · Enter / tap for another night`, W / 2, H / 2 + 24, 15); }
  }

  // ---- size: fill the screen (100dvh), crisp on high-DPI ----
  function resize() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  addEventListener('resize', resize); resize();
  S.player = { x: W / 2, y: H / 2 };

  // ---- loop: logic on the fixed step, never on the wall clock ----
  let acc = 0, last = performance.now(), manual = false;
  function frame(now) {
    if (!manual) { acc += Math.min(0.25, (now - last) / 1000); while (acc >= STEP) { update(STEP); acc -= STEP; } }
    last = now; draw(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (params.get('scene') === 'figures') S.scene = 'figures';

  // ---- check hooks (scripts/check.mjs and any test drive the game through these) ----
  window.game = {
    get scene() { return S.scene; },
    state: S,
    press,
    hold(key, seconds) { held.add(key); this.step(Math.round(seconds / STEP)); held.delete(key); },
    step(n = 1) { manual = true; for (let i = 0; i < n; i++) update(STEP); draw(); },
    resume() { manual = false; last = performance.now(); },
    // A short text picture of the state, so an agent can reason without reading pixels.
    text: () => JSON.stringify({ coords: 'origin top-left, x right, y down, px', scene: S.scene, t: +S.t.toFixed(2), score: S.score, hp: S.hp, player: { x: Math.round(S.player.x), y: Math.round(S.player.y) }, moths: S.moths.slice(0, 8).map((m) => ({ x: Math.round(m.x), y: Math.round(m.y), kind: m.kind })), sparks: S.sparks.length }),
    sfx: window.sfx,
  };
  window.render_game_to_text = window.game.text;

  // ---- ?tune=1: a slider for every value in config.js ----
  if (params.get('tune') === '1') {
    const box = document.createElement('div'); box.id = 'tune';
    for (const [k, v] of Object.entries(TUNE)) {
      const row = document.createElement('label'); row.textContent = (v.label || k) + ' ';
      const out = document.createElement('output'); out.textContent = v.value;
      const r = Object.assign(document.createElement('input'), { type: 'range', min: v.min, max: v.max, step: v.step, value: v.value });
      r.addEventListener('input', () => { v.value = +r.value; out.textContent = r.value; });
      row.append(r, out); box.append(row);
    }
    const copy = Object.assign(document.createElement('button'), { textContent: 'copy values' });
    copy.addEventListener('click', () => navigator.clipboard?.writeText(JSON.stringify(Object.fromEntries(Object.entries(TUNE).map(([k, v]) => [k, v.value])), null, 2)));
    box.append(copy); document.body.append(box);
  }
})();
