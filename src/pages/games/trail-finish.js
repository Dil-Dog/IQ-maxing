/* ABOUT THIS FILE
   Trail solved: the rope pulls tight, from the last number back to the 1. A tight rope is thinner, its strands are stretched and it lies closer to the board; every number
   gives a little as the pull goes through it. First a brass pin is driven through the end of the rope: the last number (.trpin). The slack the pull takes in goes back on the
   spool, WOUND turns of it, while the reel spins and settles, so it never stands bare. trailPull(tb, svg, stage, ln, path, num, spool) does it, in about 0.7 seconds, before the
   results come. With reduced motion everything simply stands at its end. Listed by trail.js. Looks: themes/lab/screens/trail-look.css (.trtight).
*/
// the part of a line from s0 to s1; at() still reads the whole line, so the strands run on over the place where it is cut
function trailPart(ln, s0, s1) {
  const p = s => ln.at(s).slice(0, 2).map(v => v.toFixed(1)).join(" "); let d = "M" + p(s0);
  for (let s = s0 + 9; s < s1; s += 9) d += "L" + p(s);
  return { L: ln.L, at: ln.at, from: s0 && s0 - 46, to: s1, d: d + "L" + p(s1) };
}
const WOUND = 5; // five turns are one full turn of the wheel (trail-spool.js)
function trailPull(tb, svg, stage, ln, path, num, spool) {
  const pin = $(`.cell[data-i="${path[path.length - 1]}"] .num`, tb); pin.classList.add("trpin");
  const PITCH = 23, tight = s0 => `<g class="trtight">${trailRope(trailPart(ln, s0, ln.L), PITCH, 52, 17)}</g>`;
  if (!FX.ok()) { svg.innerHTML = tight(0); spool(WOUND); return; }
  const T0 = 150, T = 460, t0 = performance.now(), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const frame = () => {
    if (!svg.isConnected) return; const t = Math.max(0, Math.min(1, (performance.now() - t0 - T0) / T)), s = Math.floor(ln.L * (1 - ease(t)) / PITCH) * PITCH;
    svg.innerHTML = (s < ln.L - 1 ? tight(s) : "") + (s > 1 ? `<g class="trslack">${trailRope(trailPart(ln, 0, s))}</g>` : ""); if (t < 1) requestAnimationFrame(frame);
  };
  frame();
  FX.solo(pin, [{ transform: "translateY(-26px) scale(1.5)", opacity: .5 }, { transform: "translateY(-20px) scale(1.42)", opacity: 1, offset: .3, easing: "cubic-bezier(.6,0,1,.6)" }, { transform: "scale(.9)", opacity: 1, offset: .62 }, { transform: "none", opacity: 1 }], { duration: 230, easing: "ease-out" });
  path.forEach((c, k) => { // the time the pull reaches this number: ease() turned round
    if (!num[c] || k === path.length - 1) return; const e = 1 - k / (path.length - 1), at = e < .5 ? Math.sqrt(e / 2) : 1 - Math.sqrt((1 - e) / 2), [, , u, v] = ln.at(k / (path.length - 1) * ln.L);
    FX.a($(`.cell[data-i="${c}"] .num`, tb), [{ transform: "none" }, { transform: `translate(${u * 6}px,${v * 6}px) scale(.95)`, offset: .4 }, { transform: "none" }], { duration: 220, delay: T0 + at * T - 40, easing: "ease-out" });
  });
  // the reel takes in the slack: two quick turns that run out, a little too far and back
  const w = $(".tspturn", stage), a = w && parseFloat((w.style.transform.match(/-?[\d.]+/) || [0])[0]); if (!w) return;
  const back = k => { if (!svg.isConnected) return; spool(k); if (k < WOUND) setTimeout(back, 45 + k * 14, k + 1); }; spool(1); setTimeout(back, T0, 2);
  FX.a(w, [{ transform: `rotate(${a - 720}deg)` }, { transform: `rotate(${a + 384}deg)`, offset: .78, easing: "ease-in-out" }, { transform: `rotate(${a + 360}deg)` }], { duration: 720, delay: T0 - 60, easing: "cubic-bezier(.2,.5,.35,1)" });
}
