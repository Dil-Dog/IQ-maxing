/* ABOUT THIS FILE
   Sudoku: why the number you just placed is wrong, in words. It stands on a strip between the board and the keys (.sdsay, sudoku-lock.css) as long as the wrong cell is picked.
   sdMakeRoom(): the keys glide down a little to make room for it, and back.
   A part of sudoku.js.
*/
// where the wrong number d in cell at already stands: "5 is in this box and row"
function sdWhy(d, at, cells) {
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3), on = f => cells.some(i => f(i) === f(at));
  const w = [on(box) && "box", on(i => Math.floor(i / 9)) && "row", on(i => i % 9) && "column"].filter(Boolean);
  return !w.length ? `${d} is wrong here` : w.length > 2 ? `${d} is already in this box, row and column` : `${d} is already in this ${w.join(" and ")}`;
}
// pad = the keys, on = the strip has something to say: the class moves the keys (sudoku-lock.css), and each one glides from where it was
function sdMakeRoom(pad, on) {
  if (pad.classList.contains("told") === on) return;
  const keys = $$("button", pad), was = keys.map(b => b.offsetTop); pad.classList.toggle("told", on); if (!FX.ok()) return;
  keys.forEach((b, i) => { const d = was[i] - b.offsetTop; if (d) FX.a(b, [{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 140, easing: "ease-out" }); });
}
