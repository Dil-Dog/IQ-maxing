/* ABOUT THIS FILE
   Coach explanations, part 2: why a move is good.
*/
/* ---- why a move is good. fen = before, u = the move, pv starts with u, score = mover's side ---- */
function ccGood(fen, u, pv, score, o = {}) {
  const poss = o.poss || "your", opp = o.oppPoss || "the";
  if (!u) return "";
  if (ccMate(score) && score > 0) {
    const k = ccMateIn(score), L = cxLine(fen, pv || [u], 2 * k), w = cxMateWord(L);
    if (k > 10) return "It keeps a forced win.";
    if (k <= 1) return w === "back-rank" ? "It's a back-rank mate. The king is boxed in by its own pawns." : w === "smothered" ? "It's a smothered mate." : "It's checkmate.";
    // show the line only when it really ends in mate
    const lt = k <= 3 && pv && pv.length >= 2 * k - 1 ? cxLineTxt(fen, pv, 2 * k - 1) : "";
    return `It forces mate in ${k}${/#$/.test(lt) ? `: ${lt}` : ""}.${w === "back-rank" && lt ? " It ends on the back rank." : ""}`;
  }
  const line = pv && pv[0] === u ? pv : [u], M = cxMotifs(fen, u); if (!M) return "";
  const L = cxLine(fen, line, 6), win = cxWins(L, opp), m = M.m;
  const g0 = new Chess(fen), B0 = cxGrid(g0), me = g0.turn();
  const after = new Chess(fen); cxPlay(after, u); const B1 = cxGrid(after);
  // a recapture only wins back what was just taken
  if (ccIsBack(M, o.prev) && L.net - CX_V[o.prev.p] < 1) return L.net - CX_V[o.prev.p] > -1 ? `It takes back on ${m.to}, and the material stays level.` : `It takes back on ${m.to}.`;
  // tactics first, named only when the engine line really wins the piece the tactic hits
  const vs = L.best && L.best.sq, vp = L.best && L.best.p, hit = p => L.net >= CX_V[p] - 1;
  if (M.fork && win && M.fork.some(x => x.p === vp && hit(x.p))) return `It forks the ${cxList(M.fork.map(x => CC_PN[x.p]))}, and ${win}.`;
  if (M.skewer && win && vp === M.skewer.back && hit(vp)) return `It skewers the ${CC_PN[M.skewer.p]} and the ${CC_PN[M.skewer.back]} behind it, and ${win}.`;
  if (M.pin && win && (vs === M.pin.sq || vp === M.pin.p) && hit(M.pin.p)) return `It pins the ${cxNm(M.pin.p, M.pin.sq)} to the ${CC_PN[M.pin.to]}, and ${win}.`;
  if (M.disc && win && (M.disc.p === "k" || vs === M.disc.sq) && vp !== "p") return `It uncovers an attack from the ${cxNm(M.disc.by, M.disc.bySq)}${M.disc.p === "k" ? " with check" : ` on the ${CC_PN[M.disc.p]}`}, and ${win}.`;
  if (M.took && win) {
    if (M.took.loose && L.best && L.best.sq === M.took.sq) return `It takes the ${cxNm(M.took.p, M.took.sq)}. Nothing defended it well enough.`;
    if (L.best && L.best.sq !== M.took.sq && L.net >= 2) return `It starts a sequence that ${win}: ${cxLineTxt(fen, line, Math.min(9, L.moves.length))}.`;
    return `It ${win}.`;
  }
  if (win && L.moves.length >= 3) {
    const nxt = L.moves[2]; // our follow-up
    if (nxt && nxt.captured && !L.moves[1].captured) return `It threatens ${nxt.san}, and there's no good defence. The line ${win}: ${cxLineTxt(fen, line, Math.min(9, L.moves.length))}.`;
    return `It ${win} by force: ${cxLineTxt(fen, line, Math.min(9, L.moves.length))}.`;
  }
  if (win) return `It ${win}.`;
  if (M.fork) return `It attacks the ${cxList(M.fork.map(x => CC_PN[x.p]))} at once.`;
  if (M.pin) return `It pins the ${cxNm(M.pin.p, M.pin.sq)} to the ${CC_PN[M.pin.to]}.`;
  if (m.promotion) return `It promotes to a ${CC_PN[m.promotion]}.`;
  // defence: rescue or protect something that was loose
  const looseBefore = Object.keys(B0).filter(q => B0[q].color === me && B0[q].type !== "p" && cxLoose(B0, q));
  if (looseBefore.includes(m.from) && !cxLoose(B1, m.to)) return `It gets ${poss} ${cxNm(m.piece, m.from)} out of danger.`;
  const saved = looseBefore.filter(q => q !== m.from && B1[q] && !cxLoose(B1, q));
  if (saved.length) return m.captured ? `It takes the attacker and saves ${poss} ${cxNm(B0[saved[0]].type, saved[0])}.` : `It protects ${poss} ${cxNm(B0[saved[0]].type, saved[0])}, which was under attack.`;
  if (m.flags.includes("k") || m.flags.includes("q")) return "It castles. The king is safe and a rook joins the game.";
  if (M.hits.length === 1 && !M.check) return `It attacks the ${cxNm(M.hits[0].p, M.hits[0].sq)}${m.piece === "p" || CX_V[M.hits[0].p] > CX_V[m.piece] ? " and gains time" : ""}.`;
  // plans
  const nonP = Object.values(B1).filter(p => p.type !== "p" && p.type !== "k").reduce((s, p) => s + CX_V[p.type], 0), endgame = nonP <= 26 || !Object.values(B1).some(p => p.type === "q");
  const ply = g0.history().length + (fen.split(" ")[5] ? (+fen.split(" ")[5] - 1) * 2 : 0);
  const [tf, tr] = cxFR(m.to);
  if (m.piece === "p") {
    const passed = !Object.keys(B1).some(q => B1[q].type === "p" && B1[q].color !== me && Math.abs(cxFR(q)[0] - tf) <= 1 && (me === "w" ? cxFR(q)[1] > tr : cxFR(q)[1] < tr));
    if (passed && !m.captured && (endgame ? (me === "w" ? tr >= 4 : tr <= 3) : (me === "w" ? tr >= 5 : tr <= 2))) return "It pushes the passed pawn closer to promotion. Nothing can block it with a pawn.";
    if (ply < 20 && /[cde][45]|f4|f5/.test(m.to) && "cdef".includes(m.to[0])) return `It claims the center with the pawn to ${m.to}.`;
  }
  if (m.piece === "r") {
    const file = Object.keys(B1).filter(q => q[0] === m.to[0] && B1[q].type === "p"), own = file.some(q => B1[q].color === me);
    if (!file.length && !m.captured) return `It puts the rook on the open ${m.to[0]}-file.`;
    if (!own && file.length) return `It puts the rook on the half-open ${m.to[0]}-file, aiming at the pawn there.`;
    if ((me === "w" ? tr === 6 : tr === 1)) return "It puts the rook on the seventh rank, behind the enemy pawns.";
  }
  if (m.piece === "k" && endgame && !M.check) { const c = (a, b) => Math.abs(3.5 - a) + Math.abs(3.5 - b), [ff, fr] = cxFR(m.from); if (c(tf, tr) < c(ff, fr)) return "It brings the king toward the center. In the endgame the king is a fighter."; }
  if ((m.piece === "n" || m.piece === "b") && /[18]/.test(m.from[1]) && ply < 24 && tf >= 2 && tf <= 5) return `It develops the ${CC_PN[m.piece]} to ${m.to}, toward the center.`;
  if (m.piece === "n" && "ah".includes(m.to[0]) && line.length >= 3) { /* rim knight with a purpose: fall through to the plan line */ }
  if (m.captured && L.net === 0) {
    const mat = Object.values(B0).reduce((s, p) => s + (p.type === "k" ? 0 : (p.color === me ? 1 : -1) * CX_V[p.type]), 0);
    if (mat >= 2) return "It trades pieces. When you're ahead, every trade brings the win closer.";
    return `It trades and keeps the balance.`;
  }
  if (M.check) return "It's a check that keeps the initiative.";
  // engine plan: what this move prepares
  if (L.moves.length >= 3) { const nxt = L.moves[2]; if (nxt && !nxt.captured && !(L.moves[1] && L.moves[1].captured)) return cxPick(fen, [`The idea is ${nxt.san} next.`, `It prepares ${nxt.san}.`, `It sets up ${nxt.san} on the next move.`]); }
  if (line.length >= 3) return `The engine's plan: ${cxLineTxt(fen, line, 4)}.`;
  return "";
}

