/* ABOUT THIS FILE
   What each Today tile says under its game: today's score once it is played, else the best score, else New.
*/
/* a score short enough for a tile: no units, and no accuracy on N-Back */
const tileFmt = (g, v) => g.fmt(v).split(" · ")[0].replace(/ (pts|correct|steps|digits|moves)$/, "");
/* the newest round played today in any of the game's modes: { v: score, best: beats every earlier round of that mode } */
function todayRound(g) {
  const t = todayKey(); let last = null;
  for (const [key, st] of Object.entries(S().stats)) {
    if (!dayKeyOk(g.id, key) || !st.hist.length) continue;
    const e = st.hist[st.hist.length - 1];
    if (!e[2] && todayKey(new Date(e[0])) === t && (!last || e[0] > last.at)) last = { at: e[0], v: e[1], key, hist: st.hist, top: st.best };
  }
  if (!last) return null;
  const before = last.hist.slice(0, -1);
  return { v: last.v, top: last.top, key: last.key, hist: last.hist, best: before.length > 0 && before.every(e => betterScore(last.key, last.v, histBest(e), g.dir)) };
}
/* all six done: which of them was the day's best round, judged only against that game's own last 20 rounds before it (8 at least).
   { id, line } or null when no round beat half of them */
function bestToday(picks) {
  let top = null;
  for (const g of picks) {
    const r = todayRound(g); if (!r) continue;
    const prev = r.hist.slice(0, -1).filter(e => !e[2]).slice(-20); if (prev.length < 8) continue;
    const beat = prev.filter(e => betterScore(r.key, r.v, e[1], g.dir)).length, share = (r.best ? 2 : 0) + beat / prev.length;
    if (share >= .5 && (!top || share > top.share)) top = { id: g.id, share, line: r.best ? "New personal best" : `Beat ${beat} of your last ${prev.length} rounds` };
  }
  return top;
}
/* the lines of one tile; `all` = all six are done, so there is room for the best score too; `top` = the day's best round */
function tileStat(g, next, all, top) {
  const r = playedToday(g.id) ? todayRound(g) : null;
  if (r) return `<span class="pst"><i>Today </i><em>${tileFmt(g, r.v)}</em></span>` + (all ? `<span class="pbest${r.best ? " nb" : ""}">${top ? top.line : r.best ? "New best" : `Best ${tileFmt(g, r.top)}`}</span>` : "");
  // Mate Finder opens Puzzle Rush from Today, so its best is the best rush
  const st = S().stats[g.id === "mate" ? "mate.rush" : statKey(g.id, modeOf(g))];
  if (st && st.best != null) return `<span class="pst">Best ${tileFmt(g, st.best)}</span>`;
  return `<span class="pst new">${next ? "Not played yet" : "New"}</span>`;
}
