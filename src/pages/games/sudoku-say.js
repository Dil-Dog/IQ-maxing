/* ABOUT THIS FILE
   Sudoku's display between the board and the keys (tall phones): the picked cell. A small window shows the number in it, at the other end of the display the tiles of
   that number still to place (no words: the tiles are the count), or, while the cell is empty, how many cells are open in its fullest box, row or column (openNear). A wrong number names what it
   clashes with (clashWhere). It says nothing the board does not show.
   sdSay(pad) puts it in and gives back the function that draw() calls. Look: themes/lab/screens/sudoku-say.css. A part of sudoku.js.
*/
// where the wrong number in cell at already stands: its box, row or column ("" when nothing clashes)
function clashWhere(at, cells) {
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3);
  return !cells.length ? "" : cells.some(i => box(i) === box(at)) ? "box" : cells.some(i => Math.floor(i / 9) === Math.floor(at / 9)) ? "row" : "column";
}
// open[i] = cell i still has to be filled: the box, row or column of the cell at that is nearest to done, in words
function openNear(at, open) {
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3), n = f => open.filter((o, i) => o && f(i) === f(at)).length;
  const [left, name] = [[n(box), "box"], [n(i => Math.floor(i / 9)), "row"], [n(i => i % 9), "column"]].reduce((a, b) => b[0] < a[0] ? b : a);
  return left === 1 ? `Last one in this ${name}` : `${left} open in this ${name}`;
}
function sdSay(pad) {
  const el = document.createElement("div"); el.className = "sdsay"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<i></i><b></b><span></span>"; pad.prepend(el);
  const [win, words, place] = el.children, put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  // at = the picked cell (-1: solved), d = the number in it, ok = it is right, notes = pencil marks are on, where = what a wrong number clashes with, near = openNear()
  return (at, d, ok, notes, where, near) => {
    const left = d ? +$(`[data-d="${d}"]`, pad).dataset.left : 0;
    el.className = "sdsay" + (at < 0 ? " all" : !d ? " open" : ok ? "" : " no");
    put(win, d ? String(d) : ""); if (ok && left) { if (place.children.length !== left || place.textContent[0] !== String(d)) place.innerHTML = `<em>${d}</em>`.repeat(left); } else put(place, near);
    put(words, at < 0 ? "Solved" : !d ? (notes ? "Pencil it in" : "Pick a number") : !ok ? where ? `${d} is already in this ${where}` : `Not a${d === 8 ? "n" : ""} ${d}` : left ? "" : "All nine placed");
  };
}
