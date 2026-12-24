/* ABOUT THIS FILE
   Mate Finder, what lies in the case under the board. mateMoves(): which move this is, and a row of squares, light for your moves and dark for the answers; the piece that was played
   stands on its square with the name of the square it went to. An empty one shows only the number of your move, so it never tells more than "mate in 2" does.
   mateRun(): the row of Puzzle Rush, which grows by one with every puzzle of this run. mateLife(): one of the three lives. Listed by mate-finder.js. Looks: themes/lab/screens/mate-moves.css and mate-rush.css.
*/
// puts the line at the top of the rail. show(played, n, now, bad): played = the moves so far as chess.js gives them, n = mate in how many,
// now = the place that is waited for (or -1), bad = the place with a move that did not work (or -1), at = which of your moves this is
function mateMoves(rail) {
  const el = document.createElement("div"); el.className = "mtplies"; el.innerHTML = `<span class="mtsay">Move<b></b></span><div class="mtrow"></div>`; rail.prepend(el); const say = $("b", el), row = $(".mtrow", el);
  return (played, n, now, bad, at) => {
    const N = 2 * n - 1; el.dataset.n = n; say.textContent = `${at} of ${n}`; while (row.children.length > N) row.lastChild.remove(); while (row.children.length < N) row.append(document.createElement("i"));
    [...row.children].forEach((i, k) => {
      const m = played[k], word = m && m.san.replace(/^[KQRBN]/, "");
      const cls = [k % 2 ? "re" : "you", m ? "in" : "", m && m.color === "b" ? "bk" : "", k === now ? "now" : "", k === bad ? "bad" : "", m && /#/.test(m.san) ? "won" : "", m && word.length > 4 ? "long" : ""].filter(Boolean).join(" ");
      const html = m ? `<svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[m.color + m.piece]}</svg><b aria-label="${m.san}">${word}</b>` : "";
      i.dataset.k = k / 2 + 1; if (i.className !== cls) i.className = cls; if (i._h !== html) i.innerHTML = i._h = html;
    });
  };
}
// the row: show([true, false, ...]) = every puzzle of the run, solved or missed. A solved one is the mated king lying on green, a missed one a red place with an X. The newest are kept in view
function mateRun(rail) {
  const el = document.createElement("div"); el.className = "mtrun"; el.setAttribute("role", "img"); rail.prepend(el); let was = 0;
  return log => {
    el.setAttribute("aria-label", `${log.filter(Boolean).length} solved, ${log.filter(x => !x).length} missed`);
    for (; was < log.length; was++) { el.insertAdjacentHTML("beforeend", `<i class="${log[was] ? "on" : "no"}"><svg viewBox="7 3 31 39" aria-hidden="true">${PSVG.wk}</svg></i>`); if (el.children.length > 9) el.firstChild.remove(); }
  };
}
// a life: your king, white on the dark case and black on the pale page; lost, he lies down
const mateLife = lost => `<i class="${lost ? "x" : ""}">${["wh", "bl"].map(c => `<svg class="${c}" viewBox="7 1 31 42" aria-hidden="true">${PSVG[c[0] + "k"]}</svg>`).join("")}</i>`;
