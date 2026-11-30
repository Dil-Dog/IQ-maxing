/* ABOUT THIS FILE
   How long a bot thinks per move (human-like timing from real Lichess games), matchmaking.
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
// per-band stretch of the slow tail so a bot's whole-game clock use matches the measured median (tuned by replaying 200 real games per band, fix93/sim)
const CC_PACE_K = { 600: .9, 800: .87, 1000: .88, 1200: 1.15, 1400: 1.03, 1600: 1.05, 1800: .95, 2000: 1.05, 2200: 1.35, 2400: 1.4 };
function ccPaceRow(r) { // blend the two nearest bands
  const x = Math.max(600, Math.min(2400, r)), lo = Math.min(2200, Math.floor(x / 200) * 200), t = (x - lo) / 200, A = CC_PACE[lo], B = CC_PACE[lo + 200];
  const m = (a, b) => a + (b - a) * t;
  return { ph: [0, 1, 2, 3].map(i => m(A[i], B[i])), forced: m(A[4], B[4]), recap: m(A[5], B[5]), check: m(A[6], B[6]), lsd: m(A[7], B[7]), fr: A[11].map((v, i) => m(v, B[11][i])), k: m(CC_PACE_K[lo], CC_PACE_K[lo + 200]) };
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
  // how hard the position is: several moves close to the best, or the score just swung, means a longer think
  let crit = 1;
  if (kind === "quiet" && ctx.res && ctx.res.moves && ctx.res.moves.length > 1) {
    const mv0 = ctx.res.moves, best = mv0[0].score, close = mv0.filter(m => best - m.score <= 40).length, gap = best - mv0[1].score;
    crit = gap > 250 ? .55 : .7 + .25 * Math.min(4, close);
    if (st.lastScore != null && Math.abs(ccCp(best) - ccCp(st.lastScore)) > 150) crit *= 1.5;
    crit = Math.pow(crit, T.crit);
  }
  if (ctx.res) st.lastScore = ctx.res.moves ? ctx.res.moves[0].score : ctx.res.score;
  const z = gauss(); let t = base * crit * T.pace * Math.exp(z * R.lsd * T.vary * (z > 0 ? .85 * R.k : .85)); // R.k stretches only the slow tail, so typical moves keep the measured medians
  if (kind === "forced" || kind === "recap") t = base * Math.exp(gauss() * .5); // easy moves: quick whatever the tempo
  else if (kind === "book") t = base * T.pace * Math.exp(z * .6); // known opening moves: rarely a long think
  // streaks: real move times are correlated, so carry a little of the last move's mood
  const mood = st.mood || 0; t *= Math.exp(.3 * mood); st.mood = .5 * mood + .5 * Math.log(Math.max(.2, t / Math.max(.5, base)));
  // clock: spend about what real players spend at this much time left, never dip into a 10 s reserve
  if (rem > 0) {
    const fb = rem < 30 ? 0 : rem < 60 ? 1 : rem < 120 ? 2 : rem < 300 ? 3 : 4, cap = rem * Math.min(.3, R.fr[fb] * (T.trouble && rem > 60 ? 12 : 8)); // fr is the median share, so 8x leaves room for the long thinks real players take
    t = Math.min(t, cap, rem > 12 ? rem - 10 : rem * .03);
  }
  return Math.round(Math.max(rem > 0 && rem < 12 ? .1 : .35, t) * 1000);
}
function ccRkBot(id) {
  if (CC_RK_CACHE.has(id)) return CC_RK_CACHE.get(id);
  let b = null;
  const h = /^rkh(\d+)$/.exec(id), g = /^rk(\d+)$/.exec(id);
  if (h && CC_RK_HEAD[+h[1]]) { const [nm, r, p, tag, x] = CC_RK_HEAD[+h[1]]; b = ccRkMake(id, nm, r, p, tag, x); b.head = true; }
  else if (g) {
    const n = +g[1], rnd = ccRkRng(n * 7919 + 13);
    const r = Math.round((100 + (n - 1) * 2900 / (CC_RK_N - 1) + (rnd() - .5) * 20) / 5) * 5;
    const ok = Object.keys(CC_RK_PRESETS).filter(p => { const bd = CC_RK_BANDS[p]; return !bd || r >= bd[0] && r <= bd[1]; });
    const p = ok[Math.floor(rnd() * ok.length)], pr = CC_RK_PRESETS[p];
    const jit = {}; for (const key of ["agg", "trade", "end", "storm"]) if (pr.k[key] != null) jit[key] = Math.max(-1, Math.min(1, pr.k[key] + (rnd() - .5) * .4));
    if (pr.k.risk != null) jit.risk = Math.max(0, Math.round(pr.k.risk + (rnd() - .5) * 16));
    if (r < 1200) jit.tilt = .5;
    const nm = ccRkNames()[(n * 389) % CC_RK_N];
    b = ccRkMake(id, nm, Math.max(100, Math.min(3000, r)), p, pr.tags[Math.floor(rnd() * pr.tags.length)], jit);
  }
  if (b) CC_RK_CACHE.set(id, b);
  return b;
}
let CC_RK_NAMES = null;
function ccRkNames() { // unique full names, same every time
  if (CC_RK_NAMES) return CC_RK_NAMES;
  const rnd = ccRkRng(20261127), seen = new Set(CC_RK_HEAD.map(x => x[0])), out = [];
  while (out.length < CC_RK_N) { const s = CC_RK_FIRST[Math.floor(rnd() * CC_RK_FIRST.length)] + " " + CC_RK_LAST[Math.floor(rnd() * CC_RK_LAST.length)]; if (!seen.has(s)) { seen.add(s); out.push(s); } }
  return CC_RK_NAMES = out;
}
let CC_RK_POOL = null;
function ccRkPool() { if (!CC_RK_POOL) { CC_RK_POOL = CC_RK_HEAD.map((x, i) => "rkh" + i); for (let n = 1; n <= CC_RK_N; n++) CC_RK_POOL.push("rk" + n); } return CC_RK_POOL; }
// matchmaking: one bot about 150 below, one level, one about 150 above; skip recent opponents
function ccRkMatch(elo, recent) {
  const pool = ccRkPool().map(ccRkBot), used = new Set(recent || []), out = [];
  for (const tgt of [elo - 150, elo, elo + 150]) {
    const c = pool.filter(b => !used.has(b.id)).sort((a, b) => Math.abs(a.r - tgt) - Math.abs(b.r - tgt)).slice(0, 5);
    const b = c[Math.floor(Math.random() * c.length)]; if (b) { out.push(b.id); used.add(b.id); }
  }
  return out;
}
const ccRkExp = (me, opp) => 1 / (1 + Math.pow(10, (opp - me) / 400));
const ccRkK = n => n < 20 ? 40 : 20;
