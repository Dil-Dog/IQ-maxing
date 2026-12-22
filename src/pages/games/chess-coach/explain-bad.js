/* ABOUT THIS FILE
   Coach explanations, part 3: why a move is bad, and hints.
   The first sentence says what goes wrong (cards show it alone); a second one may say how. As in explain-good.js, every sentence
   comes from a small fixed set so all of them can be recorded.
*/
/* ---- why a move is bad. fen = before, u = the move played, R = engine after it ({pv, score} for the opponent), best = {u, pv, score}.
   o.mine = false when the opponent played it; o.Opp = who gains from it ("you", "Otto", "Black"); o.prev = the capture just before ---- */
function ccBad(fen, u, R, best, o = {}) {
  const g0 = new Chess(fen), me = g0.turn(), B0 = cxGrid(g0);
  const mine = o.mine !== false, own = mine ? "your" : "the", Own = mine ? "Your" : "The", Opp = o.Opp || (me === "w" ? "Black" : "White");
  const g1 = new Chess(fen), m = cxPlay(g1, u); if (!m) return { t: "", tag: "calc" };
  const fen1 = g1.fen(), B1 = cxGrid(g1), pv = (R && R.pv) || [], rs = pv[0] ? ccSan(fen1, pv[0]) : "";
  const res = (t, tag) => ({ t, tag });
  // 1. walks into mate
  if (R && ccMate(R.score) && R.score > 0) {
    const k = ccMateIn(R.score), w = cxMateWord(cxLine(fen1, pv, 2 * k));
    // plain words for beginners: no move lists
    if (w === "back-rank") return res(k <= 1 ? `It allows ${rs}, checkmate on the back row. The king is stuck behind its own pawns.` : `It allows checkmate on the back row in ${k} moves, starting with ${rs}. The king is stuck behind its own pawns.`, "king");
    // a mate twenty moves deep is really "a won ending", so don't count it out
    if (k > 10) return res(`It lets ${Opp} force a win, starting with ${rs}.`, "endgame");
    return res(k <= 1 ? `It allows checkmate with ${rs}.` : `It allows checkmate in ${k} moves, starting with ${rs}.`, "king");
  }
  // 2. had mate, didn't play it
  if (best && best.u && ccMate(best.score) && best.score > 0 && !(R && ccMate(R.score) && R.score < 0)) {
    const k = ccMateIn(best.score), bs = ccSan(fen, best.u);
    if (k > 10) return res(`${bs} was winning.`, "endgame");
    return res(k <= 1 ? `${bs} was checkmate.` : `There was checkmate in ${k} moves, starting with ${bs}.`, "tactic");
  }
  const LM = pv.length ? cxLine(fen, [u].concat(pv), 7, 1) : null; // from the mover's side, their move first
  if (LM && LM.net <= -1 && LM.moves[1] && cxBacked(cxLine(fen1, pv, 6), fen1, R.score, pv)) { // only a loss the score agrees with
    const r0 = LM.moves[1], RM = cxMotifs(fen1, pv[0]) || {}, vic = LM.worst, vs = vic && vic.sq, vp = vic && vic.p, hit = p => -LM.net >= CX_V[p] - 1;
    const flip = { net: -LM.net, best: vic, rest: LM.rest2, rest2: LM.rest, took: LM.lost, lost: LM.took }, what = cxGain(flip, "the");
    const lose = what && `After ${rs}, ${mine ? "you lose" : "you win"} ${what === CX_MORE ? `more than you ${mine ? "get" : "lose"}` : what}.`; // the other side is always "you" when the mover isn't
    // a capture that doesn't work
    if (m.captured && r0.captured && r0.to === m.to && lose) return res(`${lose} That capture doesn't work.`, "calc");
    // the moved piece itself is simply taken
    if (r0.captured && r0.to === m.to && m.piece !== "p" && vs === m.to && what) {
      const def = cxAttackers(B1, m.to, me).length, cheap = CX_V[r0.piece] < CX_V[m.piece];
      return res(def ? (cheap ? `A cheaper piece can take the ${CC_PN[m.piece]} there (${rs}).` : `The ${CC_PN[m.piece]} isn't guarded enough there. ${rs} wins it.`) : `Nothing guards the ${CC_PN[m.piece]} there, so ${rs} just takes it.`, "hang");
    }
    if (r0.captured && r0.to !== m.to && B0[r0.to] && B0[r0.to].color === me && vs === r0.to && what) {
      const p = CC_PN[B0[r0.to].type], loose = cxLoose(B0, r0.to);
      // a piece was already attacked and the move ignored it
      if (loose && p !== "pawn") return res(`${Own} ${p} on ${r0.to} was under attack, and this move doesn't save it. ${rs} takes it.`, "hang");
      // the move walked away from a defence
      if (!loose && cxAtt(B0, m.from).includes(r0.to) && cxLoose(B1, r0.to)) return res(`It stops guarding ${own} ${p}. Now ${rs} takes it.`, "hang");
    }
    // a tactic in reply, named only if it wins the piece it hits
    if (lose && RM.fork && RM.fork.some(x => x.p === vp && hit(x.p))) return res(`${lose} That move attacks the ${cxPair(RM.fork, vp)} at once.`, "tactic");
    if (lose && RM.skewer && vp === RM.skewer.back && hit(vp)) return res(`${lose} That move hits the ${CC_PN[RM.skewer.p]}, with the ${CC_PN[RM.skewer.back]} behind it.`, "tactic");
    if (lose && RM.pin && (vs === RM.pin.sq || vp === RM.pin.p) && hit(RM.pin.p)) return res(`${lose} The ${CC_PN[RM.pin.p]} can't move without exposing the ${CC_PN[RM.pin.to]} behind it.`, "tactic");
    if (lose && RM.disc && (RM.disc.p === "k" || vs === RM.disc.sq) && vp !== "p") return res(`${lose} That move opens a line for the ${CC_PN[RM.disc.by]} to hit the ${CC_PN[RM.disc.p]}.`, "tactic");
    if (LM.lost.some(x => x.promo) && -LM.net >= 3) return res(`It lets ${mine ? Opp + "'s" : "your"} pawn run through to become a queen.`, "endgame");
    const first = LM.moves.findIndex((x, j) => j > 0 && x.captured && x.color !== me);
    if (lose) return res(first >= 4 ? `${lose} That takes a few moves.` : lose, "calc");
  }
  const BM = best && best.u ? cxMotifs(fen, best.u) || {} : {}, BK = BM.m || null; // the better move
  // 3. missed a material win ("Better was..." says what it wins)
  if (BK && best.pv) {
    const LB = cxLine(fen, best.pv[0] === best.u ? best.pv : [best.u], 6), back = o.prev && BK.to === o.prev.sq;
    if (back && m.to === o.prev.sq) return res("It takes back with the wrong piece.", "calc");
    if (back && LB.net >= 1) return res(`It forgets to take back with ${ccSan(fen, best.u)}.`, "hang");
    if (LB.net >= 2 && cxWins(LB, "the") && (best.sure || cxBacked(LB, fen, best.score, best.pv))) return res("It misses a chance to win something.", BM.fork || BM.pin || BM.skewer || BM.disc ? "tactic" : "calc");
  }
  return pv[0] ? ccBadQuiet({ fen, me, mine, own, Opp, m, B0, B1, g0, fen1, pv, rs, R, best, BK, res }) : res("", "calc");
}
// what kind of chance is on the board (for nudges and first hints, without giving the move away)
function ccChance(fen, r, prev) {
  if (!r || !r.best) return null;
  if (ccMate(r.score) && r.score > 0 && ccMateIn(r.score) <= 10) return { k: "mate", n: ccMateIn(r.score) };
  const M = cxMotifs(fen, r.best), L = cxLine(fen, r.pv && r.pv[0] === r.best ? r.pv : [r.best], 6);
  if (!M) return null;
  if (ccIsBack(M, prev) && L.net - CX_V[prev.p] < 1) return { k: "back" };
  if (L.net < 1) { const B = cxGrid(new Chess(fen)), me = new Chess(fen).turn(); const lo = Object.keys(B).filter(q => B[q].color === me && B[q].type !== "p" && cxLoose(B, q)); if (lo.includes(M.m.from)) return { k: "danger", p: B[M.m.from].type, sq: M.m.from }; return null; }
  if (M.fork) return { k: "fork", piece: M.piece };
  if (M.pin) return { k: "pin" };
  if (M.skewer) return { k: "skewer" };
  if (M.disc) return { k: "disc" };
  if (M.took && M.took.loose) return { k: "loose", p: M.took.p };
  return { k: "win", net: L.net };
}

