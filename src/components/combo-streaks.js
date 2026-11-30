/* ABOUT THIS FILE
   Floating points and combo streak meter.
*/
/* ---------- combo streaks ---------- */
function floatPts(anchor, text) {
  if (!anchor || reduced) return;
  const r = anchor.getBoundingClientRect(), f = document.createElement("span");
  f.className = "floatpts"; f.textContent = text; f.setAttribute("aria-hidden", "true");
  f.style.left = (r.left + r.width / 2) + "px"; f.style.top = (r.top + 4) + "px";
  document.body.appendChild(f); setTimeout(() => f.remove(), 900);
}
function makeCombo(after) {
  const el = document.createElement("div"); el.className = "combo"; after.insertAdjacentElement("afterend", el);
  let n = 0, best = 0;
  const mult = () => n >= 15 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : 1;
  el.innerHTML = `<b></b><span></span><i><u></u></i>`;
  const [eb, es, eu] = [el.querySelector("b"), el.querySelector("span"), el.querySelector("u")];
  const draw = pop => {
    const m = mult();
    el.className = "combo m" + m;
    eb.textContent = "×" + m; es.textContent = n ? n + " in a row" : "Build a streak";
    eu.style.transform = `scaleX(${m === 4 ? 1 : (n % 5) / 5})`;
    if (pop) { void el.offsetWidth; el.classList.add("pop"); }
  };
  draw();
  return {
    hit(anchor, w = 1) { const m0 = mult(); n++; best = Math.max(best, n); const m = m0 * w, up = mult() > m0; if (up) Sound.play("level"); floatPts(anchor, "+" + m); draw(up); return m; },
    miss() { if (n >= 5) floatPts(el, "Streak lost"); n = 0; draw(false); },
    get best() { return best; }, get n() { return n; }
  };
}

