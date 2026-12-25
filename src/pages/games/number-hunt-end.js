/* ABOUT THIS FILE
   Number Hunt, from the golden board to the result: the dial is made of your board. The 25 keys leave the case one by one in the order you hunted them and close into a ring, 1 at the top and on clockwise, while the emptied
   black case draws together under them into the round plate they lie on. The time comes along and stays, white. A new best keeps the keys gold: the face turns to red enamel and a light runs round the ring once. In an ordinary round they turn to plain white keys on the way (Greek: marble), and
   inside the ring the arc of the results dial runs up to this round's share of your best, which is the mark on top.
   Listed by number-hunt.js; called by results-handover.js (ownWay) when the results are drawn under the old screen. Looks: themes/lab/screens/number-medal.css.
     huntEnd(old, dial)    old = the old screen, lying over the results; dial = .scorewrap of the results
     huntTime(old, ...)    lifts the time out of the panel and brings it to the score's place in the dial; a dark edge keeps it readable where a gold key passes under it
     huntRing(dial)        the 25 keys as a ring, 1 to 25, with the arc unless it is a new best (its share and your best are taken from the dial's own ring); huntPlace() makes it a part of the page; huntStill() does that at once, for reduced motion
*/
const HE_OUT = 17, HE_FLY = 420, HE_CLOSE = 380, HE_LAND = 280, HE_RECT = "polygon(0% 0%,100% 0%,100% 100%,0% 100%)";
// a line of text as it is really drawn (its box is wider)
const huntInk = e => { const r = document.createRange(); r.selectNodeContents(e.firstChild); return r.getBoundingClientRect(); };
function huntTime(old, num, score, delay, ms) {
  const from = huntInk(num), to = huntInk(score), c = getComputedStyle(num), e = document.createElement("b"); e.className = "hetime"; e.textContent = num.firstChild.data;
  e.style.cssText = `left:${from.left}px;top:${from.top}px;height:${from.height}px;font:${c.fontWeight} ${c.fontSize}/${from.height}px ${c.fontFamily};font-variation-settings:${c.fontVariationSettings};letter-spacing:${c.letterSpacing};color:${c.color};text-shadow:0 0 2px #0B0B0D,0 0 5px #0B0B0D,0 0 9px #0B0B0D,${c.textShadow}`;
  old.after(e); const sec = $("small", num); if (sec) { sec.style.color = c.color; FX.a(sec, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: Math.max(0, delay - 160), fill: "both" }); } num.style.color = "transparent"; num.style.textShadow = "none";
  const s = to.width / from.width; FX.a(e, [{ transform: "none" }, { transform: `translate(${to.left - from.left}px,${to.top + to.height / 2 - from.top - from.height * s / 2}px) scale(${s})` }], { duration: ms, delay, easing: "cubic-bezier(.45,0,.15,1)", fill: "both" });
  return e;
}
function huntRing(dial) {
  const ring = document.createElement("div"), best = dial.closest(".isbest"), own = $(".sring", dial), share = own ? parseFloat(own.style.getPropertyValue("--sh")) : 1, mark = $(".dut", dial); ring.className = "hering" + (best ? " best" : ""); ring.setAttribute("aria-hidden", "true");
  ring.innerHTML = Array.from({ length: 25 }, (_, i) => `<i style="--hka:${i * 14.4}deg"><b>${i + 1}</b></i>`).join("")
    + (best ? "" : `<svg viewBox="0 0 100 100"><circle class="hegrv" cx="50" cy="50" r="32.400"/><circle class="hearc" cx="50" cy="50" r="32.400" pathLength="100" transform="rotate(-90 50 50)" style="--sh:${share * 100}"/>${mark ? '<path d="M50 14.800V21"/>' : ""}</svg>${mark ? `<em>best ${mark.textContent}</em>` : ""}`); return ring;
}
function huntPlace(dial, ring) {
  dial.closest(".rpage").classList.add("hemedal"); dial.prepend(ring); new ResizeObserver(() => ring.classList.toggle("heplain", ring.offsetWidth < 176)).observe(ring);
}
function huntStill(stage) { const dial = $(".scorewrap", stage); if (dial) huntPlace(dial, huntRing(dial)); }
function huntEnd(old, dial) {
  const sheet = $(".hsheet", old), panel = $(".hcount", old), score = $("#scoreN", dial), page = dial.closest(".rpage"), best = page.matches(".isbest"), greek = document.documentElement.dataset.skin === "greek";
  dial.getAnimations({ subtree: true }).forEach(a => a.cancel()); page.classList.add("hemedal");
  const o = old.getBoundingClientRect(), p = panel.getBoundingClientRect(), h = sheet.getBoundingClientRect(), d = dial.getBoundingClientRect(), D = dial.offsetWidth * (greek ? .86 : 1), R = D / 2, X = d.left + d.width / 2, Y = d.top + d.height / 2;
  const shut = 25 * HE_OUT - 90, there = shut + HE_CLOSE, all = there + HE_LAND + 60, ring = huntRing(dial), hide = (e, ms, pseudoElement) => e && FX.a(e, [{ opacity: 0 }, { opacity: 0 }], { duration: ms, pseudoElement });
  const plain = D < 176; ring.classList.toggle("helow", plain); ring.style.cssText = `position:fixed;z-index:6;left:${X - R}px;top:${Y - R}px;--hr:${D}px`; old.after(ring); hide(ring, there, "::before");
  // each key from its place on the board to its place in the ring, the shorter way round
  const box = [...ring.querySelectorAll("i")], w = box[0].offsetWidth, tall = box[0].offsetHeight, far = parseFloat(getComputedStyle(box[0]).getPropertyValue("--hkr")) * D, wedge = getComputedStyle(box[0]).clipPath;
  $$("button", sheet).forEach(b => {
    const n = b.dataset.n - 1, q = b.getBoundingClientRect(), a = n * 14.4 - (n > 12 ? 360 : 0), e = box[n], t = { duration: HE_FLY, delay: n * HE_OUT, easing: "cubic-bezier(.45,0,.2,1)", fill: "both" };
    FX.a(e, [{ transform: `translate(${q.left + q.width / 2 - X}px,${q.top + q.height / 2 - Y}px) rotate(0deg) scale(${q.width / w},${q.height / tall})`, clipPath: HE_RECT }, { transform: `translate(${far * Math.sin(a * Math.PI / 180)}px,${-far * Math.cos(a * Math.PI / 180)}px) rotate(${a}deg) scale(1,1)`, clipPath: wedge }], t);
    FX.a(e.firstChild, [{ transform: "rotate(0deg)", opacity: 1 }, { transform: `rotate(${-a}deg)`, opacity: plain ? 0 : 1 }], t); hide(e, t.delay); FX.a(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: t.delay, pseudoElement: "::before", fill: "forwards" });
    if (!best) FX.a(e, [{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: t.duration, delay: t.delay, fill: "backwards", pseudoElement: "::after" }); // the gold goes on the way
  });
  // the case closes into the plate under them
  const cut = (l, t, r, b, c) => `inset(${t - o.top}px ${o.right - r}px ${o.bottom - b}px ${l - o.left}px round ${c}px)`, lens = document.createElement("i"); lens.className = "helens"; old.append(lens); old.classList.add("heclose");
  FX.a(lens, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 25 * HE_OUT - 20, easing: "linear", fill: "both" });
  FX.a(old, [{ clipPath: cut(p.left - 1, p.top, p.right + 1, h.bottom + 6, 16) }, /* first as wide as high, then round: never an egg */ { clipPath: cut(X - R * 1.16, Y - R * 1.1, X + R * 1.16, Y + R * 1.22, R * .6), offset: .68 }, { clipPath: cut(X - R, Y - R, X + R, Y + R, R) }], { duration: HE_CLOSE, delay: shut, easing: "cubic-bezier(.5,0,.15,1)", fill: "both" });
  // the words wait until the ring stands, so the closing case never lies across them (on a computer it is narrower than the results: there everything waits)
  $$(innerWidth > 699 ? ":scope>:not(.scorewrap)" : ":scope>:is(.rsay,.rsub,.urng,.rnorm,.olb)", page).forEach(e => FX.a(e, [{ opacity: 0 }, { opacity: 0, offset: there / (there + 200) }, { opacity: 1 }], { duration: there + 200, easing: "linear" }));
  // the keys at the foot of the page come when the case is off them
  if (innerWidth < 700) $$(":scope>:is(.rnext,.rkeys)", page).forEach(e => { const off = shut + HE_CLOSE * .6; FX.a(e, [{ opacity: 0 }, { opacity: 0, offset: off / (off + 160) }, { opacity: 1 }], { duration: off + 160, easing: "linear" }); });
  const time = huntTime(old, $("b", panel), score, shut - 20, HE_CLOSE + 20), glow = { color: getComputedStyle(time).color, textShadow: getComputedStyle(time).textShadow }; FX.a($(".hfind", panel), [{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: shut - 100, fill: "both" });
  FX.a(time, [glow, { color: getComputedStyle(score).color, textShadow: getComputedStyle(score).textShadow }], { duration: 120, delay: there + 60, fill: "forwards" });
  // the face: red enamel runs out from the time, black glass only gets its shine
  if (greek) { hide(dial, there - 100, "::before"); FX.a(dial, [{ "--gka": "0deg" }, { "--gka": "180deg" }], { duration: 520, delay: there - 100, easing: "cubic-bezier(.3,.6,.3,1)", fill: "backwards", pseudoElement: "::before" }); $$(".rscore>*,.gkolive", dial).forEach(e => hide(e, there)); }
  hide(score, all); $$("svg,em", ring).forEach(e => hide(e, there + 60));
  const t = huntInk(score), cy = t.top + t.height / 2 - Y + R * .72; hide(ring, there, "::after"); hide(ring, there, "::before");
  FX.a(ring, best ? [{ clipPath: `circle(0px at 50% ${cy}px)` }, { clipPath: `circle(${R * 1.6}px at 50% ${cy}px)` }] : [{ opacity: 0 }, { opacity: 1 }], { duration: HE_LAND, delay: there + 30, easing: "cubic-bezier(.4,0,.4,1)", fill: "backwards", pseudoElement: "::after" });
  FX.a($(".rscore span", dial), [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: all, fill: "backwards" });
  if (best) FX.a($(".burst", dial), [{ opacity: 0, transform: "scale(.72)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: all - 140, easing: "cubic-bezier(.15,.8,.3,1)", fill: "backwards" });
  // landed: the ring is a part of the page from now on, and the light runs round it
  const land = () => { old.remove(); time.remove(); if (!dial.isConnected) return ring.remove(); box.forEach(e => e.getAnimations({ subtree: true }).forEach(a => a.cancel())); ring.classList.toggle("heplain", plain); ring.removeAttribute("style"); huntPlace(dial, ring);
    if (best) box.forEach((e, i) => FX.a(e, [{ filter: "none" }, { filter: "brightness(1.45)", offset: .4 }, { filter: "none" }], { duration: 300, delay: i * 22, easing: "ease-out" }));
    else FX.a($(".hearc", ring), [{ strokeDasharray: "0 100" }, {}], { duration: 460, easing: "cubic-bezier(.4,.1,.3,1)" }); };
  FX.a(old, [{ opacity: 1 }, { opacity: 1 }], { duration: all }).finished.then(land, land);
}
