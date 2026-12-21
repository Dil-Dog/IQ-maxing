/* ABOUT THIS FILE
   Chess Coach: the "game rating" in a game review, like chess.com's Game Review.
   It estimates the rating each side played at in one game, from how much each move lost.

   How: for every non-book move we know three things about the position (who was better, how far into
   the game, and whether the other side had just slipped) and how many win-% points the move lost.
   CC_GR (game-rating-model.js) says how often Lichess rapid players of each rating lose that much in
   that kind of position (fitted on 68,000 real rated rapid games with Stockfish evals, November 2026).
   Part 2 (game-rating-net.js) adds which moves were chosen, scored by the human move network.
   Part 3 is who won (Dylan, v176): a win says the winner probably played like the higher rating of the two, by the usual
   Elo winning chances. It is evidence, not a rule: a side that played better and threw it away can still rate higher.
   The rating comes from this game only, never from the rating you came in with (Dylan, v162):
   we add up the evidence over a grid of ratings, starting from how common each rating is on Lichess.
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
// log-chance of the played moves under rating r, from the human move network's scores (straight lines between ratings)
function ccGrNetLL(net, side, r) {
  const B = CC_GR.bands, x = Math.max(B[0], Math.min(B[B.length - 1], r));
  let k = 0; while (k < B.length - 2 && x > B[k + 1]) k++;
  const t = (x - B[k]) / (B[k + 1] - B[k]); let ll = 0;
  for (let i = side === "w" ? 0 : 1; i < net.length; i += 2) if (net[i]) ll += (1 - t) * net[i][k] + t * net[i][k + 1];
  return ll;
}
// how well each rating on the grid explains one side's moves (log scale), or null if there are too few moves to say anything
function ccGrSide(R, side, net, grid) {
  const n = R.loss.length, moves = [], M = net ? CC_GR.both : CC_GR.lossOnly;
  for (let i = side === "w" ? 0 : 1; i < n; i += 2) {
    if (R.cls[i] === "book" || R.sc[i] == null) continue;
    const wB = ccWin(ccCp(R.sc[i])), L = ccGrMap(R.loss[i]), prev = i > 0 ? ccGrMap(R.loss[i - 1]) : 0;
    const cx = (ccGrBin(CC_GR.wb, wB) * 3 + ccGrBin(CC_GR.pb, i)) * 3 + ccGrBin(CC_GR.qb, prev);
    moves.push([cx, ccGrBin(CC_GR.lb, L)]);
  }
  if (moves.length < 6) return null;
  return grid.map(r => {
    let ll = 0; for (const [cx, lc] of moves) ll += ccGrLogp(cx, r)[lc];
    return M.tLoss * ll + (net ? M.tNet * ccGrNetLL(net, side, r) : 0) - 0.5 * Math.pow((r - CC_GR.pm) / CC_GR.ps, 2);
  });
}
// R = the review's analysis (loss, cls, sc); net = ccGrNetScores result (or null: mistakes only); score = White's result
// (1 won, 0.5 drew, 0 lost). Returns { w, b }: the rating each side played at, or null for a side with too few moves.
function ccGameRatings(R, net, score) {
  const grid = []; for (let r = 100; r <= 3200; r += 25) grid.push(r);
  const lp = { w: ccGrSide(R, "w", net, grid), b: ccGrSide(R, "b", net, grid) }, K = grid.length;
  const M = net ? CC_GR.both : CC_GR.lossOnly, max = a => a.reduce((m, x) => Math.max(m, x), -Infinity);
  const chance = a => { const m = max(a); return a.map(x => Math.exp(x - m)); };
  const p = { w: lp.w && chance(lp.w), b: lp.b && chance(lp.b) };
  if (M.won && p.w && p.b && score != null) { // weigh every pair of ratings by how likely that pair was to give this result
    const win = d => 1 / (1 + Math.pow(10, -d / 400)), W = new Array(K).fill(0), B = new Array(K).fill(0);
    for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) {
      const e = win(grid[i] - grid[j]), q = p.w[i] * p.b[j] * Math.pow(e, score) * Math.pow(1 - e, 1 - score);
      W[i] += q; B[j] += q;
    }
    p.w = W; p.b = B;
  }
  const out = a => {
    if (!a) return null;
    const est = a.reduce((s, x, k) => s + x * grid[k], 0) / a.reduce((s, x) => s + x, 0);
    return Math.round(Math.max(100, Math.min(3200, CC_GR.pm + (est - CC_GR.pm) * M.stretch)) / 5) * 5;
  };
  return { w: out(p.w), b: out(p.b) };
}
