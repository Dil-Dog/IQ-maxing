/* ABOUT THIS FILE
   How weaker chess bots overlook things, the way real players do, and the engine question a bot asks each move.
*/
// Real players below about 2000 don't fail by playing slightly-off moves every turn. Most moves are sensible,
// then now and then they only glance: they move without checking what the opponent can take back (and hang a
// piece), or they check captures but miss a quiet threat like a fork. A bot does the same. On each move it may:
//   blind: look one move ahead and never at the replies (hangs pieces, walks into threats)
//   short: look one move ahead plus the captures that follow (misses forks, pins and quiet threats)
// otherwise it searches normally, with a little noise. The shares were first tuned on positions from real Lichess
// rapid games (Lichess database, Oct + Nov 2026), then each setting was given the rating whose players err as often
// and as badly in full games (ranked-bots.js, CC_RK_CAL; tools in app-src/cal3/).
// [dial, engine dial (depth, time, opening book), blind, short, noise in centipawns or null = engine's, random-move share or null]
const CC_HUMAN = [[100, 100, .4, .25, null, null], [400, 400, .3, .25, 110, .05], [600, 800, .2, .2, 70, 0], [900, 1100, .13, .15, 50, 0],
  [1200, 1400, .08, .1, 40, 0], [1500, 1600, .05, .06, 30, 0], [1800, 1700, .025, .05, 40, 0], [1900, 1900, 0, 0, null, null]];
function ccHumanDial(R) {
  const T = CC_HUMAN, row = a => { const e = ccRkEngine(a[1]); return { e: a[1], blind: a[2], short: a[3], noise: a[4] == null ? e.noise : a[4], blunder: a[5] == null ? e.blunder : a[5] }; };
  R = Math.max(T[0][0], Math.min(T[T.length - 1][0], R)); let i = 1; while (i < T.length - 1 && T[i][0] < R) i++;
  const a = row(T[i - 1]), b = row(T[i]), t = (R - T[i - 1][0]) / (T[i][0] - T[i - 1][0]), m = k => a[k] + (b[k] - a[k]) * t;
  return Object.assign(ccRkEngine(m("e")), { r: R, blind: m("blind"), short: m("short"), noise: m("noise"), blunder: m("blunder") });
}
// the built-in engine question for one bot move (play.js and the rating tests both use it)
function ccBotQuery(P, fen, hist, ms) {
  const x = Math.random(), q = { op: "think", fen, hist, ms: Math.max(80, ms) }, b = P.blind || 0;
  if (x < b) return Object.assign(q, { depth: 1, all: true, noqs: true });
  if (x < b + (P.short || 0)) return Object.assign(q, { depth: 1, all: true });
  return Object.assign(q, { depth: Math.floor(P.d) + (Math.random() < P.d % 1 ? 1 : 0), all: P.noise > 0 || !!P.k });
}
