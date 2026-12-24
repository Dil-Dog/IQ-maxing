/* ABOUT THIS FILE
   Sudoku: why the number you just placed is wrong, in words. It stands on a strip between the board and the keys (.sdsay, sudoku-lock.css) as long as the wrong cell is picked.
   Its place is always kept free, so no key ever moves under a finger.
   A part of sudoku.js.
*/
// where the wrong number d in cell at already stands: "5 is in this box and row"
function sdWhy(d, at, cells) {
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3), on = f => cells.some(i => f(i) === f(at));
  const w = [on(box) && "box", on(i => Math.floor(i / 9)) && "row", on(i => i % 9) && "column"].filter(Boolean);
  return !w.length ? `${d} is wrong here` : w.length > 2 ? `${d} is already in this box, row and column` : `${d} is already in this ${w.join(" and ")}`;
}
