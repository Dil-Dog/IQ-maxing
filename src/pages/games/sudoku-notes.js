/* ABOUT THIS FILE
   Sudoku: the pencil notes of one square share it: the fewer there are, the larger they stand. One alone in the upper left (in the middle it looked like a placed number), two side by side, three to six in two rows, more in three rows, always in order.
   hit: the number a hint has just proved for this square (0: none); its note turns solid. Looks: themes/lab/screens/sudoku-notes.css. A part of sudoku.js.
*/
function sdNotes(set, hit) {
  const L = [...set].sort(), size = L.length < 3 ? L.length : L.length < 5 ? 4 : L.length < 7 ? 6 : 9;
  return `<div class="notes n${size}">${L.map(d => `<span${d === hit ? ` class="hit"` : ""}>${d}</span>`).join("")}</div>`;
}
