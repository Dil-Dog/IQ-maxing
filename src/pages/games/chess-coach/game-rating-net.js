/* ABOUT THIS FILE
   Chess Coach game rating, part 2: "which moves you chose". For every move of a finished game it asks the bots'
   human move networks (human-net/, one per Lichess rating band) how likely a player of each band was to pick
   exactly that move. A game full of moves that 2000 players pick, and 800 players rarely do, played like a 2000.
   Returns, per move, the log-chance under each band in CC_GR.bands (null for book moves), or null if the networks
   can't load (offline before they were ever downloaded). game-rating.js turns this into a rating.
*/
async function ccGrNetScores(movs, cls, live) {
  let nets;
  try { nets = await Promise.all(CC_GR.bands.map(b => hmNet(b))); } catch (e) { return null; }
  const g = new Chess(), out = []; let last = null;
  for (let i = 0; i < movs.length; i++) {
    if (live && !live()) return null;
    const u = movs[i];
    if (cls[i] === "book") out.push(null);
    else {
      const vb = g.moves({ verbose: true }), black = g.turn() === "b", x = hmPlanes(g, last), k = vb.findIndex(m => ccUci(m) === u);
      out.push(k < 0 ? null : nets.map(net => {
        const y = hmForward(net, x), lg = vb.map(m => y[hmIndex(m, black)]), mx = Math.max(...lg);
        return Math.round((lg[k] - mx - Math.log(lg.reduce((s, v) => s + Math.exp(v - mx), 0))) * 1000) / 1000;
      }));
      await new Promise(r => setTimeout(r, 0)); // let the page breathe between moves (about 0.2 s of work each)
    }
    last = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
    if (!last) break;
  }
  return out;
}
