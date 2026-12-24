/* ABOUT THIS FILE
   Ink: how an answered word leaves the display. inkAway(box, right) copies the word that is up now and lays the copy behind the next one, which comes at once.
   Right: its letters let go one after the other and fall into the pool, which jumps in their color. Wrong: nothing falls, the word is wiped off to the right
   and leaves a short smear low on the glass. It starts well under the next word and is gone in 300 ms, so two words never lie over each other. Only moves and fades. Returns how long the next pool should wait (0 with reduced motion).
   Used by ink.js, which lists it. Looks: themes/lab/screens/ink-word.css.
*/
// the strokes a rag leaves: long tapered streaks, x from 0 to 300, drawn round y = 0
const INK_SMEAR = "M4-9C60-13 170-12 262-8 200-5 70-3 6-5ZM0 0C80-5 210-4 296 1 220 6 90 6 2 4ZM18 9C90 7 160 8 226 11 160 14 80 14 20 12Z";
function inkAway(box, right) {
  const iw = $(".inkword", box), word = $(".iword", iw), pool = $(".ipool", iw), old = $(".igone", box);
  if (old) old.remove();
  if (!word || !FX.ok()) return 0;
  const greek = document.documentElement.dataset.skin === "greek", W = INK_WORDS[greek ? "greek" : "lab"][$(".isr", iw).textContent], h = W.h;
  const b = box.getBoundingClientRect(), a = word.getBoundingClientRect(), p = pool.getBoundingClientRect(), u = 300 / a.width;
  if (!a.width) return 0;
  // where the pool lies, in the word's own units
  const px = (p.left + p.width / 2 - a.left) * u, floor = (p.bottom - p.height * (greek ? .75 : .5) - a.top) * u, drop = floor - h, low = Math.min(drop * .55, 86);
  const drips = W.d.map(d => inkDrip(d, h)), parts = W.w.split("Z").filter(Boolean).map(s => s + "Z");
  // every letter with the drips that hang from it
  const letters = inkSpans(W.w).map(([l, r]) => {
    const own = parts.filter(s => { const [k] = inkSpans(s); return k[0] >= l - 1 && k[1] <= r + 1; }), hang = drips.filter((_, i) => W.d[i][2] >= l - 1 && W.d[i][2] <= r + 1);
    return { x: (l + r) / 2, d: own.join("") + hang.join("") };
  });
  const drops = [[-46, -34, 4.5], [-22, -58, 6], [6, -44, 4], [30, -64, 5], [54, -30, 4]];
  const w = document.createElement("div");
  w.className = "igone"; w.setAttribute("aria-hidden", "true"); w.style.color = getComputedStyle(iw).color;
  const at = `left:${a.left - b.left - box.clientLeft}px;top:${a.top - b.top - box.clientTop}px;width:${a.width}px;height:${a.height}px`;
  const falls = () => letters.map(l => `<path class="ilet" d="${l.d}"/>`).join("") + drops.map(d => `<circle class="ispl" cx="${px}" cy="${floor}" r="${d[2]}"/>`).join("");
  const wiped = () => `<g transform="translate(0 ${(h + drop * .55).toFixed(1)})"><path class="ismear" d="${INK_SMEAR}"/></g><path class="iwipe" d="${letters.map(l => l.d).join("")}"/>`;
  w.innerHTML = `<svg viewBox="0 0 300 ${h}" style="${at}">${right ? falls() : wiped()}</svg>`;
  w.append(pool); iw.before(w);
  const go = (el, kf, duration, delay, easing) => FX.a(el, kf, { duration, delay, easing, fill: "both" });
  const last = e => { const off = () => w.remove(); if (e) e.finished.then(off, off); else off(); };
  const pose = (y, o) => ({ transform: greek ? `translateX(-50%) translateY(${(y - 1) * 7}px)` : `translateX(-50%) scale(${1 + (y - 1) * .2},${y})`, opacity: o });
  if (right) {
    $$(".ilet", w).forEach((el, k) => {
      const dx = px - letters[k].x, to = (f, y, s) => `translate(${dx * f}px,${y}px) scale(${s})`;
      go(el, [{ transform: to(.16, low, ".8,.62"), opacity: .9 }, { transform: to(.4, drop * .8, ".6,.62"), opacity: 1, offset: .35 }, { transform: to(.66, drop, ".5,.3"), opacity: 1, offset: .85 }, { transform: to(.7, drop + 4, ".5,.05"), opacity: 0 }], 130, k * 5, "linear");
    });
    $$(".ispl", w).forEach((el, k) => {
      const [x, y] = drops[k];
      go(el, [{ transform: "scale(.4)", opacity: 0 }, { transform: `translate(${x * .6}px,${y}px)`, opacity: 1, offset: .5 }, { transform: `translate(${x}px,0) scale(.6)`, opacity: 0 }], 210, 70, "ease-out");
    });
    last(go(pool, [pose(1, 1), { ...pose(2.3, 1), offset: .4 }, { ...pose(.8, 1), offset: .72 }, pose(1, 0)], 210, 65, "ease-out"));
    return 230;
  }
  go($(".iwipe", w), [{ transform: `translate(8px,${low}px) skewX(-10deg) scale(1,.55)`, opacity: .9 }, { transform: `translate(70px,${drop * .52}px) skewX(-28deg) scale(1,.4)`, opacity: .85, offset: .35 }, { transform: `translate(330px,${drop * .55}px) skewX(-40deg) scale(1.1,.2)`, opacity: 0 }], 140, 0, "linear");
  go(pool, [pose(1, 1), pose(.3, 0)], 130, 0, "ease-in");
  last(go($(".ismear", w), [{ transform: "scaleX(0)", opacity: .85 }, { transform: "scaleX(1)", opacity: .85, offset: .45 }, { transform: "scaleX(1)", opacity: .8, offset: .7 }, { transform: "scaleX(1)", opacity: 0 }], 270, 20, "ease-out"));
  return 160;
}
