/* ABOUT THIS FILE
   Mate Finder, what lies in the case under the board. mateMoves(): a row of squares, light for your moves and dark for the answers; the piece that was played
   stands on its square with the name of the square it went to. An empty one says only "Move 2" or whose answer comes there (in a mate in three a small pale pawn of that color), so it never tells more than "mate in 2" does.
   mateRun(): the row of Puzzle Rush, three large places: the last two puzzles of this run and the next one. mateLife(): one of the three lives. Listed by mate-finder.js. Looks: themes/lab/screens/mate-moves.css and mate-rush.css.
*/
// puts the line at the top of the rail. show(played, n, now, bad): played = the moves so far as chess.js gives them, n = mate in how many,
// now = the place that is waited for (or -1), bad = the place with a move that did not work (or -1), side = your color ("w" or "b")
function mateMoves(rail) {
  const el = document.createElement("div"); el.className = "mtplies"; el.innerHTML = `<div class="mtrow"></div>`; rail.prepend(el); const row = $(".mtrow", el);
  return (played, n, now, bad, side) => {
    const N = 2 * n - 1; el.dataset.n = n; while (row.children.length > N) row.lastChild.remove(); while (row.children.length < N) row.append(document.createElement("i"));
    [...row.children].forEach((i, k) => {
      const m = played[k], word = m && m.san.replace(/^[KQRBN]/, "");
      const cls = [k % 2 ? "re" : "you", m ? "in" : "", m && m.color === "b" ? "bk" : "", k === now ? "now" : "", k === bad ? "bad" : "", m && /#/.test(m.san) ? "won" : "", m && word.length > 4 ? "long" : ""].filter(Boolean).join(" ");
      const html = m ? `<svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[m.color + m.piece]}</svg><b aria-label="${m.san}">${word}</b>` : N === 5 && k % 2 ? `<svg class="who" viewBox="0 0 45 45" role="img" aria-label="${side === "w" ? "Black" : "White"} answers">${PSVG[(side === "w" ? "b" : "w") + "p"]}</svg>` : "";
      i.dataset.k = k / 2 + 1; i.dataset.w = k % 2 ? (side === "w" ? "Black" : "White") : `Move ${k / 2 + 1}`; if (i.className !== cls) i.className = cls; if (i._h !== html) i.innerHTML = i._h = html;
    });
  };
}
// the row: show([true, false, ...]) = every puzzle of the run, solved or missed. A solved one is the mated king lying on green, a missed one a red place with an X. When all three are full the oldest leaves
function mateRun(rail) {
  const el = document.createElement("div"), king = `<svg viewBox="7 3 31 39" aria-hidden="true">${PSVG.wk}</svg>`, place = `<u></u>`; el.className = "mtrun"; el.setAttribute("role", "img"); rail.prepend(el); let was = 0;
  el.innerHTML = place.repeat(3); // the empty places: only the round mark a king stands on
  return log => {
    el.setAttribute("aria-label", `${log.filter(Boolean).length} solved, ${log.filter(x => !x).length} missed`);
    $$(".new", el).forEach(x => x.classList.remove("new"));
    for (; was < log.length; was++) { const u = $("u", el); u.insertAdjacentHTML("beforebegin", `<i class="${log[was] ? "on" : "no"} new">${king}</i>`); u.remove(); if (!$("u", el)) { el.firstChild.remove(); el.insertAdjacentHTML("beforeend", place); } }
  };
}
// a life: your king, white on the dark case and black on the pale page; lost, he lies down
const mateLife = lost => `<i class="${lost ? "x" : ""}">${["wh", "bl"].map(c => `<svg class="${c}" viewBox="7 1 31 42" aria-hidden="true">${PSVG[c[0] + "k"]}</svg>`).join("")}</i>`;
