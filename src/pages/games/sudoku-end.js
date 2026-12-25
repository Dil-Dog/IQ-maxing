/* ABOUT THIS FILE
   Sudoku, from the solved sheet to the result: the sheet tips back and lies down like a field, its numbers still on it, the ones you found in gold. Out of the line above its last three rows rises the dial, a thick round medal that
   throws its shadow over the numbers: a new best is the red disc with a gold rim, an ordinary round is white with the arc up to your best, the mark on top. In Greek a laurel wreath stands round it.
   Listed by sudoku.js; called by results-handover.js (ownWay) when the results are drawn under the old screen. Looks: themes/lab/screens/sudoku-end.css.
     sdKeep(sg)            the 81 numbers of the solved sheet and which are yours
     sdScene(dial, cells)  the field (.sggrnd) and the medal on it (.sgmed), made of page elements
     sdPlace(dial, scene)  makes it a part of the results; sdStill() does that at once, for reduced motion
     sdTime()              a copy of the time and the words under it that rises with the medal
     sdRise(old, dial, sg) the way there; old = the old screen, lying over the results
*/
const SR_FALL = 540, SR_UP = 400;
const sdKeep = sg => $$(".c", sg).map(c => ({ d: c.textContent, own: c.classList.contains("own") }));
function sdScene(dial, cells) {
  const el = document.createElement("div"), best = !!dial.closest(".isbest"), own = $(".sring", dial), share = own ? parseFloat(own.style.getPropertyValue("--sh")) : 1, mark = $(".dut", dial);
  el.className = "sdsun" + (best ? " best" : ""); el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="sggrnd"><div class="sgpap">${cells.map((c, i) => `<b class="${[c.own && "own", i % 9 % 3 === 2 && i % 9 < 8 && "r", Math.floor(i / 9) % 3 === 2 && i < 72 && "d"].filter(Boolean).join(" ")}">${c.d}</b>`).join("")}</div><i class="sgshade"></i><i class="sglight"></i><i class="sgwall"></i></div>`
    + `<div class="sghole"><i class="sglaur"></i><div class="sgmed"><i class="sgface"></i>${best ? "" : `<svg viewBox="0 0 100 100"><circle class="sggrv" cx="50" cy="50" r="41"/><circle class="sgarc" cx="50" cy="50" r="41" pathLength="100" transform="rotate(-90 50 50)" style="--sh:${share * 100}"/>${mark ? `<path class="sgtk" d="M50 5.500V13"/><text class="sgto" x="50" y="23">best ${mark.textContent}</text>` : ""}</svg>`}</div></div>`;
  return el;
}
// where a number would be too small to read (low phones) it becomes a dot in its color
const sdFit = (el, w) => { const p = w < 196; if (el.plain !== p) { el.plain = p; el.classList.toggle("sgplain", p); $$("b", $(".sgpap", el)).forEach(e => { e.dataset.d = e.dataset.d || e.textContent; e.textContent = p ? "•" : e.dataset.d; }); } };
function sdPlace(dial, el) { dial.closest(".rpage").classList.add("sdkept"); el.removeAttribute("style"); $(".rscore", dial).before(el); const fit = () => sdFit(el, el.offsetWidth); fit(); new ResizeObserver(fit).observe(el); }
function sdStill(stage, cells) { const dial = $(".scorewrap", stage); if (dial) sdPlace(dial, sdScene(dial, cells)); }
function sdTime(med, dial) {
  const o = med.getBoundingClientRect();
  $$(".rscore>*", dial).forEach(e => {
    const c = getComputedStyle(e), q = e.getBoundingClientRect(), t = document.createElement("span"); t.className = "sgcopy"; t.textContent = e.textContent;
    t.style.cssText = `left:${q.left - o.left}px;top:${q.top - o.top}px;width:${q.width}px;color:${c.color};font:${c.fontWeight} ${c.fontSize}/${c.lineHeight} ${c.fontFamily};font-variation-settings:${c.fontVariationSettings};letter-spacing:${c.letterSpacing};text-shadow:${c.textShadow}`; med.append(t); e.style.opacity = 0;
  });
}
function sdRise(old, dial, sg, cells) {
  const page = dial.closest(".rpage"), best = page.matches(".isbest"), el = sdScene(dial, cells); dial.getAnimations({ subtree: true }).forEach(a => a.cancel()); sdPlace(dial, el);
  const p = el.getBoundingClientRect(), D = p.width, q = $$(".c", sg).map(c => c.getBoundingClientRect()), a = q[0], z = q[80], w = z.right - a.left, h = z.bottom - a.top, plain = el.plain;
  const field = $(".sggrnd", el), paper = $(".sgpap", el), W = paper.offsetWidth, X = p.left + field.offsetLeft + field.offsetWidth / 2, Y = p.top + field.offsetTop + field.offsetHeight / 2, med = $(".sgmed", el), lie = getComputedStyle(el).getPropertyValue("--lie");
  el.style.cssText = `position:fixed;z-index:6;inset:auto;left:${p.left}px;top:${p.top}px;width:${D}px;height:${p.height}px;--ring:${getComputedStyle(dial).getPropertyValue("--ring") && dial.offsetWidth}px`; old.after(el); if (plain) { sdFit(el, 999); setTimeout(() => sdFit(el, D), SR_FALL * .55); }
  sdTime(med, dial); sg.style.visibility = "hidden"; FX.a(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out", fill: "forwards" });
  // it lifts a little off the table, tips back and drops the last bit
  const flat = `translate(${a.left + w / 2 - X}px,${a.top + h / 2 - Y}px) scale(${w / W},${h / W}) perspective(1100px) rotateX(0deg)`, there = r => `translate(0px,0px) scale(1,1) perspective(1100px) rotateX(${r})`;
  FX.a(field, [{ transform: flat, easing: "cubic-bezier(.5,0,.3,1)" }, { transform: there("56deg"), offset: .8, easing: "ease-in" }, { transform: there(lie) }], { duration: SR_FALL, fill: "both" });
  $$(":scope>:not(.scorewrap)", page).forEach(e => { const low = e.matches(".rnext,.rkeys"); FX.a(e, [{ opacity: 0 }, { opacity: 0, offset: low ? .3 : .5 }, { opacity: 1 }], { duration: low ? 400 : 440 /* they stand before the medal does: no empty page under the sheet */, easing: "linear" }); });
  const wait = SR_FALL - 210, all = wait + SR_UP;
  [med, $(".sglaur", el)].forEach(e => FX.a(e, [{ transform: `translateY(${D * .02 + ($(".sglaur", el).offsetHeight || med.offsetHeight) * 1.02}px)` }, { transform: "none" }], { duration: SR_UP, delay: wait, easing: "cubic-bezier(.25,1.2,.4,1)", fill: "both" }));
  $$(".sgshade,.sglight", el).forEach(e => FX.a(e, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "none" }], { duration: SR_UP, delay: wait, easing: "ease-out", fill: "both" }));
  FX.a($(".sgarc", el), [{ strokeDasharray: "0 100" }, {}], { duration: 480, delay: all - 160, easing: "cubic-bezier(.4,.1,.3,1)", fill: "backwards" });
  FX.a($(".burst", dial), [{ opacity: 0, transform: "scale(.72)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: all - 120, easing: "cubic-bezier(.15,.8,.3,1)", fill: "backwards" });
  let on = true; const land = () => { if (!on) return; on = false; old.remove(); $$(".rscore>*", dial).forEach(e => e.style.opacity = ""); $$(".sgcopy", el).forEach(e => e.remove()); if (!dial.isConnected) return el.remove(); el.getAnimations({ subtree: true }).forEach(x => x.effect.target.matches(".sgarc") || x.cancel()); el.removeAttribute("style"); sdFit(el, D); $(".rscore", dial).before(el);
    // a new best: a light runs over the field, from the medal's foot outward, through the numbers you found
    if (best) $$("b.own", paper).forEach(e => { const i = [...paper.children].indexOf(e); FX.a(e, [{ color: "#FFDC7A" }, { color: "#FFF", offset: .4 }, { color: "#FFDC7A" }], { duration: 420, delay: Math.hypot(i % 9 - 4, Math.floor(i / 9) - 5.5) * 60, easing: "ease-out" }); }); };
  addEventListener("pointerdown", land, { once: true }); setTimeout(land, all + 20); // a tap: the end at once
}
