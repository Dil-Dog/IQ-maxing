/* ABOUT THIS FILE
   Coach explanations, part 2: why a move is good.
   Every sentence is one of a small fixed set (a piece or two as the only blanks), because each one is recorded for the voice.
   A tactic and what it wins are two sentences. Change or add one? Update shapes.js in the voice recording tools too.
*/
/* ---- why a move is good. fen = before, u = the move, pv starts with u, score = mover's side.
   o.mine = false when it's the opponent's move (then "your" pieces are the ones it hits); o.prev = the capture just before; o.sure = a known winning line ---- */
function ccGood(fen, u, pv, score, o = {}) {
  const mine = o.mine !== false, own = mine ? "your" : "the", opp = mine ? "the" : "your", they = mine ? "they" : "you";
  if (!u) return "";
  if (ccMate(score) && score > 0) {
    const k = ccMateIn(score), w = cxMateWord(cxLine(fen, pv || [u], 2 * k));
    // plain words for beginners: no move lists
    if (k > 10) return "It keeps a winning position.";
    if (k <= 1) return w === "back-rank" ? "Checkmate on the back row. The king is stuck behind its own pawns." : w === "smothered" ? "Checkmate by the knight. The king is boxed in by its own pieces." : "It's checkmate.";
    return k === 2 ? `Checkmate next move, whatever ${they} do.` : `It leads to checkmate in ${k} moves, whatever ${they} do.`;
  }
  const line = pv && pv[0] === u ? pv : [u], M = cxMotifs(fen, u); if (!M) return "";
  const L = cxLine(fen, line, o.sure ? Math.max(6, line.length) : 6), w0 = o.sure || cxBacked(L, fen, score, line) ? cxWins(L, opp) : "", win = w0 && `It ${w0}.`, m = M.m;
  const g0 = new Chess(fen), B0 = cxGrid(g0), me = g0.turn(), after = cxNext(fen, u), B1 = cxGrid(after);
  const held = q => cxSwap(after, q).v <= 0, stays = held(m.to); // nothing is won by taking on that square
  // a recapture only wins back what was just taken
  if (ccIsBack(M, o.prev) && L.net - CX_V[o.prev.p] < 1) return L.net - CX_V[o.prev.p] > -1 ? "It takes back, so the trade is even." : "It takes back.";
  // tactics first, named only when the engine line really wins the piece the tactic hits
  const vs = L.best && L.best.sq, vp = L.best && L.best.p, hit = p => L.net >= CX_V[p] - 1;
  if (win && M.fork && M.fork.some(x => x.p === vp && hit(x.p))) return `It attacks the ${cxPair(M.fork, vp)} at once. ${win}`;
  if (win && M.skewer && vp === M.skewer.back && hit(vp)) return `It attacks the ${CC_PN[M.skewer.p]}. When it moves, the ${CC_PN[M.skewer.back]} behind it falls.`;
  if (win && M.pin && (vs === M.pin.sq || vp === M.pin.p) && hit(M.pin.p)) return `The ${CC_PN[M.pin.p]} can't move without exposing the ${CC_PN[M.pin.to]} behind it. ${win}`;
  if (win && M.disc && (M.disc.p === "k" || vs === M.disc.sq) && vp !== "p") return `It steps out of the way, so the ${CC_PN[M.disc.by]} behind it ${M.disc.p === "k" ? "gives check" : `hits the ${CC_PN[M.disc.p]}`}. ${win}`;
  if (M.took && L.best && L.best.sq === M.took.sq && L.net >= CX_V[M.took.p] && cxSafe(fen, u)) return `It takes the ${CC_PN[M.took.p]} for free.`;
  if (win && M.took) {
    if (L.best && L.best.sq !== M.took.sq && L.net >= 2) return `It starts a chain of moves. ${win}`;
    return win;
  }
  if (win && L.moves.length >= 3) {
    // say "threatens" only when that capture is already there on the board and is the one that wins the piece
    const nxt = L.moves[2], real = nxt.captured === vp && B1[nxt.to] && B1[nxt.to].color !== me && B1[nxt.from] && cxAtt(B1, nxt.from).includes(nxt.to);
    if (real && L.best && L.best.sq === nxt.to && !L.moves[1].captured && cxThreat(after, nxt.to) > 0) return `It threatens to take ${opp} ${cxNm(L.best)}.`;
    return `${win} That takes a few moves.`;
  }
  if (win) return win;
  if (M.fork && cxSafe(fen, u)) return `It attacks the ${cxPair(M.fork)} at once.`;
  if (M.pin && stays && !cxAtt(B1, M.pin.sq).includes(m.to)) return `It pins the ${CC_PN[M.pin.p]}: it can't move without exposing the ${CC_PN[M.pin.to]}.`;
  if (m.promotion) return `It promotes to a ${CC_PN[m.promotion]}.`;
  // defence: rescue or protect something that was loose, and only if it really can't be won any more
  const looseBefore = Object.keys(B0).filter(q => B0[q].color === me && B0[q].type !== "p" && cxLoose(B0, q));
  if (looseBefore.includes(m.from) && !cxLoose(B1, m.to) && stays) return `It saves ${own} ${CC_PN[m.piece]}, which was under attack.`;
  const saved = looseBefore.filter(q => q !== m.from && B1[q] && !cxLoose(B1, q) && held(q));
  if (saved.length && m.captured && cxAtt(B0, m.to).includes(saved[0])) return `It takes the attacker and saves ${own} ${CC_PN[B0[saved[0]].type]}.`;
  if (saved.length && cxAtt(B1, m.to).includes(saved[0])) return `It guards ${own} ${CC_PN[B0[saved[0]].type]}, which was under attack.`;
  if (g0.in_check()) {
    const ks = Object.keys(B0).find(q => B0[q].type === "k" && B0[q].color === me);
    if (m.captured && cxAtt(B0, m.to).includes(ks)) return "It takes the piece that gave check.";
    return m.piece === "k" ? "It gets the king out of check." : "It blocks the check.";
  }
  if (/[kq]/.test(m.flags)) return "It castles. The king is safe and the rook joins the game.";
  if (M.hits.length === 1 && !M.check && !m.captured && stays) {
    // "must" only when the piece really has to go: their best reply moves it
    const rep = L.moves[1], must = (m.piece === "p" || CX_V[M.hits[0].p] > CX_V[m.piece]) && cxSafe(fen, u) && rep && rep.from === M.hits[0].sq;
    return `It attacks the ${CC_PN[M.hits[0].p]}${must ? `, so ${they} must spend a move saving it` : ""}.`;
  }
  // plans
  const nonP = Object.values(B1).filter(p => p.type !== "p" && p.type !== "k").reduce((s, p) => s + CX_V[p.type], 0), endgame = nonP <= 26 || !Object.values(B1).some(p => p.type === "q");
  const ply = g0.history().length + (fen.split(" ")[5] ? (+fen.split(" ")[5] - 1) * 2 : 0), home = me === "w" ? "1" : "8";
  const [tf, tr] = cxFR(m.to);
  if (m.piece === "p") {
    const passed = !Object.keys(B1).some(q => B1[q].type === "p" && B1[q].color !== me && Math.abs(cxFR(q)[0] - tf) <= 1 && (me === "w" ? cxFR(q)[1] > tr : cxFR(q)[1] < tr));
    if (passed && !m.captured && (endgame ? (me === "w" ? tr >= 4 : tr <= 3) : (me === "w" ? tr >= 5 : tr <= 2))) return "It pushes the pawn toward becoming a queen. No pawn can stop it.";
    if (ply < 20 && !m.captured && /[cde][45]|f4|f5/.test(m.to) && "cdef".includes(m.to[0])) return "It takes a share of the center.";
  }
  if (m.piece === "r") {
    const file = Object.keys(B1).filter(q => q[0] === m.to[0] && B1[q].type === "p"), ours = file.some(q => B1[q].color === me), moved = m.from[0] !== m.to[0] && stays;
    if (!file.length && !m.captured && moved) return "It puts the rook on an open line, where it can move freely.";
    if (!ours && moved && file.some(q => cxAtt(B1, m.to).includes(q))) return "It aims the rook at the enemy pawn on that line.";
    if ((me === "w" ? tr === 6 : tr === 1) && stays) return "It puts the rook deep in enemy land, behind the pawns.";
  }
  if (m.piece === "k" && endgame && !M.check) { const c = (a, b) => Math.abs(3.5 - a) + Math.abs(3.5 - b), [ff, fr] = cxFR(m.from); if (c(tf, tr) < c(ff, fr)) return "It brings the king toward the middle. With few pieces left, the king is a fighter."; }
  if ("nb".includes(m.piece) && m.from[1] === home && m.to[1] !== home && !m.captured && ply < 24 && tf >= 2 && tf <= 5) return `It brings the ${CC_PN[m.piece]} into the game.`;
  const mat = Object.values(B0).reduce((s, p) => s + (p.type === "k" ? 0 : (p.color === me ? 1 : -1) * CX_V[p.type]), 0);
  if (m.captured && L.net === 0 && Math.abs(cxLine(fen, line, 12).net) <= 1 && (o.sure || Math.abs(score / 65 - mat) <= 2)) {
    if (mat >= 2 && m.piece !== "p") return "It trades pieces. Trades help the side that's ahead.";
    return "It trades evenly.";
  }
  if (M.check) return "It's a check that keeps the pressure on.";
  // engine plan: what this move prepares
  if (L.moves.length >= 3) { const nxt = L.moves[2]; if (nxt && !nxt.captured && !(L.moves[1] && L.moves[1].captured)) return cxPick(fen, [`The idea is ${nxt.san} next.`, `It gets ready for ${nxt.san}.`]); }
  return "";
}
