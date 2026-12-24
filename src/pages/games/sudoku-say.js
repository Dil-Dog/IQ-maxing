/* ABOUT THIS FILE
   Sudoku's display between the board and the keys (tall phones): the picked cell. A small window shows the number in it, beside it how many of
   that number are still to place, and at the end the cell's row and column. It says nothing the board does not show.
   sdSay(pad) puts it in and gives back the function that draw() calls. Look: themes/lab/screens/sudoku-say.css. A part of sudoku.js.
*/
function sdSay(pad) {
  const el = document.createElement("div"); el.className = "sdsay"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<i></i><b></b><span></span>"; pad.prepend(el);
  const [win, words, place] = el.children, put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  // at = the picked cell (-1: solved), d = the number in it, ok = it is right, notes = pencil marks are on
  return (at, d, ok, notes) => {
    const left = d ? +$(`[data-d="${d}"]`, pad).dataset.left : 0;
    el.className = "sdsay" + (at < 0 ? " all" : !d ? " open" : ok ? "" : " no");
    put(win, d ? String(d) : ""); put(place, at < 0 ? "" : `Row ${Math.floor(at / 9) + 1}, column ${at % 9 + 1}`);
    put(words, at < 0 ? "Solved" : !d ? (notes ? "Pencil it in" : "Pick a number") : !ok ? "Wrong number" : left ? `${left} left to place` : "All nine placed");
  };
}
