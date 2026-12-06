/* ABOUT THIS FILE
   Chess Coach: the "game rating" in a game review, like chess.com's Game Review.
   It estimates the rating each side played at in one game, from how much each move lost.

   How: for every non-book move we know three things about the position (who was better, how far into
   the game, and whether the other side had just slipped) and how many win-% points the move lost.
   CC_GR (game-rating-model.js) says how often Lichess rapid players of each rating lose that much in
   that kind of position (fitted on 68,000 real rated rapid games with Stockfish evals, November 2026).
   We add up the evidence over the game and start from the side's own rating, as chess.com does
   (yours before the game, the bot's label), so one game moves the number up or down from there.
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
// R = the review's analysis (loss, cls, sc); side "w" or "b"; centre = the side's rating going in
function ccGameRating(R, side, centre) {
  const n = R.loss.length, moves = [];
  for (let i = side === "w" ? 0 : 1; i < n; i += 2) {
    if (R.cls[i] === "book" || R.sc[i] == null) continue;
    const wB = ccWin(ccCp(R.sc[i])), L = ccGrMap(R.loss[i]), prev = i > 0 ? ccGrMap(R.loss[i - 1]) : 0;
    const cx = (ccGrBin(CC_GR.wb, wB) * 3 + ccGrBin(CC_GR.pb, i)) * 3 + ccGrBin(CC_GR.qb, prev);
    moves.push([cx, ccGrBin(CC_GR.lb, L)]);
  }
  if (moves.length < 6) return null; // too short to say anything
  const c0 = Math.max(100, Math.min(3000, centre || 1200)), grid = [], post = [];
  for (let r = 100; r <= 3200; r += 25) grid.push(r);
  for (const r of grid) {
    let ll = 0; for (const [cx, lc] of moves) ll += ccGrLogp(cx, r)[lc];
    post.push(CC_GR.tau * ll - 0.5 * Math.pow((r - c0) / CC_GR.sd, 2));
  }
  const mx = Math.max(...post), p = post.map(x => Math.exp(x - mx)), s = p.reduce((a, b) => a + b, 0);
  const est = p.reduce((a, x, k) => a + x * grid[k], 0) / s;
  return Math.round(est / 5) * 5;
}
