/* ABOUT THIS FILE
   Points for a right answer: "+4" pops up on the key you pressed and flies into the score, and the run counter in the message strip's
   right corner: a drum that rolls from ×1 to ×4 over five notches; five right in a row fill them and roll it on. Looks: themes/lab/screens/success.css.
*/
/* ---------- combo streaks ---------- */
function floatPts(from, text) {
  const stage = from && from.closest("#stage"), score = stage && $(".status b", stage);
  if (!score || !FX.ok()) return;
  // on the key's top edge; a low key keeps its middle free, and so do the letters of a word. In Quick Math's window: at its right end, clear of the next sum
  const b = from.getBoundingClientRect(), r = { left: from.matches(".aslot") ? b.right - b.width / 2 - 52 : b.height < 110 ? b.left - b.width / 2 + 30 : b.left, width: b.width, top: from.matches(".aslot") ? b.top + b.height / 2 : b.top - (from.closest(".sign-frame") ? 22 : 0) }, q = score.getBoundingClientRect(), f = document.createElement("span");
  f.className = "floatpts"; f.textContent = text; f.setAttribute("aria-hidden", "true");
  f.style.left = (r.left + r.width / 2) + "px"; f.style.top = r.top + "px"; document.body.appendChild(f);
  const off = () => { f.remove(); if (stage.isConnected) FX.pop($(".status b", stage), 1.25, 200); }, x = q.left + 16 - r.left - r.width / 2, y = q.top + 12 - r.top, at = (x, y, s) => `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s})`;
  f.animate([{ transform: at(0, 12, 0.5), opacity: 0 }, { transform: at(0, 0, 1.12), opacity: 1, offset: 0.18 }, { transform: at(0, 0, 1), opacity: 1, offset: 0.45, easing: "cubic-bezier(.5,0,.8,.6)" }, { transform: at(x, y, 0.55), opacity: 0.9 }], { duration: 340 }).finished.then(off, off);
}
function makeCombo(after) {
  const box = $(".plate,.rot,.sign-wall", after.parentNode), el = document.createElement("div"); el.className = "combo"; box.appendChild(el);
  el.innerHTML = `<b></b><span aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
  const [eb, es] = el.children; let n = 0, best = 0;
  const mult = () => n >= 15 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : 1;
  const draw = up => {
    const m = mult(), on = m === 4 ? 5 : n % 5; el.className = "combo m" + m + (n ? " on" : "");
    // the drum rolls down to the next number, or back up to ×1
    if (eb._m !== m) { const old = eb.lastElementChild, u = document.createElement("u"), d = m > (eb._m || 0) ? -100 : 100; eb._m = m; u.textContent = "×" + m; eb.appendChild(u);
      if (old && FX.ok()) { FX.a(u, [{ transform: `translateY(${d}%)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.3,1.3,.5,1)" }); setTimeout(() => old.remove(), 230); } else if (old) old.remove(); }
    [...es.children].forEach((i, k) => i.className = k < on ? "on" : "");
  };
  draw();
  return {
    hit(anchor, w = 1) { const m0 = mult(); n++; best = Math.max(best, n); const m = m0 * w, up = mult() > m0; if (up) Sound.play("level"); floatPts(anchor, "+" + m); FX.lit($(".rtgt", box) || box); draw(up); return m; },
    miss() { n = 0; draw(false); },
    get best() { return best; }, get n() { return n; }
  };
}
