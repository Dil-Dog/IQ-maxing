/* ABOUT THIS FILE
   Sudoku's display between the board and the keys (tall phones): the picked cell. A small window shows the number in it, then the tiles of that number still to
   place and the word left, or "All placed". A wrong number names every place where it already stands (clashWhere). It says nothing the board does not show, and no help you did not ask for.
   sdSay(pad) puts it in and gives back the function that draw() calls. Look: themes/lab/screens/sudoku-say.css. A part of sudoku.js.
*/
// where the wrong number in cell at already stands: "box", "box and row", "box, row and column" ("" when nothing clashes)
function clashWhere(at, cells) {
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3), on = f => cells.some(i => f(i) === f(at));
  const w = [on(box) && "box", on(i => Math.floor(i / 9)) && "row", on(i => i % 9) && "column"].filter(Boolean);
  return w.length > 2 ? "box, row and column" : w.join(" and ");
}
function sdSay(pad) {
  const el = document.createElement("div"); el.className = "sdsay"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<i></i><b></b><span></span>"; pad.prepend(el);
  const [win, words, place] = el.children, put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  // at = the picked cell (-1: solved), d = the number in it, ok = it is right, notes = pencil marks are on, where = what a wrong number clashes with
  return (at, d, ok, notes, where) => {
    const left = d ? +$(`[data-d="${d}"]`, pad).dataset.left : 0;
    el.className = "sdsay" + (at < 0 ? " all" : !d ? " open" : ok ? " in" : " no");
    put(win, d ? String(d) : ""); if (ok && left) { if (place.children.length !== left + 1 || place.textContent[0] !== String(d)) place.innerHTML = `<em>${d}</em>`.repeat(left) + "<small>left</small>"; } else put(place, "");
    put(words, at < 0 ? "Solved" : !d ? (notes ? "Pencil it in" : "Pick a number") : !ok ? where ? where.length > 14 ? `${d} is in this ${where}` : `${d} is already in this ${where}` : `Not a${d === 8 ? "n" : ""} ${d}` : left ? "" : "All placed");
  };
}
