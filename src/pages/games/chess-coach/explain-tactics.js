/* ABOUT THIS FILE
   Coach explanations, part 1: reading tactics off the board (forks, pins, what a line wins).
*/
/* ---------- Coach explanations (v105): every sentence is read off the board and the Stockfish line ---------- */
const CX_F = "abcdefgh", CX_V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const CX_DIR = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
CX_DIR.q = CX_DIR.b.concat(CX_DIR.r);
const CX_JN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], CX_JK = CX_DIR.q;
const cxS = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8 ? CX_F[f] + (r + 1) : null;
const cxFR = s => [s.charCodeAt(0) - 97, +s[1] - 1];
const cxOpp = c => c === "w" ? "b" : "w";
const cxPick = (seed, arr) => { let h = 0; for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) | 0; return arr[Math.abs(h) % arr.length]; };
// board as {sq: {type,color}}
function cxGrid(g) { const B = {}; g.board().forEach((row, ri) => row.forEach((p, fi) => { if (p) B[CX_F[fi] + (8 - ri)] = p; })); return B; }
// squares the piece on s attacks (the first piece on each line included)
function cxAtt(B, s) {
  const p = B[s]; if (!p) return []; const [f, r] = cxFR(s), out = [];
  if (p.type === "p") { const d = p.color === "w" ? 1 : -1; for (const x of [-1, 1]) { const t = cxS(f + x, r + d); if (t) out.push(t); } return out; }
  if (p.type === "n" || p.type === "k") { for (const [a, b] of p.type === "n" ? CX_JN : CX_JK) { const t = cxS(f + a, r + b); if (t) out.push(t); } return out; }
  for (const [a, b] of CX_DIR[p.type]) for (let k = 1; k < 8; k++) { const t = cxS(f + a * k, r + b * k); if (!t) break; out.push(t); if (B[t]) break; }
  return out;
}
function cxAttackers(B, s, c) { const out = []; for (const q in B) if (B[q].color === c && q !== s && cxAtt(B, q).includes(s)) out.push(q); return out; }
// a piece that can be taken for profit: attacked and undefended, or attacked by something cheaper
function cxLoose(B, s) {
  const p = B[s]; if (!p || p.type === "k") return false;
  const at = cxAttackers(B, s, cxOpp(p.color)); if (!at.length) return false;
  if (!cxAttackers(B, s, p.color).length) return true;
  return Math.min(...at.map(q => CX_V[B[q].type])) < CX_V[p.type];
}
function cxPlay(g, u) { return g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); }
// "knight on e5" when that knight stands on e5 in the position on screen, else just "knight": the line often takes a piece after it has moved (v178)
const cxNm = x => CC_PN[x.p] + (x.here ? ` on ${x.sq}` : "");
// two pieces hit at once, biggest first: "king and rook", "two knights". vp = the one that is won, always named
function cxPair(list, vp) {
  const rank = (a, b) => "kqrbn".indexOf(a) - "kqrbn".indexOf(b), t = list.map(x => x.p).sort(rank), i = Math.max(0, t.indexOf(vp)), two = [t[i], t.find((p, j) => j !== i)].sort(rank);
  return two[0] === two[1] ? `two ${CC_PN[two[0]]}s` : `${CC_PN[two[0]]} and ${CC_PN[two[1]]}`;
}
// the game after move u
const cxNext = (fen, u) => { const g = new Chess(fen); cxPlay(g, u); return g; };
// what the side that just moved could win on sq if it were allowed to move again (its threat there)
function cxThreat(g, sq) { const f = g.fen().split(" "); f[1] = cxOpp(f[1]); f[3] = "-"; const x = new Chess(); return !g.in_check() && x.load(f.join(" ")) ? cxSwap(x, sq).v : CX_V.q; }
// can nobody take the piece that move u just moved?
const cxSafe = (fen, u) => !cxNext(fen, u).moves({ verbose: true }).some(x => x.to === u.slice(2, 4));

