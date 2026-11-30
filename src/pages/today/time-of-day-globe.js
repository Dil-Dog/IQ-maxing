/* ABOUT THIS FILE
   Today's globe follows the time of day.
*/
/* time-of-day globe (demo): tint + light direction follow the device clock.
   dawn 5-8, day 8-17, dusk 17-20, night 20-5 (same hours as the Greek sky). window.__todForce overrides. */
window.IQTOD = (() => {
  const phase = () => { if (window.__todForce) return window.__todForce; const h = new Date().getHours(); return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night"; };
  // light direction in view space (x right, y up, z toward viewer), ambient, tint (light page / dark page)
  const P = {
    dawn:  { L: [-.78, .05, .62], amb: .5, t: ["#A4532F", "#F0A983"] },
    day:   { L: [-.15, .55, .82], amb: .78, t: null },
    dusk:  { L: [.80, -.05, .60],  amb: .5, t: ["#6E3D6A", "#C79BC4"] },
    night: { L: [.55, .55, -.62], amb: .4, t: ["#2E4468", "#8FA8D4"] }
  };
  for (const k in P) { const l = P[k].L, m = Math.hypot(...l); P[k].L = l.map(v => v / m); }
  const dark = () => { const b = getComputedStyle(document.documentElement).backgroundColor.match(/\d+/g); return b ? (+b[0] + +b[1] + +b[2]) < 300 : false; };
  return { phase, get: (ink) => { const p = P[phase()]; return { ...p, ink: p.t ? p.t[dark() ? 1 : 0] : ink }; } };
})();

