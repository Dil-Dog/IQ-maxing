/* ABOUT THIS FILE
   Symbol Code: the end of a round. The lens says Time, then the nine signs of the key leave the machine and close into a ring, each over its digit: the key you worked with is the wheel now. Your answers drop into its edge, each at the sign it belongs to,
   in the order you gave them (green, a wrong one dark red), and the number in the middle counts the right ones. Then the wheel moves up and stays: it is the dial of the results (symbol-code-dial.js; the drawing: symbol-code-wheel.js).
   A tap goes on at once. A round without an answer has no wheel; with reduced motion the results come directly, the wheel already on them.
     codeEnd(stage, tale, key)   tale = [drawing, the digit you gave, right?] for each answer; key = the nine drawings, 1 to 9. Looks: themes/lab/screens/code-end.css. Listed by symbol-code.js.
*/
function codeEnd(stage, tale, key) {
  const n = tale.length; if (!n || !FX.ok()) return;
  const wheel = codeWheel(tale, key), box = $(".cboard", stage), pad = $(".cpad", stage), lens = $(".cs", box), s = stage.getBoundingClientRect(), a = box.getBoundingClientRect(), high = pad.getBoundingClientRect().bottom - a.top;
  const D = Math.min(s.width, high, 420), top = a.top - s.top + Math.min((high - D) / 2, 100), left = (s.width - D) / 2, start = 280, step = 26, fly = 400, there = start + 8 * step + fly, run = Math.min(800, 200 + n * 28), all = there + run + 90;
  const el = document.createElement("div"); el.className = "cend cdisc"; el.setAttribute("aria-hidden", "true"); el.style.cssText = `left:${left}px;top:${top}px;width:${D}px;height:${D}px;--cd:${D / 360}`;
  el.innerHTML = wheel.svg + `<div class="cmid"><b>0</b><span>correct</span></div>`;
  lens.innerHTML = `<b class="tup">Time</b>`; box.classList.add("timeup"); stage.insertBefore(el, box);
  // the signs fly from their columns in the key; behind them the wheel comes up with its nine empty places, and the machine goes
  const come = (e, ms, delay, pseudoElement) => FX.a(e, [{ opacity: 0 }, { opacity: 1 }], { duration: ms, delay, fill: "backwards", pseudoElement }), d = el.getBoundingClientRect(), u = 360 / D;
  $$(".ckfly", el).forEach((e, i) => {
    const q = $$(".kc svg", box)[i].getBoundingClientRect(), t = (i + .5) * 40 * Math.PI / 180, x = 180 + CK.sign * Math.sin(t), y = 180 - CK.sign * Math.cos(t), at = start + i * step;
    FX.a(e, [{ transform: `translate(${(q.left + q.width / 2 - d.left) * u - x}px,${(q.top + q.height / 2 - d.top) * u - y}px) scale(${Math.min(q.width, q.height) * u * 30 / 29 / CK.size})` }, { transform: "none" }], { duration: fly, delay: at, easing: "cubic-bezier(.45,0,.2,1)", fill: "backwards" });
    come(e, 1, start - 1); come($$("text", el)[i], 160, at + fly - 130);
  });
  const body = { duration: 260, delay: start, easing: "ease-out", fill: "backwards" }, grow = [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }];
  FX.a(el, grow, { ...body, pseudoElement: "::before" }); $$(".track,.cksec,.mid", el).forEach(e => FX.a(e, grow, body)); come($(".cmid", el), 200, start + 260);
  $$(".kc svg", box).forEach(e => FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: start, fill: "forwards" }));
  [box, pad].forEach(e => FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 190, delay: start + 30, fill: "forwards" }));
  setTimeout(() => [box, pad].forEach(e => e.style.visibility = "hidden"), start + 240);
  // the answers drop in
  const num = $(".cmid b", el), pips = $$(".ckp", el); let right = 0, over = false;
  tale.forEach(([, , ok], k) => {
    const at = there - 40 + run * k / n; FX.a(pips[k], [{ transform: "scale(1.12)", opacity: 0 }, { transform: "scale(.99)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 150, delay: at, easing: "ease-in", fill: "backwards" });
    if (!ok) return; const now = ++right; setTimeout(() => { if (over) return; num.textContent = now; FX.solo(num, [{ transform: "scale(1.09)" }, { transform: "none" }], { duration: 90 }); }, at + 90);
  });
  FX.a(el.firstChild, [{ transform: "none" }, { transform: "scale(1.02)", offset: .4 }, { transform: "none" }], { duration: 200, delay: all });
  el.ownWay = (old, dial) => codeStay(old, dial, el, wheel); // the wheel stays on the page (symbol-code-dial.js); on the page that ends Today's Six it goes into the dial and gives way to it
  el.dialSize = dial => dial.offsetWidth * (S().skin === "greek" ? .74 : 1);
  // on the way its number takes the size and the place of the score on the dial
  el.meet = (dial, fly) => {
    const q = $("#scoreN", dial); if (!q) return; /* the page that ends Today's Six has its score elsewhere */ const f = getComputedStyle(q), k = el.dialSize(dial) / D, c = el.getBoundingClientRect(), d = dial.getBoundingClientRect(), r = q.getBoundingClientRect(), at = (o, x, w) => o[x] + o[w] / 2;
    num.textContent = q.textContent; num.style.cssText = `font-weight:${f.fontWeight};font-stretch:${f.fontStretch};font-kerning:${f.fontKerning};font-variation-settings:${f.fontVariationSettings};letter-spacing:${parseFloat(f.letterSpacing) / parseFloat(f.fontSize) || 0}em`;
    const m = num.getBoundingClientRect(), dx = (at(r, "left", "width") - at(d, "left", "width")) / k - at(m, "left", "width") + at(c, "left", "width"), dy = (at(r, "top", "height") - at(d, "top", "height")) / k - at(m, "top", "height") + at(c, "top", "height");
    FX.a(num, [{ transform: "none" }, { transform: `translate(${dx}px,${dy}px) scale(${parseFloat(f.fontSize) / parseFloat(getComputedStyle(num).fontSize) / k})` }], fly); FX.a($(".cmid span", el), [{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
  };
  // a tap before the rim is closed: every answer is in it at once, and the count is done
  const finish = () => { over = true; el.getAnimations({ subtree: true }).forEach(x => x.finish()); num.textContent = right; el.goOn(); };
  // the first moment belongs to the digit you were just typing; after it a tap goes on
  el.lookBack = () => {
    const off = new AbortController(), stay = all + 380; setTimeout(() => off.signal.aborted || document.addEventListener("click", finish, { once: true, signal: off.signal }), 350);
    setTimeout(() => off.abort(), stay); App.cleanups.push(() => off.abort()); return stay;
  };
}