// what a move does on the board: fork, pin, skewer, discovered attack, check, captures
function cxMotifs(fen, u) {
  const g = new Chess(fen), B0 = cxGrid(g), me = g.turn(), them = cxOpp(me);
  const m = cxPlay(g, u); if (!m) return null;
  const B = cxGrid(g), t = m.to, mover = B[t], out = { m, san: m.san, check: g.in_check(), mate: g.in_checkmate(), piece: m.piece, to: t };
  if (m.captured && !m.flags.includes("e")) out.took = { p: m.captured, sq: t, loose: cxLoose(B0, t) };
  // targets of the moved piece
  const tg = cxAtt(B, t).filter(q => B[q] && B[q].color === them);
  const worth = q => B[q].type === "k" || CX_V[B[q].type] > CX_V[mover.type] || cxLoose(B, q);
  const big = tg.filter(q => worth(q) && B[q].type !== "p");
  if (big.length >= 2) out.fork = big.map(q => ({ p: B[q].type, sq: q }));
  out.hits = big.filter(q => B[q].type !== "k").map(q => ({ p: B[q].type, sq: q }));
  // pins and skewers along the moved piece's lines
  if ("brq".includes(mover.type)) {
    const [f, r] = cxFR(t);
    for (const [a, b] of CX_DIR[mover.type]) {
      let first = null, second = null;
      for (let k = 1; k < 8; k++) { const q = cxS(f + a * k, r + b * k); if (!q) break; if (B[q]) { if (!first) first = q; else { second = q; break; } } }
      if (!first || !second || B[first].color !== them || B[second].color !== them) continue;
      const A = B[first], Z = B[second];
      if (A.type !== "k" && A.type !== "p" && "kqr".includes(Z.type) && CX_V[Z.type] > CX_V[A.type]) { if (!out.pin) out.pin = { p: A.type, sq: first, to: Z.type, toSq: second }; }
      else if ((A.type === "k" || CX_V[A.type] > CX_V[Z.type]) && Z.type !== "p" && CX_V[Z.type] >= 3) { if (!out.skewer) out.skewer = { p: A.type, sq: first, back: Z.type, backSq: second }; }
    }
  }
  // discovered attack: a line piece of ours that the move uncovered
  for (const q in B) {
    if (q === t || B[q].color !== me || !"brq".includes(B[q].type)) continue;
    const before = new Set(cxAtt(B0, q)), now = cxAtt(B, q).filter(x => !before.has(x) && B[x] && B[x].color === them && (B[x].type === "k" || CX_V[B[x].type] >= 5 || cxLoose(B, x) && B[x].type !== "p"));
    if (now.length && before.has(m.from)) { out.disc = { by: B[q].type, bySq: q, p: B[now[0]].type, sq: now[0] }; break; }
  }
  return out;
}
// the recaptures on one square that are worth making, cheapest piece first
function cxSwap(g, sq) {
  const c = g.moves({ verbose: true }).filter(m => m.to === sq && m.captured).sort((a, b) => CX_V[a.piece] - CX_V[b.piece])[0]; if (!c) return { v: 0, ms: [] };
  const m = g.move(c), r = cxSwap(g, sq); g.undo();
  const v = CX_V[m.captured] + (m.promotion ? CX_V[m.promotion] - 1 : 0) - r.v; return v > 0 ? { v, ms: [m].concat(r.ms) } : { v: 0, ms: [] };
}
// may the coach say this line wins something? The gain must still be there when the whole line (pv) is played out, and the
// engine's score must back it up, a little less strictly when the move itself takes it: the line is only a sample, the other side may
// have a better reply (score: mover's side, 65 = a pawn) (v178)
function cxBacked(L, fen, score, pv) {
  const g = new Chess(fen), me = g.turn(); let mat = 0;
  if (pv && !L.promo && cxLine(fen, pv, 12).net < L.net * 0.5) return false;
  for (const row of g.board()) for (const p of row) if (p && p.type !== "k") mat += (p.color === me ? 1 : -1) * CX_V[p.type];
  const now = L.best && L.best.i === 0 && CX_V[L.best.p] - cxSwap(cxNext(fen, ccUci(L.moves[0])), L.best.sq).v >= L.net;
  return score / 65 - mat >= L.net * (now ? 0.4 : L.net === 1 ? 0.8 : 0.6);
}
// run the engine line and see who wins what. shown = how many moves of the line are already on the board the player sees
function cxLine(fen, pv, plies = 6, shown = 0) {
  const g = new Chess(fen), me = g.turn(), took = [], lost = [], moves = []; let S = cxGrid(g);
  // here: the taken piece already stood on that square in the position on screen
  const add = m => { const i = moves.length, to = m.color === me ? took : lost, s = S[m.to], here = !!s && s.type === m.captured && s.color !== m.color && !moves.slice(shown).some(x => x.to === m.to); moves.push(m); if (moves.length === shown) S = cxGrid(g); if (m.captured) to.push({ p: m.captured, sq: m.to, i, here }); if (m.promotion) to.push({ promo: m.promotion, i, sq: m.to }); };
  // play the line, and keep going while captures or checks are still being answered
  for (let i = 0; i < pv.length; i++) { if (i >= plies && !(moves[i - 1] && (moves[i - 1].captured || moves[i - 1].san.includes("+")) && i < plies + 4)) break; const m = cxPlay(g, pv[i]); if (!m) break; add(m); }
  // a line that stops right after a capture: play out the recaptures too, so an even trade isn't called a win (v178)
  const end = moves[moves.length - 1]; if (end && end.captured) cxSwap(g, end.to).ms.forEach(m => { const x = g.move({ from: m.from, to: m.to, promotion: m.promotion }); if (x) add(x); });
  const v = a => a.reduce((s, x) => s + (x.promo ? CX_V[x.promo] - 1 : CX_V[x.p]), 0);
  // cancel even trades, so "wins" names what is left over
  // of two alike, the later one is cancelled: the first to fall is the one the arrow shows
  const twin = (a, x) => a.map(y => CX_V[y.p] === CX_V[x.p]).lastIndexOf(true);
  const rest = took.filter(x => !x.promo).slice(); for (const x of lost) { if (x.promo) continue; const j = twin(rest, x); if (j >= 0) rest.splice(j, 1); }
  const rest2 = lost.filter(x => !x.promo).slice(); for (const x of took) { if (x.promo) continue; const j = twin(rest2, x); if (j >= 0) rest2.splice(j, 1); }
  const net = v(took) - v(lost), best = rest.sort((a, b) => CX_V[b.p] - CX_V[a.p])[0], worst = rest2.sort((a, b) => CX_V[b.p] - CX_V[a.p])[0];
  return { net, took, lost, moves, best, worst, rest, rest2, promo: took.find(x => x.promo), mateEnd: g.in_checkmate() ? g : null };
}
// what a line wins, as one short phrase: "the knight on e5", "the queen for a rook", "two pawns". poss = "your" or "the" (whose pieces).
// Few words on purpose: every sentence the coach can say has its own recording. "" = nothing sure to say
const CX_MORE = "more than it gives up";
function cxGain(L, poss) {
  if (!L.best || L.net < 1 || L.took.concat(L.lost).some(x => x.promo)) return "";
  const a = L.rest, b = L.rest2, top = a[0].p, back = b.reduce((s, x) => s + CX_V[x.p], 0), big = b[0] && b[0].p;
  if (top === "p" && !b.length) return a.length > 1 ? `${["", "", "two", "three", "four", "five"][a.length] || "many"} pawns` : `${poss} ${cxNm(a[0])}`;
  if (top !== "p" && back <= 1) return `${poss} ${cxNm(a[0])}`;
  if (top === "r" && "nb".includes(big) && back <= 4) return `a rook for a ${CC_PN[big]}`;
  if (top === "q" && "nbr".includes(big) && back <= CX_V[big] + 1) return `${poss} queen for a ${CC_PN[big]}`;
  return L.net >= 2 ? CX_MORE : "";
}
function cxWins(L, poss) { // "wins the knight on e5"
  if (L.promo && L.net >= 3 && !L.lost.some(x => x.promo)) return "gets a pawn through to promote";
  const w = cxGain(L, poss); return w ? `wins ${w}` : "";
}
// mate pattern words
function cxMateWord(L) {
  const g = L.mateEnd; if (!g) return "";
  const B = cxGrid(g), c = g.turn(); let ks = null; for (const q in B) if (B[q].type === "k" && B[q].color === c) ks = q;
  const last = L.moves[L.moves.length - 1]; if (!ks || !last) return "";
  const [f, r] = cxFR(ks), home = c === "w" ? 0 : 7, fwd = c === "w" ? 1 : -1;
  if (r === home && "rq".includes(last.piece) && last.to[1] === ks[1]) { const box = [-1, 0, 1].map(x => cxS(f + x, r + fwd)).filter(Boolean); if (box.every(q => B[q] && B[q].color === c)) return "back-rank"; }
  if (last.piece === "n" && [-1, 0, 1].every(x => [-1, 0, 1].every(y => { const q = cxS(f + x, r + y); return !q || q === ks || B[q] && B[q].color === c; }))) return "smothered";
  return "";
}
// the move just before, if it was a capture: {sq, p}. Lets the coach say "takes back" instead of "wins"
function ccPrevCap(fenPrev, uPrev) { if (!fenPrev || !uPrev) return null; const m = cxPlay(new Chess(fenPrev), uPrev); return m && m.captured ? { sq: m.to, p: m.captured } : null; }
const ccLastCap = (g, back = 0) => { const h = g.history({ verbose: true }), m = h[h.length - 1 - back]; return m && m.captured ? { sq: m.to, p: m.captured } : null; };
const ccIsBack = (M, prev) => !!(prev && M && M.took && M.took.sq === prev.sq);
// who's who in the sentences: is it your move, what to call the mover's side, and what to call the other side
function cxWho(color, you, opp) {
  const mine = color === you, side = opp || (color === "w" ? "White" : "Black"), other = opp || (color === "w" ? "Black" : "White");
  return { mine, mover: mine ? "You" : side, Opp: mine ? other : "you", other: mine ? other : "You" };
}

