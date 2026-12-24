/* ABOUT THIS FILE
   Mate Finder: the row under the board where this solution is written down, move by move: a tile for each of your moves and each answer. A tile is an empty
   well until the move has been played, so it never tells more than "mate in 2" does. Listed by mate-finder.js. Looks: themes/lab/screens/mate-moves.css.
*/
// puts the row at the top of the rail. show(played, n, now, bad): played = the moves so far as chess.js gives them, n = mate in how many,
// now = the tile that is waited for (or -1), bad = the tile with a move that did not work (or -1)
function mateMoves(rail) {
  const el = document.createElement("div"); el.className = "mtplies"; rail.prepend(el); let was = ""; // the letter of the piece shows only where its picture has no room
  return (played, n, now, bad) => {
    const N = 2 * n - 1, html = Array.from({ length: N }, (_, k) => {
      const m = played[k], end = k === N - 1, cls = [k % 2 ? "re" : "you", m ? "in" : "", k === now ? "now" : "", k === bad ? "bad" : "", m && /#/.test(m.san) ? "won" : ""].join(" ").trim();
      return `<i class="${cls}">${m ? `<svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[m.color + m.piece]}</svg><b>${m.san.replace(/^[KQRBN]/, "<em>$&</em>")}</b>` : `<small>${end ? "Mate" : k % 2 ? "Reply" : `Move ${k / 2 + 1}`}</small>`}</i>`;
    }).join("");
    if (html === was) return; was = html; el.innerHTML = html; el.dataset.n = n;
  };
}
