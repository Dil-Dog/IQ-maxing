/* ABOUT THIS FILE
   Greek theme: lyre sounds.
*/
/* round 14 (Dylan 2026-11-29): lyre sounds in the Greek theme. Menus, right answers, wins and misses become soft lyre plucks;
   each game's own working sounds (moves, taps, flips) stay as they are. */
(() => {
  if (typeof SFX === "undefined") return;
  const H = document.documentElement, Q = [293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784];
  const lyre = (s, f, at, vol = 0.05) => {
    s.O(f, at, 1.2, { type: "triangle", vol, att: 0.003, lp: 2300 });
    s.O(f * 2.003, at, 0.55, { vol: vol * 0.32 });
    s.O(f * 3.01, at, 0.22, { vol: vol * 0.12 });
    s.N(at, 0.012, { f: 3200, q: 1.4, vol: vol * 0.35 });
  };
  const L = {
    open: s => [0, 2, 4].forEach((k, i) => lyre(s, Q[k], i * 0.045, 0.035)),
    close: s => [4, 2, 0].forEach((k, i) => lyre(s, Q[k], i * 0.045, 0.03)),
    ok: s => { lyre(s, Q[2], 0, 0.05); lyre(s, Q[4], 0.07, 0.045); },
    no: s => { lyre(s, Q[1] / 2, 0, 0.05); lyre(s, Q[0] / 2 * 0.944, 0.09, 0.04); },
    win: s => [0, 2, 3, 4, 5, 7].forEach((k, i) => lyre(s, Q[k], i * 0.08, 0.045)),
  };
  const pick = k => k === "ui.open" ? L.open : k === "ui.close" ? L.close
    : /\.(solve|done|win|mate)$/.test(k) ? L.win
    : /\.(ok|match|crown|unit)$/.test(k) ? L.ok
    : /\.(no|wrong|miss|clash)$/.test(k) ? L.no : null;
  const p0 = SFX.p.bind(SFX), last = {};
  SFX.p = function (kind, n = 0) {
    const f = H.dataset.skin === "greek" && pick(kind);
    if (!f) return p0(kind, n);
    if (!Sound.on()) return; const now = performance.now();
    if (last[kind] && now - last[kind] < 28) return; last[kind] = now;
    try { f(this); } catch (e) {}
    try { const v = this.buzz(kind); if (v && navigator.vibrate) navigator.vibrate(v); } catch (e) {}
  };
  Greek.lyre = k => { const f = L[k]; if (f && Sound.ctx()) f(SFX); };
})();