// short reason for a best move, for the key-move cards: "wins the knight on f6". "It ..." in front makes a sentence ccGood also says
function ccBrief(fen, u, pv, score, prev) {
  if (!u) return "";
  if (ccMate(score) && score > 0) { const k = ccMateIn(score); return k <= 1 ? "is checkmate" : k > 10 ? "keeps a winning position" : `leads to checkmate in ${k} moves`; }
  const M = cxMotifs(fen, u), L = cxLine(fen, pv && pv[0] === u ? pv : [u], 6), w = cxBacked(L, fen, score, pv) ? cxWins(L, "the") : "";
  if (!M) return "";
  if (ccIsBack(M, prev) && L.net - CX_V[prev.p] < 1) return "takes back";
  if (w) return w;
  const g = new Chess(fen), B0 = cxGrid(g), me = g.turn(), m = M.m;
  if (Object.keys(B0).some(q => q === m.from && B0[q].type !== "p" && cxLoose(B0, q))) return `saves the ${CC_PN[m.piece]}`;
  if (m.flags.includes("k") || m.flags.includes("q")) return "castles to safety";
  if (M.hits && M.hits.length && !m.captured && cxSwap(cxNext(fen, u), m.to).v <= 0) return `attacks the ${CC_PN[M.hits[0].p]}`;
  const nx = L.moves[2]; if (nx && !nx.captured && !(L.moves[1] && L.moves[1].captured)) return `gets ready for ${nx.san}`;
  return "";
}
