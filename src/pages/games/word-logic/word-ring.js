/* ABOUT THIS FILE
   Word Logic, from the list to the result: the twelve plates of the round go round the score as a band, and their words can still be read there. One by one, in the order they were asked, each turns into a small white key with its word, which flies to its place (the first at the top and on clockwise)
   and lies there, a green edge outside: you found it. A word that was shown to you stands in an empty place of the band, pale. Two found words side by side are held by a small clasp, gold after a new best. Below the middle the words are turned, so none stands on its head. The dial of the results lies inside, a little smaller, its score as large as ever.
   Listed by word-logic.js; called by results-handover.js (ownWay) when the results are drawn under the old screen. Looks: themes/lab/screens/word-ring.css.
     wlRing(names)            the band as a picture, 300 units wide. names: see word-end.js
     wlRingPlace(dial, ring)  puts it round the dial; a band too small for words of 12 px keeps its plates alone (.bare): green where you found it, open where not
     wlRingEnd(old, dial, names)   old = the old screen with the list, lying over the results; dial = .scorewrap of the results
     wlRingStill(stage, names)     at once, for reduced motion
*/
const WR_OUT = 40, WR_FLY = 400; // ms between two plates, on their way
const wrPt = (r, deg) => `${(150 + r * Math.sin(deg * Math.PI / 180)).toFixed(2)} ${(150 - r * Math.cos(deg * Math.PI / 180)).toFixed(2)}`, wrArc = (r, a, b) => `${wrPt(r, a)}A${r} ${r} 0 0 ${b > a ? 1 : 0} ${wrPt(r, b)}`;
// a piece of the band with round corners (the stroke rounds them)
const wrPlate = (r0, r1, a, h) => `M${wrArc(r1, a - h, a + h)}L${wrArc(r0, a + h, a - h)}Z`;
function wlRing(names) {
  const box = document.createElement("div"); box.className = "wring"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<svg viewBox="0 0 300 300"><defs>${names.map((n, k) => { const a = k * 30, low = k > 3 && k < 9; return `<path id="wrt${k}" d="M${low ? wrArc(139.4, a + 24, a - 24) : wrArc(130.4, a - 24, a + 24)}"/>`; }).join("")}</defs><circle class="wrbed" cx="150" cy="150" r="135"/><circle class="wrrim" cx="150" cy="150" r="151"/><circle class="wrrim in" cx="150" cy="150" r="119"/>`
    + names.map(([, , ok, word], k) => `<g class="wrk${ok ? " won" : ""}"><path class="wrf" d="${wrPlate(124.5, 145.500, k * 30, 12.7)}"/>${ok ? `<path class="wrg" d="M${wrArc(147, k * 30 - 13, k * 30 + 13)}"/>` : ""}<text><textPath href="#wrt${k}" startOffset="50%">${word[0].toUpperCase() + word.slice(1)}</textPath></text></g>`).join("")
    + names.map(([, , ok], k) => ok && names[(k + 1) % names.length][2] ? `<g class="wrc" transform="rotate(${k * 30 + 15} 150 150)"><rect x="142.500" y="21.500" width="15" height="6.500" rx="3.250"/><path d="M145.500 23.500H154.500"/></g>` : "").join("") + "</svg>";
  return box;
}
// a long word: narrower letters, then squeezed to its plate
const wrFit = ring => ring.querySelectorAll("text").forEach(t => { const w = () => t.getComputedTextLength(); if (w() > 61) t.classList.add("wr2"); if (w() > 61) { const p = t.firstChild; p.setAttribute("textLength", 61); p.setAttribute("lengthAdjust", "spacingAndGlyphs"); } });
function wlRingPlace(dial, ring) {
  dial.closest(".rpage").classList.add("wrpage"); dial.append(ring); const size = () => ring.classList.toggle("bare", ring.offsetWidth < 268); size(); new ResizeObserver(size).observe(ring);
  wrFit(ring);
}
function wlRingStill(stage, names) { const dial = $(".scorewrap", stage); if (dial) wlRingPlace(dial, wlRing(names)); }
function wlRingEnd(old, dial, names) {
  const page = dial.closest(".rpage"), best = page.matches(".isbest"), greek = document.documentElement.dataset.skin === "greek", ring = wlRing(names), n = names.length;
  wlRingPlace(dial, ring); dial.getAnimations({ subtree: true }).forEach(a => a.cancel());
  const d = dial.getBoundingClientRect(), D = d.width, X = d.left + D / 2, Y = d.top + d.height / 2, plates = [...ring.querySelectorAll(".wrk")], shut = WR_OUT * (n - 1) + WR_FLY + 60;
  const show = (e, delay, ms, from) => e && FX.a(e, [{ opacity: 0, ...from }, { opacity: 1 }], { duration: ms, delay, easing: "ease-out", fill: "backwards" });
  $$(":scope>*", old).forEach(e => !e.matches(".wlend") && FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "forwards" }));
  // the keys of the ring come out of the plates of the list, words and all, and fly to their places: a copy of the ring over the old screen, for the plates that still lie there must not cover them
  const air = wlRing(names), clasps = [...ring.querySelectorAll(".wrc")], o = old.getBoundingClientRect(); air.className = ring.className + " wrair"; air.style.cssText = `inset:auto;left:${d.left - o.left}px;top:${d.top - o.top}px;width:${D}px;height:${D}px`; old.append(air); wrFit(air);
  const keys = [...air.querySelectorAll(".wrk")], u = 300 / D, big = Math.min(2.1, 34 * u / 21);
  $$(".wlend>div", old).forEach((bar, k) => {
    const q = bar.getBoundingClientRect(), a = k * 30, turn = a > 90 && a < 270 ? a - 180 : a >= 270 ? a - 360 : a, [x, y] = wrPt(135, a).split(" ").map(Number), delay = k * WR_OUT, dx = (q.left + q.width / 2 - X) * u + 150 - x, dy = (q.top + q.height / 2 - Y) * u + 150 - y;
    FX.a(bar, [{ transform: "none", opacity: 1 }, { transform: "scale(.5,.8)", opacity: 0 }], { duration: 130, delay, easing: "ease-in", fill: "both" });
    keys[k].style.transformOrigin = `${x}px ${y}px`; keys[k].parentNode.prepend(keys[k]); // the first on top
    FX.a(keys[k], [{ transform: `translate(${dx}px,${dy}px) rotate(${-turn}deg) scale(${big})`, easing: "cubic-bezier(.5,0,.5,1)" }, { transform: `translate(${dx * .9}px,${dy * .9}px) rotate(${-turn}deg) scale(${big * .8})`, offset: .32, easing: "cubic-bezier(.4,0,.2,1)" }, { transform: "none" }], { duration: WR_FLY, delay, easing: "linear", fill: "both" });
    show(keys[k], delay + 40, 80);
    FX.a(plates[k], [{ opacity: 0 }, { opacity: 0 }], { duration: shut - 60 });
  });
  clasps.forEach((c, i) => show(c, shut - 120 + i * 14, 120));
  show($(".wrbed", ring), 60, 200); ring.querySelectorAll(".wrrim").forEach(e => show(e, 60, 200));
  // the dial inside comes early, the score as the first plates lie round it, the words when the last plate has left their place
  if (greek) FX.a(dial, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 120, fill: "backwards", pseudoElement: "::before" }); /* the laurel; the sky behind it is there from the start */ else FX.a(dial, [{ "--wrd": 0 }, { "--wrd": 1 }], { duration: 160, delay: 160, fill: "backwards" });
  (greek ? [...$(".rscore", dial).children] : [$(".rscore", dial)]).forEach(e => show(e, 480, 180)); if (!greek) FX.a($(".arc", dial), [{ strokeDasharray: "0 400px" }, {}], { duration: 560, delay: 560, easing: "cubic-bezier(.4,.1,.3,1)", fill: "backwards" });
  if (best && !greek) { FX.a(dial, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 420, easing: "ease-out", fill: "backwards", pseudoElement: "::before" }); FX.a($(".burst", dial), [{ opacity: 0, transform: "scale(.72)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: shut + 60, easing: "cubic-bezier(.15,.8,.3,1)", fill: "backwards" }); }
  if (greek) show($(".gkolive", dial), shut, 300, { transform: "translateY(-14px)" });
  $$(":scope>:not(.scorewrap)", page).forEach(e => show(e, WR_OUT * n + 150, 220));
  const off = () => old.remove(); FX.a(old, [{ opacity: 1 }, { opacity: 1 }], { duration: WR_OUT * (n - 1) + WR_FLY + 60 }).finished.then(off, off);
}
