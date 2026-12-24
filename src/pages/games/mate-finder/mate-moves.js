/* ABOUT THIS FILE
   Mate Finder, what lies in the case under the board. mateMoves(): the sockets of this solution, one for each of your moves and each answer; the piece that was played
   drops into its socket with the square it went to. An empty socket holds only its name, so it never tells more than "mate in 2" does.
   mateRun(): the shelf of Puzzle Rush, one place for every puzzle of this run. Listed by mate-finder.js. Looks: themes/lab/screens/mate-moves.css and mate-rush.css.
*/
// puts the row at the top of the rail. show(played, n, now, bad): played = the moves so far as chess.js gives them, n = mate in how many,
// now = the socket that is waited for (or -1), bad = the socket with a move that did not work (or -1). A socket takes the color of the square the piece stands on
function mateMoves(rail) {
  const el = document.createElement("div"); el.className = "mtplies"; rail.prepend(el);
  return (played, n, now, bad) => {
    const N = 2 * n - 1; el.dataset.n = n; while (el.children.length > N) el.lastChild.remove(); while (el.children.length < N) el.append(document.createElement("i"));
    [...el.children].forEach((i, k) => {
      const m = played[k], dark = m && (m.to.charCodeAt(0) + +m.to[1]) % 2 === 0, word = m && m.san.replace(/^[KQRBN]/, "");
      const cls = [k % 2 ? "re" : "you", m ? "in" : "", dark ? "dk" : "", k === now ? "now" : "", k === bad ? "bad" : "", m && /#/.test(m.san) ? "won" : "", m && word.length > 4 ? "long" : ""].filter(Boolean).join(" ");
      const html = m ? `<svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[m.color + m.piece]}</svg><b aria-label="${m.san}">${word}</b>` : `<small>${k === N - 1 ? "Mate" : k % 2 ? "Reply" : `Move ${k / 2 + 1}`}</small>`;
      if (i.className !== cls) i.className = cls; if (i._h !== html) i.innerHTML = i._h = html;
    });
  };
}
// the shelf: show([true, false, ...]) = every puzzle of the run, solved or missed. A solved one is the mated king lying on green, a missed one a red place with an X. The newest are kept in view
function mateRun(rail) {
  const h = rail.clientHeight, n = h && h < 76 ? 10 : h < 150 ? 20 : 24, el = document.createElement("div"); el.className = "mtrun"; el.dataset.n = n; rail.prepend(el);
  el.innerHTML = "<i></i>".repeat(n);
  return log => {
    const l = log.slice(-n); el.setAttribute("role", "img"); el.setAttribute("aria-label", `${log.filter(Boolean).length} solved, ${log.filter(x => !x).length} missed`);
    [...el.children].forEach((i, k) => { const c = l[k] === undefined ? "" : l[k] ? "on" : "no"; if (i.className === c) return; i.className = c; i.innerHTML = c ? `<svg viewBox="7 3 31 39" aria-hidden="true">${PSVG.wk}</svg>` : ""; });
  };
}
