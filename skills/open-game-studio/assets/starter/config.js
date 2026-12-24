// Every tuning value lives here, from the first line of code: value, min, max, step.
// Game code reads tune.<name> each time it needs one, so the ?tune=1 panel and the check see changes live.
// Rename, add and remove entries for your game; keep the shape.
window.TUNE = {
  playerSpeed: { value: 220, min: 60, max: 600, step: 10, label: 'player speed (px/s)' },
  enemySpeed: { value: 90, min: 20, max: 400, step: 5, label: 'enemy speed (px/s)' },
  spawnEvery: { value: 1.4, min: 0.2, max: 5, step: 0.1, label: 'spawn every (s)' },
  firstTroubleAt: { value: 20, min: 0, max: 120, step: 5, label: 'first real trouble (s)' },
  winAt: { value: 25, min: 5, max: 200, step: 1, label: 'pickups to win' },
  hitStopMs: { value: 70, min: 0, max: 200, step: 5, label: 'hit-stop (ms)' },
  shake: { value: 6, min: 0, max: 20, step: 1, label: 'shake (px)' },
};

window.tune = new Proxy({}, {
  get: (_, k) => (window.TUNE[k] ? window.TUNE[k].value : undefined),
});
