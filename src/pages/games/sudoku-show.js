/* ABOUT THIS FILE
   Sudoku: the ruler. One gesture says what a number does: a band runs from it along its row and column. A right number sends it out once (sdReach); on a mistake a grey band runs from the number
   that is already there to yours (sdClash); a hint rules the squares out with it, each gets a cross, and the one that is left waits for your number (sdShow). Looks: themes/lab/screens/sudoku-hint.css.
   The end: the solved sheet turns over square by square, outward from the last number (sdTurn, --sd: when; sudoku-solved.css).
   A part of sudoku.js.
*/
// a band over the squares a to b of one row, column or box, growing out of square a (or out of from)
function sdRay(sg, a, b, cls, from = a) {
  const A = sg.children[a], B = sg.children[b], O = sg.children[from], el = document.createElement("i"), x = Math.min(A.offsetLeft, B.offsetLeft), y = Math.min(A.offsetTop, B.offsetTop);
  const w = Math.abs(A.offsetLeft - B.offsetLeft) + B.offsetWidth, h = Math.abs(A.offsetTop - B.offsetTop) + B.offsetHeight;
  el.className = "sdray " + cls; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:${O.offsetLeft - x + O.offsetWidth / 2}px ${O.offsetTop - y + O.offsetHeight / 2}px`;
  sg.append(el); return el;
}
const sdGrow = (el, wide, ms, delay = 0) => FX.a(el, [{ opacity: 1, transform: wide ? "scaleX(0)" : "scaleY(0)" }, { opacity: 1, transform: "none" }], { duration: ms, delay, fill: "backwards", easing: "cubic-bezier(.3,.1,.3,1)" });
function sdReach(sg, i) {
  const [r, c] = SD_AT(i);
  [[r * 9, r * 9 + 8, true], [c, c + 72, false]].forEach(([a, b, wide]) => {
    const el = sdRay(sg, a, b, "reach", i), off = () => el.remove(); const t = wide ? "scaleX(" : "scaleY(";
    FX.a(el, [{ opacity: 1, transform: t + "0)" }, { opacity: 1, transform: "none", offset: .45 }, { opacity: 0, transform: "none" }], { duration: 560, delay: SD_FLY, fill: "both", easing: "ease-out" }).finished.then(off, off);
  });
}
// why a number is wrong: a grey band from the numbers that are already there to it, through the squares between them, as a hint's bands go. Where they share only the box, the box is the band
function sdClash(sg, i, twins, move) {
  const P = SD_AT(i); twins.forEach(t => {
    const T = SD_AT(t), line = T[0] === P[0] || T[1] === P[1], box = SD_UNIT(2, P[2]), el = line ? sdRay(sg, t, i, "sdhit") : sdRay(sg, box[0], box[8], "sdhit", t);
    if (!move) return; if (line) sdGrow(el, T[0] === P[0], 260, SD_FLY); else FX.a(el, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: SD_FLY, fill: "backwards", easing: "ease-out" });
  });
}
// the hint takes an easier square than the picked one: a frame goes from the one to the other, so the eye goes with it
function sdMove(sg, a, b) {
  const A = sg.children[a], B = sg.children[b], el = document.createElement("i"); if (!FX.ok()) return;
  el.className = "sdmove"; el.style.cssText = `left:${B.offsetLeft}px;top:${B.offsetTop}px;width:${B.offsetWidth}px;height:${B.offsetHeight}px`; sg.append(el); sg.classList.add("going"); const off = () => { el.remove(); sg.classList.remove("going"); };
  FX.a(el, [{ transform: `translate(${A.offsetLeft - B.offsetLeft}px,${A.offsetTop - B.offsetTop}px)` }, { transform: "none", offset: .8 }, { transform: "none" }], { duration: 420, fill: "both", easing: "cubic-bezier(.4,0,.2,1)" }).finished.then(off, off);
}
// a hint's reason, or the harm a wrong number does (it starts when the number has landed). While l.wait it runs, afterwards it stands. Gives back how long it takes, in ms
function sdShow(sg, l) {
  const p = l.p, move = l.wait, gap = p.one ? 110 : l.step === 1 ? 260 : 170, at = j => (p.wrong >= 0 ? 520 : 160) + p.by.indexOf(j) * gap;
  p.by.forEach(j => sg.children[j].style.setProperty("--sh", at(j) - 60 + "ms"));
  p.rays.forEach(([a, b]) => { const el = sdRay(sg, a, b, a === p.wrong ? "why sdyours" : "why"); if (move) sdGrow(el, SD_AT(a)[0] === SD_AT(b)[0], 260, at(a)); });
  (p.areas || []).forEach(a => { const u = SD_UNIT(2, SD_AT(a)[2]), el = sdRay(sg, u[0], u[8], a === p.wrong ? "why sdyours" : "why", a); if (move) FX.a(el, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: at(a), fill: "backwards", easing: "ease-out" }); });
  p.out.forEach(([j, by]) => sg.children[j].style.setProperty("--sh", at(by) + 170 + "ms"));
  if (!p.one && p.unit.length > 1) sdRay(sg, p.unit[0], p.unit[8], "unit"); else if (p.wrong >= 0) sdRay(sg, p.unit[0], p.unit[0], "sdnone");
  return 160 + p.by.length * gap + (l.step === 1 ? 130 : 330);
}
// what the Hint key says: a new hint with its price, "Show" while a hint is still asking or proving (a tap goes to its end), "Fill in" while a reason stands on the board, "Hint, paid" on the square it was for
function sdKey(b, k) { const s = $("span", b), t = k === "lay" ? "Fill in" : k === "show" ? "Show" : `Hint<i> ${k === "paid" ? "paid" : "+30 s"}</i>`; if (b.dataset.say !== k) { b.dataset.say = k; s.innerHTML = t; } }
function sdTurn(sg, last, wait = 0) { // wait: until the cards of the numbers before it are down
  const [r, c] = SD_AT(last); [...sg.children].forEach((el, j) => { const [y, x] = SD_AT(j); el.style.setProperty("--sd", Math.round(wait + SD_FLY + Math.hypot(y - r, x - c) * 42) + "ms"); });
}
