/* ABOUT THIS FILE
   Chess Coach: which lesson covers a mistake. The game review reads the coach's words about a move (what it
   allowed, and what the better move did) plus the position, and names the lesson that teaches that idea.
   What the words can't tell is read off the board: tactical-lessons.js (mates, trapped pieces, guards) and
   positional-lessons.js (quiet mistakes). When several lessons fit, your level and the tests you passed decide
   (ccLesPick). Also names the opening lesson for the game (review-openings.js knows which openings it fits).
   This file lists tactical-lessons.js and review-openings.js as its parts; app.html lists only this file.
*/
@include pages/games/chess-coach/tactical-lessons.js
@include pages/games/chess-coach/review-openings.js
const CL_FORKS = { n: "knightforks", q: "queenforks", p: "pawnforks" };
// [what to look for, lessons from basic to harder], checked in order. x.bad = what the move allowed, x.good = what the better
// move does, x.t = both. x.reply = the move that punished it, x.M = what the better move does on the board (cxMotifs).
const CC_LES_IDEAS = [
  // draws thrown away
  [x => x.g1.in_stalemate() || /came up three times|fifty moves/.test(x.bad), () => ["stalemate"]],
  // checkmate
  [x => /back row/.test(x.t), () => ["backrank", "backrankwins"]],
  [x => x.mate1, x => { const k = ctMate(x.mate1.g, x.mate1.m, x.ply); return k.length ? k : ccLesMe() ? ["mate2"] : ["check", "mate2"]; }],
  [x => /allows checkmate/.test(x.bad), () => ["defense", "mate2", "mate3"]],
  [x => /checkmate in ([3-9]|10)\b/i.test(x.t), () => ["mate2", "mate3"]],
  [x => /checkmate/i.test(x.t), () => ["mate2"]],
  [x => ccLesMe() && x.M.took && x.M.piece === "b" && (x.me === "w" ? "h7g8" : "h2g1") === x.best.slice(2) + cqKing(x.g0, cxOpp(x.me)), () => ["greekgift"]],
  // named tactics
  [x => / at once/.test(x.t), x => ["fork", CL_FORKS[/ at once/.test(x.bad) ? (x.reply || {}).piece : (x.M.m || {}).piece]]],
  [x => /can't move without exposing/.test(x.bad), () => ["pin", "breakpin"]],
  [x => /can't move without exposing/.test(x.good), () => ["pin"]],
  [x => /When it moves, the|, with the \w+ behind it/.test(x.t), () => ["skewer"]],
  [x => /steps out of the way|opens a line for/.test(x.t), () => ["discovered"]],
  [x => /pawn run through/.test(x.bad), x => ["passed", "promote", x.only.r ? "rookvpawns" : x.only.q ? "queenvpawn" : ""]],
  [x => /^[a-h][27][a-h][18][nrb]/.test(x.best || ""), () => ["promotetactics", "underpromote"]],
  [x => /It promotes|through to promote/.test(x.good), () => ["promotetactics", "promote"]],
  [x => x.ply < 24 && !x.loses && !(x.M.took && x.M.took.p !== "p") && x.best.slice(2, 4) === (x.me === "w" ? "f7" : "f2"), () => ["f7"]],
  // what you lost
  [x => /with the wrong piece/.test(x.bad), () => ["takeback", "value"]],
  [x => /capture doesn't work/.test(x.bad), () => ["value", "bait"]],
  [x => /(?:a|the) (?:rook|queen) for a/.test(x.bad), () => ["value"]],
  [x => /isn't guarded enough/.test(x.bad), () => ["attacktwice", "safe"]],
  [x => x.loses && x.reply && !x.reply.captured && ctTrapped(x.g2, x.reply.color), () => ["trapped", "safe"]],
  [x => x.loses, () => ["safe", "hanging"]],
  // what you missed
  [x => x.wins && x.guard, x => ["removedef", x.guard]],
  [x => x.wins && x.M.pin && !x.M.took && !x.M.check, () => ["pin"]],
  [x => x.wins && x.M.fork && !x.M.took, x => ["fork", CL_FORKS[x.M.piece]]],
  [x => x.wins && !x.M.took && ctTrapped(x.gb, x.me), () => ["trapped", "hanging"]],
  [x => x.wins && ctTwice(x.g0, x.best, x.good), () => ["attacktwice", "hanging"]],
  [x => (x.wins || x.pawns) && !/for free/.test(x.good) && (x.M.took || x.M.check) && /takes a few moves|chain of moves/.test(x.good), x => ["cct", x.gives ? "sac" : ""]],
  [x => x.wins && / for a /.test(x.good), () => ["value", "cct"]],
  [x => x.wins || x.pawns && x.M.took || /forgets to take back/.test(x.bad), () => ["hanging", "cct"]],
  // pieces under attack, the king, the opening, pawns
  [x => /was under attack|you lose (?:the|two|three|four) pawn|Now \S+ takes it|It (?:wins|takes) your/.test(x.t) || /It (?:wins|takes) the pawn/.test(x.bad), () => ["safe"]],
  [x => /shield .* king|start an attack/.test(x.bad), () => ["defense"]],
  [x => /king in the middle|can't castle anymore/.test(x.bad), () => ["castle"]],
  [x => /queen comes out early/.test(x.bad), () => ["queenearly", "opening"]],
  [x => /fight for the center/.test(x.bad), () => ["center", "opening"]],
  [x => /a new piece into|shuts in|edge of the board/.test(x.bad), () => ["opening"]],
  [x => /pawns on the same line/.test(x.bad), () => ["weakpawns", "doubled"]],
  [x => /a pawn alone,/.test(x.bad), x => ["weakpawns", x.mv[2] === "d" ? "isolani" : ""]],
  [x => /It attacks the/.test(x.bad), x => ["safe", /must spend a move/.test(x.bad) ? "tempo" : ""]],
  [x => /It attacks the \w+(?<!pawn)[.,]/.test(x.good), () => ["tempo"]],
  [x => /Trades help the side/.test(x.t), () => ["trade"]],
  [x => x.g0.in_check() && !ccLesMe(), () => ["outofcheck"]], // only for beginners
  [x => /It castles/.test(x.good), () => ["castle"]],
  [x => x.gives && x.M.piece === "r" && "nb".includes(x.M.took.p), () => ["exchangesac"]],
];
// the lesson for one mistake: t = what the coach said, fen = the position before it, ply = move index from 0,
// mv = the move played and best = the better move (uci)
function ccLesFor(t, fen, ply, mv, best) {
  const x = ccLesSee(t || "", fen, ply, mv, best), take = ids => ccLesPick(ids, true); // never a lesson two levels above you
  if (x) for (const [see, ids] of CC_LES_IDEAS) if (see(x)) { const id = take(ids(x)); if (id) return id; }
  const quiet = mv && best ? take(ccLesQuiet(fen, mv, best, ply)) : null; if (quiet) return quiet;
  const last = take(ply < 20 ? ["opening"] : ccLesEnding(fen, best)); if (last) return last;
  return /misses a chance|It's a check that keeps/.test(t || "") ? take(["cct"]) : null;
}
// everything the ideas above look at
function ccLesSee(t, fen, ply, mv, best) {
  const at = t.search(/(?:Better was|The punishing move was) /), bad = at < 0 ? t : t.slice(0, at), good = at < 0 ? "" : t.slice(at);
  const g0 = new Chess(fen), g1 = new Chess(fen), gb = new Chess(fen), m = mv && cxPlay(g1, mv), b = best && cxPlay(gb, best); if (!m || !b) return null;
  const me = g0.turn(), reply = ctReply(bad, g1), g2 = new Chess(g1.fen()); if (reply) g2.move(reply);
  const loses = /was under attack, and|A cheaper piece can take|Nothing guards|stops guarding your (?!pawn)|you lose (?:the|a) (?:queen|rook|bishop|knight)|It (?:wins your|takes the) (?:queen|rook|bishop|knight)/.test(bad);
  const wins = /It (?:wins|takes) (?:the|a|two) (?:queen|rook|bishop|knight)|threatens to take/.test(good) || at < 0 && /was winning/.test(bad);
  const pawns = /It (?:wins|takes) (?:the|two|three|four) pawn/.test(good);
  const mate1 = gb.in_checkmate() ? { g: gb, m: b } : g2.in_checkmate() ? { g: g2, m: reply } : null;
  const mine = cxCount(g0, me), theirs = cxCount(g0, cxOpp(me)), alone = p => !theirs.replace(/p/g, "") && mine.replace(/p/g, "") === p;
  const M = cxMotifs(fen, best) || {}, gives = !!(M.took && CX_V[M.piece] > CX_V[M.took.p] && cxAttackers(cxGrid(gb), M.to, cxOpp(me)).length);
  return { t, bad, good, g0, g1, g2, gb, me, ply, mv, best, reply, loses, wins, pawns, mate1, M, gives, guard: wins && ctGuard(g0, best), only: { r: alone("r"), q: alone("q") } };
}
// one side's pieces without the king, pawns too, as letters ("rpp")
const cxCount = (g, c) => { const B = cxGrid(g); return Object.keys(B).filter(q => B[q].color === c && B[q].type !== "k").map(q => B[q].type).sort().join(""); };
// no tactic named and few pieces left: the endgame lessons that fit the material
function ccLesEnding(fen, best) {
  const g = new Chess(fen), me = cxCount(g, g.turn()), op = cxCount(g, cxOpp(g.turn())), all = (me + op).replace(/p/g, ""), n = all.length, has = k => all.includes(k), pawns = (me + op).length - n;
  if (!op && me.includes("q")) return ["queenmate"];
  if (!op && me.includes("r")) return ["rookmate"];
  if (!op && me === "bb") return ["twobishops"];
  // only pawns left: the better move pushes a pawn (into an enemy pawn: a breakthrough) or walks the king
  if (!n && best && g.get(best.slice(0, 2)).type === "p") return ["kpawn", "passed", cqHits(cqAfter(fen, best), best.slice(2, 4), cxOpp(g.turn())) ? "breakthrough" : ""];
  if (!n) return ["kpawn", "activeking", "opposition"];
  // a lone rook or queen against pawns has its own lesson; with pawns on both sides the wider one comes first
  if (n === 1 && (has("r") || has("q")) && pawns) { const two = has("r") ? ["rook", "rookvpawns"] : ["queen", "queenvpawn"]; return [me, op].includes(all) ? two.reverse() : two; }
  if (n === 2 && me.includes("r") && op.includes("r")) return pawns <= 1 ? ["rook", "lucena"] : ["rook"];
  if (n <= 4 && has("r") && !has("q") && !has("b") && !has("n")) return ["rook"];
  if (n <= 4 && has("q") && !has("r") && !has("b") && !has("n")) return ["queen"];
  if (n <= 4 && !has("q") && !has("r")) return ["minor", all === "bb" && cxTwoColors(g) ? "oppbishops" : "", "activeking"];
  return [];
}
// two bishops left, one each, on squares of different colors
function cxTwoColors(g) { const B = cxGrid(g), b = Object.keys(B).filter(q => B[q].type === "b"), shade = q => (cxFR(q)[0] + cxFR(q)[1]) % 2; return b.length === 2 && B[b[0]].color !== B[b[1]].color && shade(b[0]) !== shade(b[1]); }
// your level (0 Beginner, 1 Intermediate, 2 Advanced) from your ranked rating, and whether you passed a lesson's test
const ccLesMe = () => { const C = S().coach || {}, e = (C.rk || {}).elo; return CC_LES_LVS.indexOf(ccLesLvFor(Math.round(e == null ? C.rating || 800 : e))); };
const ccLesPassed = id => !!(((S().coach || {}).les || {})[id] || {}).p;
// Several lessons can fit a mistake. ids go from the basic one to its refinements (for an opening: the closest one first).
// The first one you haven't passed wins, if it's at your level or below. An Advanced player skips Beginner lessons when a
// harder one fits too. All passed: the next level up, then the last one again. strict: null when all are two levels above you.
// reach = 1: a lesson one level above you counts as yours (openings, past Beginner: better the one you really played).
function ccLesPick(ids, strict, reach = 0) {
  const me = ccLesMe(), lv = id => CC_LES_LVS.indexOf(ccLesLvOf(id)), have = [...new Set(ids)].filter(ccLes); if (!have.length) return null;
  let fits = have.filter(id => lv(id) <= me + reach); if (me === 2 && fits.some(id => lv(id))) fits = fits.filter(id => lv(id));
  const next = fits.find(id => !ccLesPassed(id)) || have.find(id => lv(id) === me + 1 && !ccLesPassed(id)); if (next) return next;
  if (fits.length) return fits[fits.length - 1];
  const low = Math.min(...have.map(lv)); return strict && low > me + 1 ? null : have.find(id => lv(id) === low);
}
// the opening lesson for a game (sans = its moves), from the side you played
function ccLesOpening(sans, you) {
  const ids = ccLesOpeningIds(sans, you); if (ids.length) return ids.every(ccLesPassed) ? ids[ids.length - 1] : ccLesPick(ids.slice().reverse(), false, ccLesMe() ? 1 : 0);
  // an opening without a row in review-openings.js: the lessons whose lines share the most first moves with the game
  let best = [], len = 3;
  for (const l of CC_LES) {
    const O = CC_LES_OPEN[l.id]; if (!O || O.side !== you) continue;
    for (const ln of O.lines) { let k = 0; while (k < ln.m.length && k < sans.length && ln.m[k][0] === sans[k]) k++; if (k > len) { best = [l.id]; len = k; } else if (k === len && k > 3 && !best.includes(l.id)) best.push(l.id); }
  }
  return ccLesPick(best);
}
