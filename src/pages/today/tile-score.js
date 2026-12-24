/* ABOUT THIS FILE
   What each Today tile says under its game: today's score once it is played, else the best score, else New.
*/
/* a score short enough for a tile: no units, and no accuracy on N-Back */
const tileFmt = (g, v) => g.fmt(v).split(" · ")[0].replace(/ (pts|correct|squares|digits|moves)$/, "");
/* the word after the number: "13 solved", "60 pts"; "" for scores that explain themselves (10/12, 3-back, 0:42, 25.0s) */
const tileUnit = (g, v) => g.id === "mate" ? "solved" : (g.fmt(v).match(/ (pts|correct|squares|digits|moves)$/) || ["", ""])[1];
/* the two apart for a tile that sets the number large: ["13", "solved"], ["3", "back"], ["10/12", ""]; Greek keeps "3-back" whole and the other units off */
const tileParts = (g, v) => { const t = tileFmt(g, v), m = /^(\d+)-(back)$/.exec(t); return S().skin === "greek" ? [t, ""] : m ? [m[1], m[2]] : [t, tileUnit(g, v)]; };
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
   { id, line, n, beat } or null when no round beat half of them */
function bestToday(picks) {
  let top = null;
  for (const g of picks) {
    const r = todayRound(g); if (!r) continue;
    const prev = r.hist.slice(0, -1).filter(e => !e[2]).slice(-20); if (prev.length < 8) continue;
    const beat = prev.filter(e => betterScore(r.key, r.v, e[1], g.dir)).length, share = (r.best ? 2 : 0) + beat / prev.length;
    if (share >= .5 && (!top || share > top.share)) top = { id: g.id, share, n: prev.length, beat, line: r.best ? "New personal best" : `Beat ${beat} of your last ${prev.length} rounds` };
  }
  return top;
}
/* today's round against your usual range: 1 above, 0 inside, -1 below, null while there is no range. The same test as the headline on its results screen (usualRange() in pages/games/results-page.js); a new best is above */
function usualSide(g) {
  const r = todayRound(g); if (!r) return null;
  if (r.best) return 1;
  const u = usualRange(g, r.hist.slice(0, -1), r.v); return u.ready ? u.verdict : null;
}
const beatsUsual = g => usualSide(g) === 1;
/* how many of the six were above */
const beatUsual = picks => picks.filter(beatsUsual).length;
/* the mark for it (Lab, all six done): a green arrow on a tile whose round was above usual, and beside the count. Usual and below get none: a mark there read as a delete button */
const UP_MARK = `<span class="upm" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 9.6V2.6M2.9 5.6 6 2.5l3.1 3.1"/></svg></span>`;
const SIDE_SAY = { 1: ", above your usual", 0: ", in your usual range", "-1": ", below your usual" };
/* one tick for each earlier round, lit for the ones today's round beat */
const beatTicks = top => `<span class="beat" aria-hidden="true">${Array.from({ length: top.n }, (_, i) => `<i${i < top.beat ? ' class="on"' : ""}></i>`).join("")}</span>`;
/* all six done, something optional: Trial 01 if it is open and not cleared, else a game not played today from the skill with the fewest rounds this week */
function oneMore() {
  const t = S().trials || {};
  if (t.g1open && !(t.g1 && t.g1.done)) return { tab: "trials", icon: "", title: "Trial 01 is open", why: "Six rounds in a row" };
  const n = c => weekPlays(id => (gameById(id) || {}).cat === c.k), c = CATS.slice().sort((a, b) => n(a) - n(b)).find(c => GAMES.some(g => g.cat === c.k && g.id !== "coach" && !playedToday(g.id)));
  if (!c) return null;
  const g = GAMES.filter(g => g.cat === c.k && g.id !== "coach" && !playedToday(g.id)).sort((a, b) => weekPlays(id => id === a.id) - weekPlays(id => id === b.id))[0], k = n(c);
  return { g: g.id, title: "One more? " + g.name, why: `${k} ${c.name} round${k === 1 ? "" : "s"} this week` };
}
/* the lines of one tile; `all` = all six are done, so there is room for the best score too; `top` = the day's best round */
function tileStat(g, next, all, top) {
  const r = playedToday(g.id) ? todayRound(g) : null;
  const [num, unit] = r ? tileParts(g, r.v) : [];
  if (r) return `<span class="pst"><i>Today </i><em data-len="${num.length}">${num}</em>${unit ? `<small>${unit}</small>` : ""}</span>` + (all ? `<span class="pbest${r.best ? " nb" : ""}">${top ? top.line : r.best ? "New best" : `Best ${tileFmt(g, r.top)}`}</span>${top ? beatTicks(top) : ""}` : "");
  // Mate Finder opens Puzzle Rush from Today, so its best is the best rush
  const st = S().stats[g.id === "mate" ? "mate.rush" : statKey(g.id, modeOf(g))];
  if (st && st.best != null) {
    // Lab: the best stands where a played tile has its score, as large, in gray
    if (S().skin !== "greek" && !next) { const [t, w] = tileParts(g, st.best); return `<span class="pst open"><em data-len="${t.length}">${t}</em><small>${w === "back" ? "-back " : ""}best</small></span>`; }
    const u = S().skin === "greek" ? "" : tileUnit(g, st.best); // a small tile has no room for "correct"
    return `<span class="pst">Best ${tileFmt(g, st.best)}${u && (next || u.length < 7) ? " " + u : ""}</span>`;
  }
  return `<span class="pst new">${next ? "Not played yet" : "New"}</span>`;
}
@include pages/today/tile-art.js
