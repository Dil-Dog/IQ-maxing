/* ABOUT THIS FILE
   Leaderboard > Today's Six: the one key under the podium that says how to move up. A part of leaderboard.js, which lists it.
     nextStep(list, picks)  the game to play now: one of today's six you haven't played (it counts as last), else the game where the
                            next player up is ahead of you by the least: what it takes to pass them there, then both scores. "" when nobody is ahead of you.
     passGap(g, mine, theirs)  "5 more points"; "Beat 0:34" where a difference reads badly
   Leaderboard clicks on [data-play] are handled in leaderboard.js.
*/
  function passGap(g, mine, theirs) {
    const d = Math.abs(theirs - mine) + 1, out = /\/\d+$/.test(tileFmt(g, theirs)) ? "right" : { pts: "points", correct: "right" }[tileUnit(g, theirs)] || tileUnit(g, theirs);
    if (g.id === "nback" || !out || !Number.isInteger(d)) return `Beat ${tileFmt(g, theirs)}`;
    return `${d} ${g.dir === "lo" ? "fewer" : "more"} ${d === 1 ? out.replace(/s$/, "") : out}`;
  }
  const PLAY_ARW = `<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;
  function nextStep(list, picks) {
    if (!me()) return "";
    const p = list.find(x => x.me), key = (g, small, line, big) => `<button type="button" class="lbstep${big ? " lbgap" : ""}" data-play="${g.id}">${rowArt(g.id)}<span>${small && `<small>${small}</small>`}<b>${big || g.name}</b><small>${line}</small></span>${PLAY_ARW}</button>`;
    if (!p || !p.done) { const g = picks.find(x => !playedToday(x.id)) || picks[0]; return key(g, "Get on today's board", "Any one of the six puts you on it"); }
    const next = list.filter(x => x.done && x.rank < p.rank).pop(), left = picks.findIndex((g, i) => !p.g[i]);
    if (left >= 0) return key(picks[left], next ? `To catch ${esc(next.name)}` : "To stay ahead", "Not played yet, so it counts as last");
    if (!next) return "";
    const by = picks.map((g, i) => ({ g, a: p.g[i], b: next.g[i] })).filter(x => x.b && x.a.game === x.b.game && x.b.place < x.a.place)
      .map(x => ({ ...x, d: Math.abs(x.a.best - x.b.best) / Math.max(1e-6, Math.abs(x.a.best), Math.abs(x.b.best)) })).sort((x, y) => x.d - y.d)[0];
    return by ? key(by.g, "", `to pass ${esc(next.name)} in ${by.g.name}. You ${esc(shortNum(by.a.game, by.a.best))}, ${esc(next.name)} ${esc(shortNum(by.b.game, by.b.best))}`, esc(passGap(by.g, by.a.best, by.b.best))) : "";
  }
