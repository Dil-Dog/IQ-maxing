/* ABOUT THIS FILE
   The ring round the score of an N-Back round: one equal part for each match caught (green), missed (a thin line) and for each false alarm (red). 4 green parts of 7 are the 57% under the level. It takes the place of
   the dial's own red arc, so the ring says one thing from the first moment on. A part of nback-block.js; drawn by results-page.js. Looks: themes/lab/screens/nback-block.css.
     nbRing(parts)          the ring as HTML; parts = ["ok", "gap", "no", ...]
     nbRingIn(dial, when)   its parts come in one after another, once the block stands in the dial (after so many ms)
*/
function nbRing(parts) {
  const n = parts.length, R = S().skin === "greek" ? 39 : 52.5, gap = n > 1 ? 2.2 : 0, len = 2 * Math.PI * R / n;
  return `<svg class="nbring" viewBox="0 0 120 120" aria-hidden="true">${parts.map((c, k) => `<circle class="${c}" cx="60" cy="60" r="${R}" stroke-dasharray="${(len - gap).toFixed(2)} 400" transform="rotate(${(k * 360 / n - 90 + gap / 2 / R * 57.3).toFixed(2)} 60 60)"/>`).join("")}</svg>`;
}
function nbRingIn(dial, when) {
  const c = $$(".nbring circle", dial), each = Math.min(60, 420 / c.length);
  c.forEach((e, k) => FX.a(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: Math.max(0, when - 120) + k * each, fill: "both" }));
}
