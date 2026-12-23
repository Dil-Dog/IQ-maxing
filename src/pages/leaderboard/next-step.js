/* ABOUT THIS FILE
   Leaderboard > Today's Six: the one key under the podium that says how to move up. A part of leaderboard.js, which lists it.
     nextStep(list, picks)  the game to play now: one of today's six you haven't played (it counts as last), else the game where the
                            next player up is ahead of you by the least, with both scores. "" when nobody is ahead of you.
   Leaderboard clicks on [data-play] are handled in leaderboard.js.
*/
  function nextStep(list, picks) {
    if (!me()) return "";
    const p = list.find(x => x.me), key = (g, small, line) => `<button type="button" class="lbstep" data-play="${g.id}">${rowArt(g.id)}<span><small>${small}</small><b>${g.name}</b><small>${line}</small></span>${PLAY_ARW}</button>`;
    if (!p || !p.done) { const g = picks.find(x => !playedToday(x.id)) || picks[0]; return key(g, "Get on today's board", "Any one of the six puts you on it"); }
    const next = list.filter(x => x.done && x.rank < p.rank).pop(), left = picks.findIndex((g, i) => !p.g[i]);
    if (left >= 0) return key(picks[left], next ? `To catch ${esc(next.name)}` : "To stay ahead", "Not played yet, so it counts as last");
    if (!next) return "";
    const by = picks.map((g, i) => ({ g, a: p.g[i], b: next.g[i] })).filter(x => x.b && x.a.game === x.b.game && x.b.place < x.a.place)
      .map(x => ({ ...x, d: Math.abs(x.a.best - x.b.best) / Math.max(1e-6, Math.abs(x.a.best), Math.abs(x.b.best)) })).sort((x, y) => x.d - y.d)[0];
    return by ? key(by.g, `To catch ${esc(next.name)}`, `You ${esc(shortNum(by.a.game, by.a.best))}, ${esc(next.name)} ${esc(shortNum(by.b.game, by.b.best))}`) : "";
  }
