/* ABOUT THIS FILE
   The ring round the score of an N-Back round: one equal part for each match caught (green), missed (an empty red frame) and for each false alarm (full red): the marks of the row of lamps and of the lanterns. 4 green parts of 7 are the 57% under the level. It takes the place of
   the dial's own red arc, so the ring says one thing from the first moment on. A part of nback-block.js; drawn by results-page.js. Looks: themes/lab/screens/nback-block.css.
   And the way out of the dark room: header and page fade from dark to the page of the results while the block flies, never in one step.
     nbRing(parts)          the ring as HTML; parts = ["ok", "gap", "no", ...]; under them a white bed, seen on the red dial of a new best
     nbRingIn(dial, when)   its parts come in one after another, once the block stands in the dial (after so many ms)
     nbDusk(wrap)           called just before the results are drawn: lays the dark over them, under the header, and lets it go
*/
function nbRing(parts) {
  const n = parts.length, R = S().skin === "greek" ? 39 : 52.5, gap = n > 1 ? 2.2 : 0, len = 2 * Math.PI * R / n;
  return `<svg class="nbring" viewBox="0 0 120 120" aria-hidden="true"><path class="bed" d="M60 ${60 - R}a${R} ${R} 0 1 1 -.01 0"/>${parts.map((c, k) => c === "gap" ? nbFrame(R, (k * 360 / n - 90) / 57.2958 + gap / 2 / R, (len - gap) / R) : `<circle class="${c}" cx="60" cy="60" r="${R}" stroke-dasharray="${(len - gap).toFixed(2)} 400" transform="rotate(${(k * 360 / n - 90 + gap / 2 / R * 57.3).toFixed(2)} 60 60)"/>`).join("")}</svg>`;
}
// an empty part: the frame of a piece of the ring that begins at angle a and is w wide (radians)
function nbFrame(R, a, w) {
  const h = S().skin === "greek" ? 1.75 : 2.6, i = .9 / R, at = (r, q) => `${(60 + r * Math.cos(q)).toFixed(2)} ${(60 + r * Math.sin(q)).toFixed(2)}`;
  return `<path class="gap" d="M${at(R + h, a + i)}A${R + h} ${R + h} 0 0 1 ${at(R + h, a + w - i)}L${at(R - h, a + w - i)}A${R - h} ${R - h} 0 0 0 ${at(R - h, a + i)}Z"/>`;
}
function nbRingIn(dial, when) {
  const c = $$(".nbring :is(circle,.gap)", dial), each = Math.min(60, 420 / c.length);
  c.forEach((e, k) => FX.a(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: Math.max(0, when - 120) + k * each, fill: "both" }));
}
function nbDusk(wrap) {
  if (!FX.ok() || innerWidth > 699) return; // a wide window is never dark
  const e = document.createElement("div"); e.className = "nbdusk"; e.style.background = getComputedStyle(document.body).background; wrap.classList.add("nbleave");
  const st = $(".stage", wrap), r = st.getBoundingClientRect(), c = getComputedStyle(st, "::before"), wall = document.createElement("i"), px = v => parseFloat(v) || 0; // Greek: the sky and hills of the stage go with it
  wall.style.cssText = `position:absolute;left:${r.left + px(c.left)}px;top:${r.top + px(c.top)}px;width:${c.width};height:${c.height}`; wall.style.background = c.background; e.append(wall); $(".gmain", wrap).append(e);
  FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: "ease-in-out", fill: "forwards" }).finished.then(() => { e.remove(); wrap.classList.remove("nbleave"); }, () => e.remove());
}
