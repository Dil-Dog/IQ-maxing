/* ABOUT THIS FILE
   The end of an N-Back round: the lamps that count (matches caught and missed, false alarms) fly out of their row and close to one ring round the result dial, each an equal part of it. 4 green parts of 7 are the 57% the
   dial then draws in their place. A part of nback-block.js, called when the block goes into the dial. Looks: themes/lab/screens/nback-block.css.
     NbRing(dial, parts, when)   parts = [{ r: where the lamp was, c: "ok", "gap" or "no" }]; when = ms until the block stands in the dial
*/
function NbRing(dial, parts, when) {
  const n = parts.length, STAY = 800; if (!n || !FX.ok()) return;
  const greek = S().skin === "greek", R = greek ? 39 : 52.5, gap = n > 1 ? 2.2 : 0, len = 2 * Math.PI * R / n, box = document.createElement("div"); box.className = "nbring"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<svg viewBox="0 0 120 120">${parts.map((p, k) => `<circle class="${p.c}" cx="60" cy="60" r="${R}" stroke-dasharray="${(len - gap).toFixed(2)} 400" transform="rotate(${(k * 360 / n - 90 + gap / 2 / R * 57.3).toFixed(2)} 60 60)"/>`).join("")}</svg>`;
  dial.append(box); const q = dial.getBoundingClientRect(), u = q.width / 120, each = Math.min(45, 320 / n);
  parts.forEach((p, k) => {
    const a = (k + .5) / n * 2 * Math.PI, x = q.left + (60 + R * Math.sin(a)) * u, y = q.top + (60 - R * Math.cos(a)) * u, i = document.createElement("i"), from = [p.r.left + p.r.width / 2, p.r.top + p.r.height / 2], w = Math.min(30, len * u * .5), t = when - 330 + k * each;
    i.className = p.c; i.style.cssText = `left:${x - q.left - w / 2}px;top:${y - q.top - 4}px;width:${w}px`; box.append(i);
    const end = `rotate(${a}rad)`;
    FX.a(i, [{ transform: `translate(${from[0] - x}px,${from[1] - y}px) scaleX(${p.r.width / w})`, opacity: 1 }, { transform: end, opacity: 1, offset: .92 }, { transform: end, opacity: 0 }], { duration: 330, delay: Math.max(0, t), easing: "cubic-bezier(.4,0,.2,1)", fill: "both" });
    FX.a(box.firstChild.children[k], [{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: Math.max(0, t) + 270, fill: "both" });
  });
  // the dial's own ring waits until the parts have been seen, and is drawn as they go
  const off = when + n * each + STAY; dial.getAnimations({ subtree: true }).forEach(a => { const e = a.effect.target; if (e && e.matches(".arc")) a.effect.updateTiming({ delay: off, fill: "backwards" }); });
  const out = FX.a(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: off, fill: "forwards" }), gone = () => box.remove(); out.finished.then(gone, gone);
}
