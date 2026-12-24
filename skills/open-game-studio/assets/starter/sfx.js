// Web Audio cues, made in code. Each cue is a function (ctx, out, t) that schedules its nodes at time t
// into `out`. The same function plays live and renders offline, so scripts/check.mjs can audit every cue
// (clipping, loudness, length, clicks, phone-speaker energy, two cues that sound alike) without anyone listening.
// Replace these with the game's own cues: at least 6 distinct ones for the moves that matter, plus ambience.
(function () {
  const env = (ctx, out, t, attack, hold, release, peak) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack); // a ramp, never a jump: no click at the start
    g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    g.connect(out);
    return g;
  };
  const tone = (ctx, out, t, type, f0, f1, dur, peak) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(env(ctx, out, t, 0.006, dur * 0.3, dur * 0.7, peak));
    o.start(t);
    o.stop(t + dur + 0.05);
  };
  const noise = (ctx, out, t, dur, filterHz, peak) => {
    const n = Math.ceil(ctx.sampleRate * (dur + 0.05));
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let s = 7;
    for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } // seeded: same every run
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterHz;
    f.Q.value = 1.2;
    src.connect(f).connect(env(ctx, out, t, 0.004, dur * 0.2, dur * 0.8, peak));
    src.start(t);
    src.stop(t + dur + 0.05);
  };

  // name: { max: seconds it may ring, ambience?: true, play(ctx, out, t) }
  const CUES = {
    tap: { max: 0.15, play: (c, o, t) => tone(c, o, t, 'triangle', 900, 700, 0.07, 0.35) },
    pickup: { max: 0.35, play: (c, o, t) => { tone(c, o, t, 'sine', 660, 990, 0.12, 0.3); tone(c, o, t + 0.08, 'sine', 990, 1320, 0.14, 0.25); } },
    hurt: { max: 0.45, play: (c, o, t) => { noise(c, o, t, 0.25, 500, 0.6); tone(c, o, t, 'sawtooth', 220, 90, 0.25, 0.18); } },
    combo: { max: 0.6, play: (c, o, t) => [523, 659, 784, 1047].forEach((f, i) => tone(c, o, t + i * 0.06, 'square', f, f, 0.1, 0.12)) },
    fail: { max: 1.2, play: (c, o, t) => [392, 330, 262].forEach((f, i) => tone(c, o, t + i * 0.18, 'triangle', f, f * 0.97, 0.3, 0.3)) },
    clear: { max: 1.4, play: (c, o, t) => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(c, o, t + i * 0.09, 'sine', f, f, 0.35, 0.22)) },
    ambience: {
      max: 4, ambience: true,
      play: (c, o, t, len = 4) => {
        const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 1); g.connect(o);
        [220, 277, 330].forEach((f) => { const x = c.createOscillator(); x.type = 'sine'; x.frequency.value = f; x.connect(g); x.start(t); x.stop(t + len); });
        return g;
      },
    },
  };

  const KEY = 'game:muted';
  let ctx = null, master = null, amb = null;
  let muted = localStorage.getItem(KEY) === '1';
  const ensure = () => {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.value = muted ? 0 : 1;
  };

  window.sfx = {
    play(name) { if (muted || !CUES[name]) return; ensure(); CUES[name].play(ctx, master, ctx.currentTime + 0.01); },
    startAmbience() { if (muted || amb) return; ensure(); amb = CUES.ambience.play(ctx, master, ctx.currentTime, 3600); },
    stopAmbience() { if (amb) { amb.gain.setTargetAtTime(0, ctx.currentTime, 0.2); amb = null; } },
    get muted() { return muted; },
    toggleMute() { muted = !muted; localStorage.setItem(KEY, muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 1; if (muted) this.stopAmbience(); return muted; },
    // For scripts/check.mjs: the cue list and an offline render of one cue.
    cues: Object.fromEntries(Object.entries(CUES).map(([k, v]) => [k, { max: v.max, ambience: !!v.ambience }])),
    render(name, offlineCtx) { CUES[name].play(offlineCtx, offlineCtx.destination, 0); },
  };
})();
