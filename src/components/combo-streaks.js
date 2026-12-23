/* ABOUT THIS FILE
   Points for a right answer: "+4" rises from the display into the score, and the run meter in the display's top right corner
   (x2, x3, x4 in big figures over five segments; five right in a row fill it and move it up). Looks: themes/lab/screens/success.css.
*/
/* ---------- combo streaks ---------- */
function floatPts(from, text) {
  const stage = from && from.closest("#stage"), box = stage && $(".plate,.rtgt,.mx", stage), score = stage && $(".status b", stage);
  if (!box || !score || !FX.ok()) return;
  const r = box.getBoundingClientRect(), q = score.getBoundingClientRect(), f = document.createElement("span");
  f.className = "floatpts"; f.textContent = text; f.setAttribute("aria-hidden", "true");
  f.style.left = q.left + "px"; f.style.top = (r.top + 8) + "px"; document.body.appendChild(f);
  const off = () => f.remove(), up = q.top - r.top - 8;
  f.animate([{ transform: "translateY(10px)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.2 }, { transform: `translateY(${up * 0.4}px)`, opacity: 1, offset: 0.7 }, { transform: `translateY(${up}px)`, opacity: 0 }], { duration: 290, easing: "ease-in" }).finished.then(off, off);
}
function makeCombo(after) {
  const box = $(".plate,.rot", after.parentNode), el = document.createElement("div"); el.className = "combo"; box.appendChild(el);
  el.innerHTML = `<b></b><span aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
  const [eb, es] = el.children; let n = 0, best = 0;
  const mult = () => n >= 15 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : 1;
  const draw = up => {
    const m = mult(), on = m === 4 ? 5 : n % 5; el.className = "combo m" + m + (n ? " on" : "");
    eb.textContent = "×" + m; [...es.children].forEach((i, k) => i.className = k < on ? "on" : "");
    if (up) FX.pop(eb, 1.3, 240);
  };
  draw();
  return {
    hit(anchor, w = 1) { const m0 = mult(); n++; best = Math.max(best, n); const m = m0 * w, up = mult() > m0; if (up) Sound.play("level"); floatPts(anchor, "+" + m); FX.lit($(".rtgt", box) || box); draw(up); return m; },
    miss() { n = 0; draw(false); },
    get best() { return best; }, get n() { return n; }
  };
}
