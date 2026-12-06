/* ABOUT THIS FILE
   Chess Coach: the "game rating" in a game review, like chess.com's Game Review.
   It estimates the rating each side played at in one game, from how much each move lost.

   How: for every non-book move we know three things about the position (who was better, how far into
   the game, and whether the other side had just slipped) and how many win-% points the move lost.
   CC_GR (game-rating-model.js) says how often Lichess rapid players of each rating lose that much in
   that kind of position (fitted on 68,000 real rated rapid games with Stockfish evals, November 2026).
   Part 2 (game-rating-net.js) adds which moves were chosen, scored by the human move networks.
   The rating comes from this game's moves only, never from the rating you came in with (Dylan, v162):
   we add up the evidence over a grid of ratings, start from how common each rating is on Lichess, and
   stretch the result (CC_GR.stretch) so that on real games it lands near the player's true level.
   The app's quick engine scores losses a little differently from Lichess's deep analysis, so CC_GR.map
   first turns our loss into the Lichess-equivalent (fitted on 180 games analysed both ways).
*/
const ccGrBin = (edges, x) => { let k = 0; while (k < edges.length && x > edges[k]) k++; return k; };
// Lichess-equivalent loss for one of our losses: straight lines between the map's points
function ccGrMap(L) {
  const m = CC_GR.map;
  if (L <= m[0][0]) return m[0][1];
  for (let k = 1; k < m.length; k++) if (L <= m[k][0]) { const [a, b] = m[k - 1], [c, d] = m[k]; return b + (d - b) * (L - a) / (c - a); }
  return m[m.length - 1][1] + (L - m[m.length - 1][0]);
}
// log-chance of each loss class at rating r in context cx
function ccGrLogp(cx, r) {
  const z = (Math.max(400, Math.min(2600, r)) - 1500) / 500, w = CC_GR.w[cx], lg = [0];
  for (let j = 0; j < w.length; j += 3) lg.push(w[j] + w[j + 1] * z + w[j + 2] * z * z);
  const mx = Math.max(...lg), s = lg.reduce((t, x) => t + Math.exp(x - mx), 0);
  return lg.map(x => x - mx - Math.log(s));
}
// log-chance of the played moves under rating r, from the band networks' scores (straight lines between bands)
function ccGrNetLL(net, side, r) {
  const B = CC_GR.bands, x = Math.max(B[0], Math.min(B[B.length - 1], r));
  let k = 0; while (k < B.length - 2 && x > B[k + 1]) k++;
  const t = (x - B[k]) / (B[k + 1] - B[k]); let ll = 0;
  for (let i = side === "w" ? 0 : 1; i < net.length; i += 2) if (net[i]) ll += (1 - t) * net[i][k] + t * net[i][k + 1];
  return ll;
}
// R = the review's analysis (loss, cls, sc); side "w" or "b"; net = ccGrNetScores result (or null: mistakes only)
function ccGameRating(R, side, net) {
  const n = R.loss.length, moves = [];
  for (let i = side === "w" ? 0 : 1; i < n; i += 2) {
    if (R.cls[i] === "book" || R.sc[i] == null) continue;
    const wB = ccWin(ccCp(R.sc[i])), L = ccGrMap(R.loss[i]), prev = i > 0 ? ccGrMap(R.loss[i - 1]) : 0;
    const cx = (ccGrBin(CC_GR.wb, wB) * 3 + ccGrBin(CC_GR.pb, i)) * 3 + ccGrBin(CC_GR.qb, prev);
    moves.push([cx, ccGrBin(CC_GR.lb, L)]);
  }
  if (moves.length < 6) return null; // too short to say anything
  const M = net ? CC_GR.both : CC_GR.lossOnly, grid = [], post = [];
  for (let r = 100; r <= 3200; r += 25) grid.push(r);
  for (const r of grid) {
    let ll = 0; for (const [cx, lc] of moves) ll += ccGrLogp(cx, r)[lc];
    post.push(M.tLoss * ll + (net ? M.tNet * ccGrNetLL(net, side, r) : 0) - 0.5 * Math.pow((r - CC_GR.pm) / CC_GR.ps, 2));
  }
  const mx = Math.max(...post), p = post.map(x => Math.exp(x - mx)), s = p.reduce((a, b) => a + b, 0);
  const est = p.reduce((a, x, k) => a + x * grid[k], 0) / s, out = CC_GR.pm + (est - CC_GR.pm) * M.stretch;
  return Math.round(Math.max(100, Math.min(3200, out)) / 5) * 5;
}
