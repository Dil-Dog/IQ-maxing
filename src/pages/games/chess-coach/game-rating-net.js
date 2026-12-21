/* ABOUT THIS FILE
   Chess Coach game rating, part 2: "which moves you chose". For every move of a finished game it asks the bots'
   human move network (human-net/hm-one.js) how likely players of several ratings were to pick exactly that move.
   A game full of moves that 2000 players pick, and 800 players rarely do, played like a 2000.
   It is one network that is told the rating, so its answers change smoothly from rating to rating. (Until v176 six separate
   networks were compared here; they disagreed almost at random, which made one game's rating swing by hundreds of points.)
   Returns, per move, the log-chance at each rating in CC_GR.bands (null for book moves), or null if the network
   can't load (offline before it was ever downloaded). game-rating.js turns this into a rating.
*/
async function ccGrNetScores(movs, cls, live) {
  try { await hm1Load(); } catch (e) { return null; }
  const g = new Chess(), out = []; let last = null;
  for (let i = 0; i < movs.length; i++) {
    if (live && !live()) return null;
    const u = movs[i];
    if (cls[i] === "book") out.push(null);
    else {
      const vb = g.moves({ verbose: true }), black = g.turn() === "b", x = hmPlanes(g, last), k = vb.findIndex(m => ccUci(m) === u), left = hmUsualClock(i);
      out.push(k < 0 ? null : await Promise.all(CC_GR.bands.map(r => hm1Run(x, hmCond(r, r, left, left, 600, 0, i)).then(y => Math.round(hmLogChances(y, vb, black)[k] * 1000) / 1000))));
    }
    last = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
    if (!last) break;
  }
  return out;
}
