/* ABOUT THIS FILE
   The light on Today's globe (dot-planet.js) follows the clock: from the left at dawn, high at day, low from the right at dusk, from the
   upper right at night (the same hours as the Greek sky). The dots are graphite; only the lit side takes a trace of the hour's color.
     IQTOD.get(ink)  { L: the light's direction, dark: is the page black, dot(lam, a): a dot's color, lam = how much light falls on it }
   window.__todForce overrides the hour.
*/
window.IQTOD = (() => {
  const phase = () => { if (window.__todForce) return window.__todForce; const h = new Date().getHours(); return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night"; };
  // light direction in view space (x right, y up, z toward the viewer), and the color in it (light page, dark page)
  const P = {
    dawn:  { L: [-.80, .22, .56], t: ["#A4532F", "#F0A983"] },
    day:   { L: [-.52, .64, .56], t: null },
    dusk:  { L: [.80, .22, .56],  t: ["#8A4A2E", "#F0BFA0"] },
    night: { L: [.52, .64, .56],  t: ["#2E4468", "#A9BEE0"] }
  };
  for (const k in P) { const l = P[k].L, m = Math.hypot(...l); P[k].L = l.map(v => v / m); }
  const dark = () => { const b = getComputedStyle(document.documentElement).backgroundColor.match(/\d+/g); return b ? (+b[0] + +b[1] + +b[2]) < 300 : false; };
  const rgb = h => { h = h.trim().replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  return { phase, get: ink => { const p = P[phase()], d = dark(), a = rgb(ink), b = p.t ? rgb(p.t[d ? 1 : 0]) : a, mix = lam => a.map((v, i) => Math.round(v + (b[i] - v) * .3 * lam)); return { L: p.L, dark: d, dot: (lam, alpha) => `rgba(${mix(lam)},${alpha})` }; } };
})();
