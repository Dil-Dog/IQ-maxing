/* ABOUT THIS FILE
   Coach explanations, part 2: why a move is good.
*/
/* ---- why a move is good. fen = before, u = the move, pv starts with u, score = mover's side ---- */
function ccGood(fen, u, pv, score, o = {}) {
  const poss = o.poss || "your", opp = o.oppPoss || "the";
  if (!u) return "";
  if (ccMate(score) && score > 0) {
    const k = ccMateIn(score), L = cxLine(fen, pv || [u], 2 * k), w = cxMateWord(L);
    // plain words for beginners: no move lists
    if (k > 10) return "It keeps a winning position.";
    if (k <= 1) return w === "back-rank" ? "Checkmate on the back row. The king is stuck behind its own pawns." : w === "smothered" ? "Checkmate by the knight. The king is boxed in by its own pieces." : "It's checkmate.";
    return k === 2 ? "Checkmate next move, whatever they do." : `It leads to checkmate in ${k} moves, whatever they do.`;
  }
  const line = pv && pv[0] === u ? pv : [u], M = cxMotifs(fen, u); if (!M) return "";
  const L = cxLine(fen, line, 6), win = o.sure || cxBacked(L, fen, score) ? cxWins(L, opp) : "", m = M.m;
  const g0 = new Chess(fen), B0 = cxGrid(g0), me = g0.turn();
  const after = new Chess(fen); cxPlay(after, u); const B1 = cxGrid(after);
  // a recapture only wins back what was just taken
  if (ccIsBack(M, o.prev) && L.net - CX_V[o.prev.p] < 1) return L.net - CX_V[o.prev.p] > -1 ? `It takes back, so the trade is even.` : `It takes back.`;
  // tactics first, named only when the engine line really wins the piece the tactic hits
  const vs = L.best && L.best.sq, vp = L.best && L.best.p, hit = p => L.net >= CX_V[p] - 1;
  if (M.fork && win && M.fork.some(x => x.p === vp && hit(x.p))) return `It attacks the ${cxList(M.fork.map(x => CC_PN[x.p]))} at once, and ${win}.`;
  if (M.skewer && win && vp === M.skewer.back && hit(vp)) return `It attacks the ${CC_PN[M.skewer.p]}. When it moves, the ${CC_PN[M.skewer.back]} behind it falls. It ${win}.`;
  if (M.pin && win && (vs === M.pin.sq || vp === M.pin.p) && hit(M.pin.p)) return `The ${CC_PN[M.pin.p]} can't move without exposing the ${CC_PN[M.pin.to]} behind it. It ${win}.`;
  if (M.disc && win && (M.disc.p === "k" || vs === M.disc.sq) && vp !== "p") return `It steps out of the way, so the ${CC_PN[M.disc.by]} behind it ${M.disc.p === "k" ? "gives check" : `hits the ${CC_PN[M.disc.p]}`}. It ${win}.`;
  if (M.took && win) {
    if (L.best && L.best.sq === M.took.sq && L.net >= CX_V[M.took.p] && !after.moves({ verbose: true }).some(x => x.to === m.to)) return `It takes the ${CC_PN[M.took.p]} for free.`;
    if (L.best && L.best.sq !== M.took.sq && L.net >= 2) return `It starts a chain of moves that ${win}.`;
    return `It ${win}.`;
  }
  if (win && L.moves.length >= 3) {
    const nxt = L.moves[2]; // our follow-up
    if (nxt && nxt.captured && !L.moves[1].captured) return `It threatens ${nxt.san}, and they can't stop it. It ${win}.`;
    return `It ${win}, and they can't stop it.`;
  }
  if (win) return `It ${win}.`;
  if (M.fork) return `It attacks the ${cxList(M.fork.map(x => CC_PN[x.p]))} at once.`;
  if (M.pin) return `It pins the ${CC_PN[M.pin.p]}: it can't move without exposing the ${CC_PN[M.pin.to]}.`;
  if (m.promotion) return `It promotes to a ${CC_PN[m.promotion]}.`;
  // defence: rescue or protect something that was loose
  const looseBefore = Object.keys(B0).filter(q => B0[q].color === me && B0[q].type !== "p" && cxLoose(B0, q));
  if (looseBefore.includes(m.from) && !cxLoose(B1, m.to)) return `It saves ${poss} ${CC_PN[m.piece]}, which was under attack.`;
  const saved = looseBefore.filter(q => q !== m.from && B1[q] && !cxLoose(B1, q));
  if (saved.length) return m.captured ? `It takes the attacker and saves ${poss} ${CC_PN[B0[saved[0]].type]}.` : `It guards ${poss} ${CC_PN[B0[saved[0]].type]}, which was under attack.`;
  if (m.flags.includes("k") || m.flags.includes("q")) return "It castles. The king is safe and the rook joins the game.";
  if (M.hits.length === 1 && !M.check) return `It attacks the ${CC_PN[M.hits[0].p]}${m.piece === "p" || CX_V[M.hits[0].p] > CX_V[m.piece] ? ", so they must spend a move saving it" : ""}.`;
  // plans
  const nonP = Object.values(B1).filter(p => p.type !== "p" && p.type !== "k").reduce((s, p) => s + CX_V[p.type], 0), endgame = nonP <= 26 || !Object.values(B1).some(p => p.type === "q");
  const ply = g0.history().length + (fen.split(" ")[5] ? (+fen.split(" ")[5] - 1) * 2 : 0);
  const [tf, tr] = cxFR(m.to);
  if (m.piece === "p") {
    const passed = !Object.keys(B1).some(q => B1[q].type === "p" && B1[q].color !== me && Math.abs(cxFR(q)[0] - tf) <= 1 && (me === "w" ? cxFR(q)[1] > tr : cxFR(q)[1] < tr));
    if (passed && !m.captured && (endgame ? (me === "w" ? tr >= 4 : tr <= 3) : (me === "w" ? tr >= 5 : tr <= 2))) return "It pushes the pawn toward becoming a queen. No pawn can stop it.";
    if (ply < 20 && /[cde][45]|f4|f5/.test(m.to) && "cdef".includes(m.to[0])) return "It takes a share of the center.";
  }
  if (m.piece === "r") {
    const file = Object.keys(B1).filter(q => q[0] === m.to[0] && B1[q].type === "p"), own = file.some(q => B1[q].color === me);
    if (!file.length && !m.captured) return "It puts the rook on an open line, where it can move freely.";
    if (!own && file.length) return "It aims the rook at the enemy pawn on that line.";
    if ((me === "w" ? tr === 6 : tr === 1)) return "It puts the rook deep in enemy land, behind their pawns.";
  }
  if (m.piece === "k" && endgame && !M.check) { const c = (a, b) => Math.abs(3.5 - a) + Math.abs(3.5 - b), [ff, fr] = cxFR(m.from); if (c(tf, tr) < c(ff, fr)) return "It brings the king toward the middle. With few pieces left, the king is a fighter."; }
  if ((m.piece === "n" || m.piece === "b") && /[18]/.test(m.from[1]) && ply < 24 && tf >= 2 && tf <= 5) return `It brings the ${CC_PN[m.piece]} into the game.`;
  if (m.piece === "n" && "ah".includes(m.to[0]) && line.length >= 3) { /* rim knight with a purpose: fall through to the plan line */ }
  if (m.captured && L.net === 0) {
    const mat = Object.values(B0).reduce((s, p) => s + (p.type === "k" ? 0 : (p.color === me ? 1 : -1) * CX_V[p.type]), 0);
    if (mat >= 2) return "It trades pieces. When you're ahead, trades bring the win closer.";
    return "It trades evenly.";
  }
  if (M.check) return "It's a check that keeps the pressure on.";
  // engine plan: what this move prepares
  if (L.moves.length >= 3) { const nxt = L.moves[2]; if (nxt && !nxt.captured && !(L.moves[1] && L.moves[1].captured)) return cxPick(fen, [`The idea is ${nxt.san} next.`, `It gets ready for ${nxt.san}.`]); }
  return "";
}

