/* ABOUT THIS FILE
   Ink: how an answered word leaves the display. inkAway(box, right, color) copies the word that is up now and lays the copy behind the next one, which comes at once.
   Right: its letters let go one after the other and fall into the pool, which jumps in their color. Wrong: nothing falls, the word is wiped off to the right
   along the floor and takes its pool with it. What stays, for less than half a second, is one smear (inkSmear) in the ink's own color with that color's name in it: "IT WAS BLUE".
   No key says it, because the next word is up by then. Only moves and fades; with reduced motion the smear just stands there. Returns how long the next pool should wait.
   Used by ink.js, which lists it. Looks: themes/lab/screens/ink-word.css.
*/
// what a hand leaves when it wipes the word: one stroke on the line y = 0, thick and round where it starts, even for as long as the words in it need (to = where
// they end), then it runs dry in two fingers and a last drop. In units of a word 300 wide
function inkSmear(from, to) {
  const f = v => v.toFixed(1), m = (from + to) / 2, e = Math.min(250, to + 58);
  return `M${f(from)} 1C${f(from - 1)}-10 ${f(from + 8)}-17 ${f(from + 24)}-17C${f(m - 20)}-19 ${f(m)}-15.500 ${f(to)}-17C${f(to + 24)}-17 ${f(e - 8)}-13 ${f(e + 20)}-9C${f(e + 30)}-7 ${f(e + 28)}-3.500 ${f(e + 14)}-3.200C${f(e + 2)}-3 ${f(e - 10)}-3 ${f(e - 10)} 0C${f(e - 10)} 3 ${f(e + 4)} 2 ${f(e + 3)} 6C${f(e + 1)} 10 ${f(to + 20)} 14 ${f(to)} 15.500C${f(m)} 18 ${f(m - 20)} 14 ${f(from + 22)} 15.500C${f(from + 7)} 15 ${f(from + 1)} 10 ${f(from)} 1ZM${f(e + 33)}-6C${f(e + 33)}-9 ${f(e + 45)}-9 ${f(e + 45)}-5.500S${f(e + 33)}-3 ${f(e + 33)}-6Z`;
}
function inkAway(box, right, color) {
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
  // the smear lies where the pool was; the color's name in it is as large as fits
  const wiped = () => {
    const d = inkSmear(6, 95 + color.length * 20);
    return `<g transform="translate(0 ${(floor - 8).toFixed(1)})"><g class="ismear"><path class="idark" d="${d}" transform="translate(0 3.500)"/><path d="${d}"/><path class="ishine" d="M14 -8Q17 -13 32 -13.500"/></g><text class="iname" y="8.500"><tspan class="iwas" x="22">IT WAS</tspan><tspan x="84">${color}</tspan></text></g><path class="iwipe" d="${letters.map(l => l.d).join("")}"/>`;
  };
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
  const HOLD = 480, t = ms => ms / HOLD;
  if (!FX.ok()) { $(".iwipe", w).style.display = pool.style.display = "none"; setTimeout(() => w.remove(), HOLD); return HOLD; }
  // the word is pressed down to the floor and pushed off to the right, over its own pool; the smear grows behind it, stands to be read, then dries from both sides
  go($(".iwipe", w), [{ transform: `translate(6px,${low}px) skewX(-8deg) scale(1,.6)`, opacity: .9 }, { transform: `translate(60px,${drop * .7}px) skewX(-24deg) scale(1,.4)`, opacity: 1, offset: .4 }, { transform: `translate(340px,${drop * .72}px) skewX(-40deg) scale(1.1,.14)`, opacity: 1 }], 120, 0, "linear");
  go(pool, [pose(1, 1), pose(.3, 0)], 60, 0, "linear");
  go($(".iname", w), [{ opacity: 0 }, { opacity: 0, offset: t(50) }, { opacity: 1, offset: t(95) }, { opacity: 1, offset: t(415) }, { opacity: 0, offset: t(455) }, { opacity: 0 }], HOLD, 0, "linear");
  last(go($(".ismear", w), [{ transform: "scale(.2,.7)", opacity: 1 }, { transform: "scale(.7,1)", opacity: 1, offset: t(50) }, { transform: "none", opacity: 1, offset: t(110) }, { transform: "none", opacity: 1, offset: t(415) }, { transform: "scale(1,.3)", opacity: 0 }], HOLD, 0, "linear"));
  return HOLD;
}
