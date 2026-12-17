/* ABOUT THIS FILE
   Ranked mode's 1,000+ generated bots: names, styles, strength dial, the pool built from them, and matchmaking
   (three opponents near the player's rating). How long a bot thinks per move is in bot-think-time.js.
*/
/* v77 Ranked: bots are data. One strength dial (rating -> engine settings), style knobs that re-rank
   the engine's top moves inside a small budget, and a seeded generator for the pool. */
const CC_RK_PRESETS = {
  allround: { n: "All-rounder", k: { risk: 10 }, open: [], tags: ["No obvious weakness. Plays the position in front of it.", "Balanced and hard to read.", "Does a bit of everything."] },
  attacker: { n: "Attacker", k: { agg: .9, storm: .5, trade: -.4, risk: 40, end: -.3 }, open: ["King's Gambit", "Evans", "Vienna", "Open Sicilian", "Dragon", "Fried Liver"], tags: ["Goes straight for your king.", "Pawn storms and piece sacrifices.", "Would rather mate you than win a pawn."] },
  grinder: { n: "Grinder", k: { agg: -.2, trade: -.6, risk: 5, end: .2 }, open: ["London", "Queen's Gambit Declined", "Catalan", "Réti", "Slav", "Caro-Kann"], tags: ["Slow, positional, patient.", "Keeps pieces on and squeezes.", "Wins by a thousand small edges."] },
  gambiteer: { n: "Gambiteer", k: { agg: .6, risk: 55, trade: -.3 }, open: ["King's Gambit", "Evans Gambit", "Queen's Gambit Accepted", "Scotch", "Fried Liver", "Vienna", "Benoni"], tags: ["Gives up pawns for speed.", "Loves a gambit, any gambit.", "Material is just a number."] },
  turtle: { n: "Turtle", k: { agg: -.6, trade: .6, end: .3 }, open: ["Caro-Kann", "French", "Petrov", "Philidor", "Slav", "London"], tags: ["Castles early, trades pieces and hides.", "Walls up and waits.", "Hard to break, rarely breaks you."] },
  trader: { n: "Trader", k: { trade: .9, end: .8, agg: -.2, risk: 5 }, open: ["Exchange", "Four Knights", "Petrov", "Queen's Pawn", "Italian"], tags: ["Steers every game into an endgame.", "Trades anything that moves.", "Fewer pieces, fewer problems."] },
  tactician: { n: "Tactician", k: { agg: .5, risk: 45, trade: -.5 }, open: ["Najdorf", "Dragon", "Open Sicilian", "King's Indian", "Grünfeld", "Benoni"], tags: ["Picks the messiest move on the board.", "Sharp openings, sharper middlegames.", "Lives for forks and pins."] },
  counter: { n: "Counterpuncher", k: { agg: -.1, trade: -.2, risk: 10 }, open: ["Caro-Kann", "Berlin", "Petrov", "Nimzo", "Queen's Indian", "Slav"], tags: ["Waits for you to overreach.", "Solid defences, sudden counters.", "Lets you come, then hits back."] },
  endgame: { n: "Endgame specialist", k: { end: 1, trade: .6, risk: 5 }, open: ["Ruy Lopez", "Exchange", "English", "Catalan", "Queen's Gambit Declined"], tags: ["Converts the smallest edge.", "Happiest with kings and pawns.", "Trades down and outplays you late."] },
  pusher: { n: "Pawn pusher", k: { storm: .9, agg: .2, risk: 20 }, open: ["Bird", "Dutch", "King's Indian", "Modern", "Pirc", "Advance"], tags: ["Marches pawns forward.", "Every pawn wants to promote.", "Grabs space with pawns first."] },
  grabber: { n: "Grabber", k: { grab: 1, risk: 40 }, open: ["Scandinavian", "Queen's Gambit Accepted", "Two Knights"], tags: ["Takes anything you offer, poisoned or not.", "Can't say no to free material.", "Counts pawns, not threats."] },
  earlyq: { n: "Early queen", k: { eq: 1, agg: .5, risk: 30 }, open: ["Scandinavian", "King's Pawn"], tags: ["Brings the queen out at once.", "Queen first, questions later.", "Goes after f7 early."] },
  hyper: { n: "Hypermodern", k: { agg: -.2, risk: 15 }, open: ["Réti", "English", "King's Indian", "Grünfeld", "Modern", "Pirc", "Alekhine", "Catalan"], tags: ["Controls the centre from a distance.", "Fianchettos and flank openings.", "Lets you build, then undermines it."] },
};
// which presets the generator may give at a rating (chaotic styles stay low)
const CC_RK_BANDS = { grabber: [100, 1300], earlyq: [100, 1200], pusher: [100, 1800] };
const CC_RK_HEAD = [
  ["Tess", 100, "allround", "Shuffles pieces and leaves things hanging.", { tilt: .6 }],
  ["Moss", 300, "pusher", "Marches pawns forward and ignores threats.", { tilt: .5 }],
  ["Kip", 500, "grabber", "Takes anything you offer, poisoned or not.", { tilt: .5 }],
  ["Hollis", 700, "earlyq", "Brings the queen out at once and goes after f7.", { tilt: .4 }],
  ["Bexley", 900, "turtle", "Castles early, trades pieces and hides.", {}],
  ["Ines", 1100, "gambiteer", "Plays the King's Gambit, the Evans and the Scotch. Gives up pawns for speed.", {}],
  ["Corvin", 1300, "grinder", "Slow positional chess. Won't trade without a reason.", {}],
  ["Sable", 1500, "attacker", "Pawn storms and piece sacrifices at your king.", {}],
  ["Tamsin", 1700, "trader", "Steers every game into an endgame.", {}],
  ["Orrin", 1900, "counter", "Caro-Kann and Berlin. Waits for you to overreach.", {}],
  ["Vesper", 2100, "tactician", "Sharp Sicilians and the messiest move on the board.", {}],
  ["Halden", 2300, "endgame", "Converts the smallest edge.", {}],
  ["Kestrel", 2500, "allround", "No obvious weakness.", {}],
  ["Monolith", 2800, "allround", "The machine, barely held back.", { risk: 0 }],
  ["Apex", 3000, "allround", "The top of the ladder.", { risk: 0 }],
];
const CC_RK_FIRST = ["Abel", "Alder", "Anselm", "Arlo", "Basil", "Beatrix", "Blythe", "Cael", "Calla", "Cato", "Clem", "Dara", "Delphine", "Dorian", "Edda", "Elio", "Emmett", "Fenna", "Flint", "Gideon", "Greer", "Hale", "Ilsa", "Ivo", "Jasper", "Kaia", "Lark", "Leif", "Linus", "Maren", "Milo", "Nadia", "Nico", "Odile", "Oren", "Petra", "Quill", "Rhea", "Rune", "Saskia", "Silas", "Soren", "Talia", "Teo", "Thea", "Ulla", "Viggo", "Willa", "Yara", "Zane", "Ansel", "Briar", "Coral", "Dex", "Esme", "Faye", "Gus", "Hazel", "Idris", "Juniper"];
const CC_RK_LAST = ["Ashby", "Bellamy", "Brandt", "Calder", "Crane", "Dahl", "Ellery", "Falk", "Fenwick", "Garrow", "Halloway", "Hart", "Jarrell", "Kessler", "Lindqvist", "Marsh", "Mercer", "Novak", "Oakes", "Pell", "Quint", "Rask", "Rowe", "Strand", "Thorne", "Vance", "Voss", "Wilder", "Yates", "Zeller", "Ambrose", "Brook", "Corrin", "Drummond", "Frost", "Graves", "Holm", "Ivers", "Kade", "Lowe", "Mott", "Nyberg", "Orme", "Prentice", "Reyes", "Sterling", "Tamm", "Wynn", "Achard", "Blume"];
const CC_RK_N = 1000;
function ccRkRng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// the strength dial: rating -> engine settings. [dial setting, Lichess rapid rating it plays at].
// Up to dial 2400 (v159, 2026-12-04, app-src/cal3/): bots use the human move model (bot-human-model.js), and each dial is
// rated by how often and how badly it errs in full games compared with real Lichess rapid games, and by its score
// against Maia-2 (a model of Lichess players) at the same rating. Under 600 no Lichess players exist, so those labels
// are extrapolated. From dial 2436 up: Stockfish 16 anchored (2,200 games on v130, app-src/cal2/).
const CC_RK_CAL = [[100, 100], [400, 400], [600, 600], [900, 875], [1200, 1150], [1500, 1500], [1800, 1800], [2100, 2050], [2400, 2200], [2436, 2293], [2500, 2398], [2600, 2666], [2700, 2877], [2800, 3130], [2900, 3319], [3000, 3545]];
function ccRkDialFor(R) {
  const T = CC_RK_CAL; if (R <= T[0][1]) return T[0][0];
  for (let i = 1; i < T.length; i++) if (R <= T[i][1]) { const [d0, e0] = T[i - 1], [d1, e1] = T[i]; return d0 + (d1 - d0) * (R - e0) / (e1 - e0); }
  return T[T.length - 1][0];
}
// v160: every bot rated up to 2400 plays with the human move networks (human-net/, trained on real ratings, so they
// use R itself); the dial only sets the fallback used until the networks have downloaded
function ccRkParams(R) { R = Math.max(100, Math.min(3000, R)); const d = ccRkDialFor(R); return Object.assign(ccRkDial(R <= 2400 ? Math.min(d, 2400) : d), { r: R, dial: d }); }
// up to dial 2400 bots pick moves with the human move model (bot-lapses.js); this is the engine part: depth, time, noise, opening book
function ccRkDial(R) { return R <= 2400 ? ccHumanDial(R) : ccRkEngine(R); }
function ccRkEngine(R) {
  R = Math.max(100, Math.min(3000, R));
  if (R < 400) { const t = (R - 100) / 300; return { r: R, d: 1, ms: 100 + 50 * t, noise: 420 - 160 * t, blunder: .5 - .2 * t, cap: 5000 - 2000 * t, book: .1 + .1 * t }; }
  if (R <= 2200) { const p = ccParams(R), L = CC_BOTS; let d = p.d; if (R > L[0].r && R < L[L.length - 2].r) { let i = 0; while (L[i + 1].r < R) i++; d = L[i].d + (L[i + 1].d - L[i].d) * (R - L[i].r) / (L[i + 1].r - L[i].r); } return { r: R, d, ms: p.ms, noise: p.noise, blunder: p.blunder, cap: p.cap, book: p.book }; }
  if (R < 2350) return { r: R, d: 64, ms: 2200, noise: 0, blunder: 0, cap: 0, book: 1 };
  const t = (R - 2350) / 650;
  return { r: R, d: 64, sf: true, sfDepth: Math.round(6 + 10 * t), ms: 600 + 1900 * t, noise: 40 * (1 - t), blunder: 0, cap: 0, book: 1 };
}
const CC_RK_CACHE = new Map();
function ccRkMake(id, name, r, preset, tag, extra) {
  const pr = CC_RK_PRESETS[preset], k = Object.assign({}, pr.k, extra || {}, { open: pr.open });
  return Object.assign(ccRkParams(r), { id, name, r, tag, k, style: "", preset, styleName: pr.n, rk: true });
}
// ---------- the pool: each bot built from its id, unique names, matchmaking ----------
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
