/* ABOUT THIS FILE
   How long a ranked bot thinks before each move, timed like real players in Lichess 10-minute games: its rating band's
   pace by game phase, quick forced moves and recaptures, longer thinks on hard positions and shorter ones on easy
   positions (v167), each bot's own tempo, and the clock left.
*/
/* v93 human-like bot clocks. Numbers measured from 40,000 rated 10+0 Lichess games (June 2024), by 200-point band:
   [opening med s, moves 9-20 med, 21-35 med, 35+ med, forced med, recapture med, in-check med, log-sd, clock used med s, q25, q75, fraction of remaining spent at <30s/<60s/<120s/<300s/300s+]
   Source and script: app-src/pacing/ (parse.py, lichess-10min.json). */
const CC_PACE = {
  600: [5, 8, 6, 3, 4, 3, 4, 1.13, 235, 142, 367, [.154, .083, .053, .026, .012]],
  800: [5, 7, 6, 3, 3, 3, 4, 1.10, 233, 142, 359, [.143, .069, .049, .026, .012]],
  1000: [4, 7, 6, 3, 3, 2, 4, 1.11, 231, 141, 353, [.154, .067, .046, .023, .010]],
  1200: [3, 7, 6, 3, 3, 2, 3, 1.13, 242, 147, 367, [.143, .067, .046, .023, .010]],
  1400: [3, 6, 6, 3, 2, 2, 3, 1.15, 250, 151, 379, [.125, .063, .047, .023, .010]],
  1600: [2, 6, 7, 3, 2, 2, 3, 1.17, 261, 155, 393, [.125, .059, .044, .023, .009]],
  1800: [2, 6, 7, 3, 2, 2, 3, 1.20, 283, 172, 427, [.111, .056, .044, .023, .009]],
  2000: [2, 6, 7, 3, 2, 2, 3, 1.24, 304, 185, 457, [.100, .054, .041, .024, .009]],
  2200: [2, 6, 7, 3, 2, 2, 2, 1.35, 349, 207, 511, [.077, .050, .040, .027, .009]],
  2400: [2, 5, 7, 3, 2, 2, 2, 1.43, 370, 188, 510, [.060, .030, .033, .025, .008]],
};
// per-band stretch of the slow tail so a bot's whole-game clock use matches the real games (v167: retuned by replaying 2,790 real games
// with the hard-position timing and the engine's real scores, app-src/think-time/node/tune.js)
const CC_PACE_K = { 600: .61, 800: 1.29, 1000: 1.25, 1200: .89, 1400: 1.61, 1600: .86, 1800: 1.61, 2000: 1.41, 2200: 2.01, 2400: 1.64 };
function ccPaceRow(r) { // blend the two nearest bands
  const x = Math.max(600, Math.min(2400, r)), lo = Math.min(2200, Math.floor(x / 200) * 200), t = (x - lo) / 200, A = CC_PACE[lo], B = CC_PACE[lo + 200];
  const m = (a, b) => a + (b - a) * t;
  return { ph: [0, 1, 2, 3].map(i => m(A[i], B[i])), forced: m(A[4], B[4]), recap: m(A[5], B[5]), check: m(A[6], B[6]), lsd: m(A[7], B[7]), fr: A[11].map((v, i) => m(v, B[11][i])), k: m(CC_PACE_K[lo], CC_PACE_K[lo + 200]), th: CC_THINK[lo].map((v, i) => m(v, CC_THINK[lo + 200][i])) };
}
// each bot's own tempo, seeded like its name and style. Pace spread matches how much real players at one rating differ.
const CC_TEMPO_HEAD = { // named bots: hand-picked to fit their personalities [pace z, shape, extra]
  Tess: [-1, "front"], Moss: [-.8, "even"], Kip: [-1.2, "even"], Hollis: [-.6, "front", "trouble"], Bexley: [0, "even"], Ines: [-.3, "saver"],
  Corvin: [.9, "even"], Sable: [.2, "front"], Tamsin: [.3, "saver"], Orrin: [.8, "saver"], Vesper: [.9, "even"], Halden: [.6, "saver"],
  Kestrel: [0, "even"], Monolith: [.9, "saver"], Apex: [.7, "saver", "instantbook"],
};
function ccTempo(b) {
  if (b._tempo) return b._tempo;
  let z, shape, extra = "";
  const h = b.head && CC_TEMPO_HEAD[b.name];
  if (h) [z, shape, extra = ""] = h;
  else {
    const rnd = ccRkRng(String(b.id).split("").reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), g = () => { let u = 0, v = 0; while (!u) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    z = Math.max(-2, Math.min(2, g())); const s = rnd(); shape = s < .25 ? "front" : s < .75 ? "even" : "saver";
    if (shape === "front" && b.r < 1600 && rnd() < .5) extra = "trouble";
  }
  const st = b.preset || "";
  const T = {
    pace: Math.exp(.45 * z),
    ph: shape === "front" ? [1.5, 1.15, .9, .75] : shape === "saver" ? [.7, .9, 1.1, 1.35] : [1, 1, 1, 1],
    crit: st === "tactician" || st === "attacker" ? 1.35 : st === "turtle" || st === "grinder" ? .8 : 1,
    vary: st === "turtle" || st === "grinder" ? .8 : st === "tactician" ? 1.15 : 1,
    book: st === "gambiteer" || extra === "instantbook" ? .45 : 1,
    trouble: extra === "trouble",
    label: z < -.55 ? "Quick mover" : z > .55 ? "Deep thinker" : "Steady pace",
  };
  return b._tempo = T;
}
// v167 hard positions: how much longer (or shorter) real players think on a quiet move than usual, from what the position
// looks like. Fitted on about 150,000 moves of 2,790 rated 10+0 Lichess games (Nov 2026), each position scored by the bots'
// own engine at that band's depth; log think time per band, neighbouring bands smoothed. Tools: app-src/think-time/ (README).
// Columns: [centre, legal moves (log), decided (0 level .. 1 won or lost), decided squared, best move stands out (win-share gap
// to the second best), good moves within 0.4 pawn (log), score swing since my last move (win share), captures on offer (log),
// checks on offer (log), opponent just captured, my move captures, pieces left (queens, rooks, bishops, knights; 1 = all)]
const CC_THINK = {
  600: [0.446, 0.246, 1.125, -1.279, -0.721, -0.032, 0.258, 0.3, -0.066, 0.002, -0.501, 0.469],
  800: [0.539, 0.234, 1.152, -1.294, -0.853, -0.041, 0.479, 0.298, -0.051, -0.041, -0.485, 0.549],
  1000: [0.525, 0.282, 1.111, -1.239, -1.078, -0.049, 0.654, 0.284, -0.031, -0.091, -0.441, 0.569],
  1200: [0.517, 0.37, 1.042, -1.204, -1.346, -0.051, 0.716, 0.271, -0.021, -0.137, -0.383, 0.494],
  1400: [0.421, 0.388, 1.019, -1.213, -1.473, -0.049, 0.785, 0.277, -0.02, -0.166, -0.351, 0.39],
  1600: [0.392, 0.393, 1.044, -1.257, -1.58, -0.053, 0.856, 0.251, 0.007, -0.179, -0.327, 0.321],
  1800: [0.306, 0.425, 1.032, -1.323, -1.946, -0.061, 1.076, 0.215, 0.044, -0.214, -0.266, 0.258],
  2000: [0.317, 0.427, 0.892, -1.295, -2.419, -0.062, 1.511, 0.234, 0.048, -0.264, -0.213, 0.209],
  2200: [0.157, 0.462, 0.678, -1.24, -2.266, -0.046, 1.404, 0.214, 0.022, -0.279, -0.173, 0.105],
  2400: [-0.015, 0.531, 0.532, -1.268, -1.596, -0.017, 0.783, 0.128, -0.003, -0.265, -0.112, -0.064],
};
const CC_THINK_SD = .95; // sqrt(1 - R²): the position explains about a tenth of the spread of log think times
const ccThinkWin = s => 1 / (1 + Math.exp(-.00368 * ccCp(s))); // engine score -> share of the win
// log of how much longer than usual this quiet move takes (0 = a usual move)
function ccThinkHard(c, g, legal, mv, res, prev, last) {
  const sc = res.moves.map(m => m.score).sort((a, b) => b - a).slice(0, 8), b0 = sc[0], w0 = ccThinkWin(b0), dec = Math.abs(2 * w0 - 1);
  let npm = 0; for (const row of g.board()) for (const p of row) if (p) npm += { n: 3, b: 3, r: 5, q: 9 }[p.type] || 0;
  const x = [Math.log(legal.length / 30), dec, dec * dec, sc.length > 1 ? Math.min(.5, w0 - ccThinkWin(sc[1])) : .5, Math.log(sc.filter(s => b0 - s <= 40).length),
    prev == null ? 0 : Math.abs(w0 - ccThinkWin(prev)), Math.log1p(legal.filter(m => m.captured).length), Math.log1p(legal.filter(m => /[+#]/.test(m.san)).length),
    last && last.captured ? 1 : 0, mv.captured ? 1 : 0, npm / 62];
  return x.reduce((a, v, i) => a + v * c[i + 1], -c[0]);
}
// how long (ms) the bot takes over this move. Only the wait before the move shows: the search and the move are unchanged.
// ctx: { game (before the move), u, res (engine result or null if from book), rem (bot clock ms), last (opponent's last move), st (per-game state) }
function ccRkPace(b, ctx) {
  const R = ccPaceRow(b.r), T = ccTempo(b), g = ctx.game, ply = g.history().length, rem = ctx.rem / 1000, st = ctx.st;
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const pi = ply < 16 ? 0 : ply < 40 ? 1 : ply < 70 ? 2 : 3;
  const legal = g.moves({ verbose: true }), mv = legal.find(m => ccUci(m) === ctx.u) || {};
  let base, kind = "quiet";
  if (legal.length === 1) { base = R.forced; kind = "forced"; }
  else if (mv.captured && ctx.last && ctx.last.captured && ctx.last.to === mv.to) { base = R.recap; kind = "recap"; }
  else if (g.in_check()) { base = R.check; kind = "check"; }
  else if (!ctx.res) { base = R.ph[0] * T.book; kind = "book"; }
  else base = R.ph[pi] * T.ph[pi];
  // how hard the position is, the way real players of this rating react to it (CC_THINK); tacticians react more, grinders less
  let crit = 1, sd = 1;
  if (kind === "quiet" && ctx.res && ctx.res.moves && ctx.res.moves.length) {
    crit = Math.exp(Math.max(-1.6, Math.min(1.6, ccThinkHard(R.th, g, legal, mv, ctx.res, st.lastScore, ctx.last) * T.crit)));
    sd = CC_THINK_SD; // the position explains part of the spread, so the luck part is a little narrower
  }
  if (ctx.res) st.lastScore = ctx.res.moves && ctx.res.moves.length ? Math.max(...ctx.res.moves.map(m => m.score)) : ctx.res.score;
  const z = gauss(); let t = base * crit * T.pace * Math.exp(z * sd * R.lsd * T.vary * (z > 0 ? .85 * R.k : .85)); // R.k stretches only the slow tail, so typical moves keep the measured medians
  if (kind === "forced" || kind === "recap") t = base * Math.exp(gauss() * .5); // easy moves: quick whatever the tempo
  else if (kind === "book") t = base * T.pace * Math.exp(z * .6); // known opening moves: rarely a long think
  // streaks: real move times are correlated, so carry a little of the last move's mood
  const mood = st.mood || 0; t *= Math.exp(.3 * mood); st.mood = .5 * mood + .5 * Math.log(Math.max(.2, t / Math.max(.5, base * crit)));
  // clock: spend about what real players spend at this much time left, never dip into a 10 s reserve
  if (rem > 0) {
    const fb = rem < 30 ? 0 : rem < 60 ? 1 : rem < 120 ? 2 : rem < 300 ? 3 : 4, cap = rem * Math.min(.3, R.fr[fb] * (T.trouble && rem > 60 ? 12 : 8)); // fr is the median share, so 8x leaves room for the long thinks real players take
    t = Math.min(t, cap, rem > 12 ? rem - 10 : rem * .03);
  }
  return Math.round(Math.max(rem > 0 && rem < 12 ? .1 : .35, t) * 1000);
}
