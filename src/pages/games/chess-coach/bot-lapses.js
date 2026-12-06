/* ABOUT THIS FILE
   How a human-like bot looks at the board each move (full search, a quick look, or a blind glance) and the engine question that follows.
*/
// Real players don't fail by playing slightly-off moves every turn. Most moves get a proper look, then now and then
// they only glance: they move without checking what the opponent can take back (and hang a piece), or they check
// captures but miss a quiet threat like a fork. Bots up to dial 2400 do the same. How often each look happens, and
// how a move is then picked, comes from the human move model (bot-human-model.js), fitted to real Lichess games.
//   deep: the bot's full search, to the depth real players of that rating were fitted with (CC_HM_DEPTH)
//   short: one move ahead plus the captures that follow (misses forks, pins and quiet threats)
//   blind: one move ahead, never at the replies (hangs pieces, walks into threats)
// Each dial's rating label is measured separately (ranked-bots.js, CC_RK_CAL; tools in app-src/cal3/).
const CC_HM_DEPTH = [[600, 2], [900, 3], [1200, 3], [1500, 4], [1800, 5], [2100, 6], [2400, 7]];
function ccHmDepth(R) {
  const T = CC_HM_DEPTH, x = Math.max(T[0][0], Math.min(2400, R)); let i = 1; while (i < T.length - 1 && T[i][0] < x) i++;
  return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]);
}
function ccHumanDial(R) {
  const d = ccHmDepth(R);
  return Object.assign(ccRkEngine(Math.min(2200, R)), { r: R, hm: R, d, ms: Math.min(2500, Math.max(400, 100 * d * d)), noise: 0, blunder: 0 });
}
// the built-in engine question for one bot move (play.js and the rating tests both use it); P.look remembers which look it took
function ccBotQuery(P, fen, hist, ms) {
  const q = { op: "think", fen, hist, ms: Math.max(80, ms) }, dd = () => Math.floor(P.d) + (Math.random() < P.d % 1 ? 1 : 0);
  // the human move networks (human-net/) are loaded: they bring their own lapses, so always the deep look, at the depth
  // fitted for the bot's real rating P.r (the networks are trained on real ratings, so no dial is needed)
  P.hmNet = P.hm != null && hmReady(P.r);
  if (P.hmNet) { const d = ccHmDepth(P.r), m = Math.min(2500, Math.max(400, 100 * d * d)); P.look = 0;
    return Object.assign(q, { depth: Math.floor(d) + (Math.random() < d % 1 ? 1 : 0), all: true, ms: Math.max(80, ms < P.ms ? Math.min(ms, m) : m) }); }
  if (P.hm == null) { P.look = 0; return Object.assign(q, { depth: dd(), all: P.noise > 0 || !!P.k }); }
  const pi = ccHumanPar(P.hm).pi, x = Math.random();
  P.look = x < pi[0] ? 0 : x < pi[0] + pi[1] ? 1 : 2;
  return Object.assign(q, P.look === 0 ? { depth: dd(), all: true } : P.look === 1 ? { depth: 1, all: true } : { depth: 1, all: true, noqs: true });
}
