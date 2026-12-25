/* ABOUT THIS FILE
   Ink: how an answered word leaves the display. inkAway(box, right, flash) copies the word that is up now and lays the copy behind the next one.
   Right: its letters let go one after the other and fall into the pool, which jumps in their color. Wrong: nothing falls, the word is wiped off to the right
   along the floor and takes its pool with it. What stays for a moment is one smear (inkSmear) in the ink's own color, with no word in it: a color word would teach against the game.
   All of it, pool and smear too, is gone when the next word stands there whole (170 ms): two colors on the display at once would be two answers.
   Which color was right is said by the keys (ink.js), for flash ms, before the next word can be read. Only moves and fades; with reduced motion the old word just stands that long. Returns how long the next pool should wait.
   Used by ink.js, which lists it. Looks: themes/lab/screens/ink-word.css.
*/
// what a hand leaves when it wipes the word: one stroke on the line y = 0, thick and round where it starts, then it runs dry in two fingers and a last drop. In units of a word 300 wide
const inkSmear = "M6 1C5-10 14-17 30-17C62-19 82-15.500 156-17C180-17 206-13 234-9C244-7 242-3.500 228-3.200C216-3 204-3 204 0C204 3 218 2 217 6C215 10 176 14 156 15.500C82 18 62 14 28 15.500C13 15 7 10 6 1ZM247-6C247-9 259-9 259-5.500S247-3 247-6Z";
function inkAway(box, right, flash) {
  const iw = $(".inkword", box), word = $(".iword", iw), pool = $(".ipool", iw), old = $(".igone", box);
  if (old) old.remove();
  if (!word || (right && !FX.ok())) return 0;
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
  // the smear lies where the pool was
  const wiped = () => {
    return `<g transform="translate(0 ${(floor - 8).toFixed(1)})"><g class="ismear"><path class="idark" d="${inkSmear}" transform="translate(0 3.500)"/><path d="${inkSmear}"/><path class="ishine" d="M14 -8Q17 -13 32 -13.500"/></g></g><path class="iwipe" d="${letters.map(l => l.d).join("")}"/>`;
  };
  w.innerHTML = `<svg viewBox="0 0 300 ${h}" style="${at}">${right ? falls() : wiped()}</svg>`;
  if (!right && !FX.ok()) { w.className += " still"; w.innerHTML = ""; word.style = at; w.append(word); }
  w.append(pool); iw.before(w);
  const go = (el, kf, duration, delay, easing) => FX.a(el, kf, { duration, delay, easing, fill: "both" });
  const last = e => { const off = () => w.remove(); if (e) e.finished.then(off, off); else off(); };
  const pose = (y, o) => ({ transform: greek ? `translateX(-50%) translateY(${(y - 1) * 7}px)` : `translateX(-50%) scale(${1 + (y - 1) * .2},${y})`, opacity: o });
  if (right) {
    $$(".ilet", w).forEach((el, k) => {
      const dx = px - letters[k].x, to = (f, y, s) => `translate(${dx * f}px,${y}px) scale(${s})`;
      go(el, [{ transform: to(.16, low, ".8,.62"), opacity: .9 }, { transform: to(.4, drop * .8, ".6,.62"), opacity: 1, offset: .35 }, { transform: to(.66, drop, ".5,.3"), opacity: 1, offset: .85 }, { transform: to(.7, drop + 4, ".5,.05"), opacity: 0 }], 90, k * 4, "linear");
    });
    $$(".ispl", w).forEach((el, k) => {
      const [x, y] = drops[k];
      go(el, [{ transform: "scale(.4)", opacity: 0 }, { transform: `translate(${x * .6}px,${y}px)`, opacity: 1, offset: .5 }, { transform: `translate(${x}px,0) scale(.6)`, opacity: 0 }], 110, 50, "ease-out");
    });
    last(go(pool, [pose(1, 1), { ...pose(2.3, 1), offset: .4 }, { ...pose(.8, 1), offset: .72 }, pose(1, 0)], 110, 50, "ease-out"));
    return 230;
  }
  const HOLD = 150, t = ms => ms / HOLD;
  if (!FX.ok()) { setTimeout(() => w.remove(), flash); return 0; }
  // the word stands for a blink, is pressed down to the floor and pushed off to the right, over its own pool; the smear grows behind it, then dries from both sides
  go($(".iwipe", w), [{ transform: "none" }, { transform: "none", offset: .2 }, { transform: `translate(6px,${low}px) skewX(-8deg) scale(1,.6)`, offset: .36 }, { transform: `translate(60px,${drop * .7}px) skewX(-24deg) scale(1,.4)`, offset: .6 }, { transform: `translate(340px,${drop * .72}px) skewX(-40deg) scale(1.1,.14)` }], 112, 0, "linear");
  go(pool, [pose(1, 1), pose(.3, 0)], 60, 40, "linear");
  last(go($(".ismear", w), [{ transform: "scale(.15,.7)", opacity: 0 }, { transform: "scale(.15,.7)", opacity: 0, offset: t(32) }, { transform: "scale(.2,.7)", opacity: 1, offset: t(38) }, { transform: "none", opacity: 1, offset: t(78) }, { transform: "none", opacity: 1, offset: t(112) }, { transform: "scale(1,.3)", opacity: 0 }], HOLD, 0, "linear"));
  return 240;
}
