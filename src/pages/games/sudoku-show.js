/* ABOUT THIS FILE
   Sudoku: the ruler. One gesture says what a number does: a band runs from it along its row and column. A right number sends it out once (sdReach); on a mistake a red one runs from the number
   that is already there to yours (sdClash); a hint rules the squares out with it, each gets a cross, and the number lands in the one that is left (sdShow). Looks: themes/lab/screens/sudoku-hint.css.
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
// why a number is wrong: from its twins to it
function sdClash(sg, i, twins, move) {
  const [r, c, b] = SD_AT(i); let box = false;
  twins.forEach(t => { const [y, x] = SD_AT(t); if (y === r || x === c) { const el = sdRay(sg, t, i, "no", t); if (move) sdGrow(el, y === r, 260, SD_FLY); } else box = true; });
  if (box) { const k = Math.floor(b / 3) * 27 + b % 3 * 3, el = sdRay(sg, k, k + 20, "no nobox", i); if (move) FX.a(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: SD_FLY, fill: "backwards" }); }
}
// a hint's reason. While l.wait it runs, afterwards it stands. Gives back how long it takes, in ms
function sdShow(sg, l) {
  const p = l.p, move = l.wait, at = j => 160 + p.by.indexOf(j) * (p.one ? 70 : 170);
  p.by.forEach(j => sg.children[j].style.setProperty("--sh", at(j) - 140 + "ms"));
  p.rays.forEach(([a, b]) => { const el = sdRay(sg, a, b, "why"); if (move) sdGrow(el, SD_AT(a)[0] === SD_AT(b)[0], 260, at(a)); });
  p.out.forEach(([j, by]) => sg.children[j].style.setProperty("--sh", at(by) + 170 + "ms"));
  if (!p.one && p.unit.length > 1) sdRay(sg, p.unit[0], p.unit[8], "unit");
  return 160 + p.by.length * (p.one ? 70 : 170) + 330;
}
