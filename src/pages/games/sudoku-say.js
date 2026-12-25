/* ABOUT THIS FILE
   Sudoku: why the number you just placed is wrong, in words. It stands on a strip between the board and the keys (.sdsay, sudoku-lock.css) as long as the wrong cell is picked.
   Its place is always kept free, so no key ever moves under a finger.
   sdNews(): what a right number has just finished; it stands there for SD_NEWS ms or until the next number, and never comes back.
   sdEnd(): the last thing it says, how many of the numbers the player found.
   A part of sudoku.js.
*/
// where the wrong number d in cell at already stands: "5 is in this box and row". Where it breaks no rule it says so, as the player has looked and found nothing
function sdWhy(d, at, cells) {
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3), on = f => cells.some(i => f(i) === f(at));
  const w = [on(box) && "box", on(i => Math.floor(i / 9)) && "row", on(i => i % 9) && "column"].filter(Boolean);
  return !w.length ? `${d} fits the rules, but not this puzzle` : w.length > 2 ? `${d} is already in this box, row and column` : `${d} is already in this ${w.join(" and ")}`;
}
function sdNews(val, sol, i) {
  const [r, c, b] = SD_AT(i), done = (k, n) => SD_UNIT(k, n).every(j => val[j] === sol[j]), d = sol[i], boxes = [...Array(9).keys()].filter(n => done(2, n)).length;
  const w = [done(2, b) && "Box", done(0, r) && "Row " + (r + 1), done(1, c) && "Column " + (c + 1)].filter(Boolean), all = val.filter((v, j) => v === d && sol[j] === d).length > 8;
  return w.length ? w.map((x, k) => k ? x.toLowerCase() : x).join(" and ") + " done" + (done(2, b) ? `, ${boxes} of 9` : "") : all ? `All nine ${d}s placed` : "";
}
const SD_NEWS = 1500;
const sdEnd = n => n ? `Solved, ${n} number${n === 1 ? "" : "s"} by you` : "Solved";
