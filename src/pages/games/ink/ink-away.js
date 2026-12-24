/* ABOUT THIS FILE
   Ink: how an answered word leaves the display. inkAway(box, right) copies the word that is up now and lays the copy behind the next one, which comes at once.
   Right: its letters let go one after the other and fall into the pool, which jumps in their color. Wrong: nothing falls, the word is wiped off to the right
   along the floor and takes its pool with it: one smear (inkSmear), as thick as the ink was, that thins out and is gone in 190 ms, before the next word's ink comes down there. Only moves and fades. Returns how long the next pool should wait (0 with reduced motion).
   Used by ink.js, which lists it. Looks: themes/lab/screens/ink-word.css.
*/
// what a hand leaves when it wipes the word: one stroke on the line y = 0, thick and round where it starts, with a swell for every letter; it runs dry in two
// fingers and a last drop. x = the middle of every letter, from left to right, of a word 300 wide
function inkSmear(x) {
  const n = x.length, from = Math.max(4, x[0] - 34), to = 262, at = k => from + 34 + (to - from - 34) * k / n, f = v => v.toFixed(1);
  let d = `M${f(from)} 0C${f(from - 1)}-8 ${f(from + 9)}-14 ${f(at(0))}-14`;
  for (let k = 1; k <= n; k++) { const a = at(k - 1), b = at(k), t = 14 - 8 * k / n; d += `C${f(a + (b - a) * .4)} ${f(-t - 4)} ${f(a + (b - a) * .55)} ${f(-t + 4)} ${f(b)} ${f(-t)}`; }
  return d + `C${to + 14}-6 ${to + 22}-5 ${to + 23}-3.500C${to + 23}-1 ${to + 6}-1.500 ${to - 14} 0C${to - 22} .8 ${to - 20} 2.500 ${to - 12} 2.800C${to - 2} 3.200 ${to + 2} 4 ${to + 1} 5.500C${to - 2} 8 ${f(at(1))} 12 ${f(at(0))} 11C${f(from + 9)} 10 ${f(from + 1)} 7 ${f(from)} 0ZM${to + 31}-3C${to + 31}-5 ${to + 42}-5 ${to + 42}-2.800S${to + 31}-1 ${to + 31}-3Z`;
}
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
  const wiped = () => `<g transform="translate(0 ${(floor - 4).toFixed(1)})"><g class="ismear">${(d => `<path class="idark" d="${d}"/><path d="${d}" transform="translate(0 -3)"/>`)(inkSmear(letters.map(l => l.x)))}<path class="ishine" d="M${(letters[0].x - 26).toFixed(1)} -9Q${(letters[0].x - 16).toFixed(1)} -13 ${(letters[0].x + 12).toFixed(1)} -13"/></g></g><path class="iwipe" d="${letters.map(l => l.d).join("")}"/>`;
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
  // the word is pressed down to the floor and pushed off to the right; the smear grows behind it, then dries from both sides
  go($(".iwipe", w), [{ transform: `translate(6px,${low}px) skewX(-8deg) scale(1,.6)`, opacity: .9 }, { transform: `translate(60px,${drop * .7}px) skewX(-24deg) scale(1,.4)`, opacity: 1, offset: .4 }, { transform: `translate(340px,${drop * .72}px) skewX(-40deg) scale(1.1,.14)`, opacity: 1 }], 120, 0, "linear");
  go(pool, [pose(1, 1), { ...pose(.5, 1), offset: .6 }, pose(.3, 0)], 90, 0, "linear");
  last(go($(".ismear", w), [{ transform: "scale(.3,.7)", opacity: 0 }, { transform: "scale(.55,1)", opacity: 1, offset: .2 }, { transform: "scale(1,1)", opacity: 1, offset: .5 }, { transform: "scale(1,.72)", opacity: .9, offset: .7 }, { transform: "scale(1,.2)", opacity: 0 }], drop < 110 ? 110 : 170, drop < 110 ? 0 : 20, "linear")); // sooner where the pool lies close under the word
  return 160;
}
