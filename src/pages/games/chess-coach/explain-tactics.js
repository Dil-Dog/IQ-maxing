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
const cxList = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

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
// may the coach say this line wins something? Yes if the move itself takes it and the recaptures don't win it back, or if the
// engine's score backs it up: the line is only a sample, the other side may have a better reply (score: mover's side, 65 = a pawn) (v178)
function cxBacked(L, fen, score) {
  const g = new Chess(fen), me = g.turn(); let mat = 0;
  if (L.best && L.best.i === 0) { const x = new Chess(fen); cxPlay(x, ccUci(L.moves[0])); if (CX_V[L.best.p] - cxSwap(x, L.best.sq).v >= L.net) return true; }
  for (const row of g.board()) for (const p of row) if (p && p.type !== "k") mat += (p.color === me ? 1 : -1) * CX_V[p.type];
  return score / 65 - mat >= L.net * 0.6;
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
  const rest = took.filter(x => !x.promo).slice(); for (const x of lost) { if (x.promo) continue; const j = rest.findIndex(y => CX_V[y.p] === CX_V[x.p]); if (j >= 0) rest.splice(j, 1); }
  const rest2 = lost.filter(x => !x.promo).slice(); for (const x of took) { if (x.promo) continue; const j = rest2.findIndex(y => CX_V[y.p] === CX_V[x.p]); if (j >= 0) rest2.splice(j, 1); }
  const net = v(took) - v(lost), best = rest.sort((a, b) => CX_V[b.p] - CX_V[a.p])[0], worst = rest2.sort((a, b) => CX_V[b.p] - CX_V[a.p])[0];
  return { net, took, lost, moves, best, worst, promo: took.find(x => x.promo), mateEnd: g.in_checkmate() ? g : null };
}
function cxWins(L, poss) { // "wins the knight on e5"
  if (L.promo && L.net >= 3) return "gets a pawn through to promote";
  if (!L.best || L.net < 1) return "";
  const lostBig = L.lost.filter(x => !x.promo).sort((a, b) => CX_V[b.p] - CX_V[a.p])[0];
  if (L.best.p === "r" && lostBig && "nb".includes(lostBig.p) && L.net < 3) return `wins a rook for a ${CC_PN[lostBig.p]}`;
  if (CX_V[L.best.p] >= 3 && L.net >= CX_V[L.best.p] - 1) return `wins ${poss} ${cxNm(L.best)}`;
  const give = L.worst || L.lost.filter(x => !x.promo && x.p !== "p").sort((a, b) => CX_V[b.p] - CX_V[a.p])[0];
  if (CX_V[L.best.p] >= 5 && L.net >= 2 && give) return `wins ${poss} ${cxNm(L.best)} for a ${CC_PN[give.p]}`;
  if (L.net >= 2) return `wins ${["", "", "two", "three", "four", "five"][L.net] || L.net} pawns`;
  const pw = L.took.filter(x => x.p === "p" && !L.lost.some(y => y.p === "p"));
  return pw.length === 1 ? `wins ${poss} ${cxNm(pw[0])}` : "wins a pawn";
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
// "Black wins" / "you win"
const cxSV = (who, verb) => who === "You" || who === "you" ? `you ${({ has: "have", gets: "get", wins: "win", gains: "gain" })[verb] || verb.replace(/s$/, "")}` : `${who} ${verb}`;
// the move just before, if it was a capture: {sq, p}. Lets the coach say "takes back" instead of "wins"
function ccPrevCap(fenPrev, uPrev) { if (!fenPrev || !uPrev) return null; const m = cxPlay(new Chess(fenPrev), uPrev); return m && m.captured ? { sq: m.to, p: m.captured } : null; }
const ccLastCap = (g, back = 0) => { const h = g.history({ verbose: true }), m = h[h.length - 1 - back]; return m && m.captured ? { sq: m.to, p: m.captured } : null; };
const ccIsBack = (M, prev) => !!(prev && M && M.took && M.took.sq === prev.sq);
// who's who in the sentences
function cxWho(color, you, opp) {
  const mine = color === you, side = color === "w" ? "White" : "Black", other = color === "w" ? "Black" : "White";
  return { mine, poss: mine ? "your" : `${opp || side}'s`, oppPoss: mine ? `${opp || other}'s` : "your", Opp: mine ? (opp || other) : "You", side, other, oppName: mine ? (opp || other) : "you" };
}


// short reason for a best move, for the key-move cards: "wins the knight on f6", "forces mate in 3"
function ccBrief(fen, u, pv, score, prev) {
  if (!u) return "";
  if (ccMate(score) && score > 0) { const k = ccMateIn(score); return k <= 1 ? "is checkmate" : k > 10 ? "keeps a winning position" : `leads to checkmate in ${k} moves`; }
  const M = cxMotifs(fen, u), L = cxLine(fen, pv && pv[0] === u ? pv : [u], 6), w = cxBacked(L, fen, score) ? cxWins(L, "the") : "";
  if (!M) return "";
  if (ccIsBack(M, prev) && L.net - CX_V[prev.p] < 1) return "takes back";
  if (w) { const kind = M.fork && M.fork.some(x => x.p === (L.best && L.best.p)) ? "attacks two pieces at once and " : ""; return kind + w; }
  const g = new Chess(fen), B0 = cxGrid(g), me = g.turn(), m = M.m;
  if (Object.keys(B0).some(q => q === m.from && B0[q].type !== "p" && cxLoose(B0, q))) return `saves the ${CC_PN[m.piece]}`;
  if (m.flags.includes("k") || m.flags.includes("q")) return "castles to safety";
  if (M.hits && M.hits.length) return `attacks the ${CC_PN[M.hits[0].p]}`;
  const nx = L.moves[2]; if (nx && !nx.captured && !(L.moves[1] && L.moves[1].captured)) return `gets ready for ${nx.san}`;
  return "";
}
