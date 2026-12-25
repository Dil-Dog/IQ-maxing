/* ABOUT THIS FILE
   Symbol Code: the end of a round. The lens says Time, then it leaves the machine, grows, and becomes a cipher disc: one after another every answer of the round clicks into its rim, clockwise from the top, the sign outside and its
   digit inside: on green when you were right; a wrong one is dark red all over, with the digit you gave struck through. The number in the middle counts the right ones. The answers fill just as much of the rim as the
   red ring of the dial will show, this score's share of your best, and the rest is pale and empty: a full rim is a new best. Only with many mistakes they reach a little further, so the signs can still be read. Then the disc moves up and is the results dial: same middle, same
   number (dialSize and meet, called by results-handover.js, which flies ".cend"). A tap goes on at once. A round without an answer has no disc; with reduced motion the results come directly.
     codeEnd(stage, tale)   tale = [drawing, the digit you gave, right?] for each answer. Looks: themes/lab/screens/code-end.css. Listed by symbol-code.js.
*/
const CE_RIM = [168, 116]; // the rim, outside and inside edge, on a disc of 360
const CE_STEP = .09; // no answer gets less of the rim than this (radians: a sign of 12 pixels), but for a best so high that even its own round would not fit
function codeEnd(stage, tale) {
  const n = tale.length; if (!n || !FX.ok()) return;
  const box = $(".cboard", stage), pad = $(".cpad", stage), lens = $(".cs", box), s = stage.getBoundingClientRect(), a = box.getBoundingClientRect(), l = lens.getBoundingClientRect(), high = pad.getBoundingClientRect().bottom - a.top;
  const D = Math.min(s.width, high, 420), top = a.top - s.top + Math.min((high - D) / 2, 100), left = (s.width - D) / 2, start = 300, grow = 300, long = 900, run = Math.min(long, 220 + n * 30);
  // the share of your best before this round: what the ring of the dial fills (ringShare() in results-page.js)
  const had = S().stats[statKey("coding", "")], best = had && had.best > 0 ? had.best : 0, all360 = 2 * Math.PI, share = best ? Math.min(1, tale.filter(a => a[2]).length / best) : 1;
  const [r, q] = CE_RIM, m = q + (r - q) * .45, step = Math.min(all360, Math.max(share * all360, n * Math.min(CE_STEP, best ? .8 * all360 / best : CE_STEP))) / n;
  const pt = (r, t) => (180 + r * Math.sin(t)).toFixed(2) + " " + (180 - r * Math.cos(t)).toFixed(2);
  const band = (r, q, t, u) => `M${pt(r, t)}A${r} ${r} 0 ${+(u - t > Math.PI)} 1 ${pt(r, u)}L${pt(q, u)}A${q} ${q} 0 ${+(u - t > Math.PI)} 0 ${pt(q, t)}Z`;
  const from = n * step, half = (from + all360) / 2, rest = band(r + 2, q - 3, from, half) + band(r + 2, q - 3, half - .01, all360); // the part of the rim that stays empty, in two pieces (an arc of more than half a turn)
  const cell = ([g, d, ok], k) => {
    const t = k * step, gap = .9 / r, turn = ((k + .5) * step * 180 / Math.PI).toFixed(2);
    const z = Math.min((r - m) * .86, r * step * .8), f = Math.min((m - q) * .82, m * step * .78); // the sign's and the digit's size
    return `<g class="${ok ? "y" : "n"}"><path class="cp" d="${band(r, m, t + gap, t + step - gap)}"/><path class="cf" d="${band(m, q, t + gap, t + step - gap)}"/><g transform="rotate(${turn} 180 180)"><svg x="${180 - z / 2}" y="${180 - (r + m) / 2 - z / 2}" width="${z}" height="${z}" viewBox="5 5 30 30">${CODE_GL[g]}</svg><text x="180" y="${180 - (m + q) / 2}" font-size="${f.toFixed(1)}" dy=".36em">${d}</text>${ok ? "" : `<path class="cx" d="M${180 - f * .52} ${180 - (m + q) / 2 + f * .16}L${180 + f * .52} ${180 - (m + q) / 2 - f * .16}" stroke-width="${(f * .15).toFixed(1)}"/>`}</g></g>`;
  };
  const el = document.createElement("div"), inner = q - 3; el.className = "cend cdisc"; el.setAttribute("aria-hidden", "true"); el.style.cssText = `left:${left}px;top:${top}px;width:${D}px;height:${D}px;--cd:${D / 360}`;
  el.innerHTML = `<svg viewBox="0 0 360 360"><circle class="track" cx="180" cy="180" r="170"/>${all360 - n * step > .05 ? `<path class="rest" d="${rest}"/>` : ""}${tale.map(cell).join("")}<circle class="mid" cx="180" cy="180" r="${inner}"/></svg><div class="cmid"><b>0</b><span>correct</span></div>`;
  lens.innerHTML = `<b class="tup">Time</b>`; box.classList.add("timeup"); stage.insertBefore(el, box);
  // out of the machine
  FX.a(el, [{ transform: `translate(${l.left + l.width / 2 - s.left - left - D / 2}px,${l.top + l.height / 2 - s.top - top - D / 2}px) scale(${l.width / D})` }, { transform: "none" }], { duration: grow, delay: start, easing: "cubic-bezier(.3,.1,.2,1)", fill: "backwards" });
  FX.a(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: start - 60, fill: "backwards" });
  [box, pad].forEach(e => FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 190, delay: start + 30, fill: "forwards" }));
  setTimeout(() => [box, pad].forEach(e => e.style.visibility = "hidden"), start + 240);
  const mid = $(".mid", el); FX.a(mid, [{ fill: "#FFF" }, { fill: "#FFF", offset: .5 }, { fill: getComputedStyle(mid).fill }], { duration: start + grow, fill: "backwards" }); // by night the white glass turns dark on its way
  // the answers click in
  const num = $(".cmid b", el), cells = $$(".y,.n", el); let right = 0, over = false;
  tale.forEach(([, , ok], k) => {
    const at = start + grow - 40 + run * k / n; FX.a(cells[k], [{ transform: "scale(1.16)", opacity: 0 }, { transform: "scale(.985)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 150, delay: at, easing: "ease-in", fill: "backwards" });
    if (!ok) return; const now = ++right; setTimeout(() => { if (over) return; num.textContent = now; FX.solo(num, [{ transform: "scale(1.09)" }, { transform: "none" }], { duration: 90 }); }, at + 90);
  });
  const all = start + grow + run + 90; FX.a(el.firstChild, [{ transform: "none" }, { transform: "scale(1.025)", offset: .4 }, { transform: "none" }], { duration: 200, delay: all });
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
    const off = new AbortController(), stay = Math.max(all + 330, start + grow + long + 420) /* a short round stands as long as a full one */; setTimeout(() => off.signal.aborted || document.addEventListener("click", finish, { once: true, signal: off.signal }), 350);
    setTimeout(() => off.abort(), stay); App.cleanups.push(() => off.abort()); return stay;
  };
}
