/* ABOUT THIS FILE
   Coach explanations, part 3: why a move is bad, and hints.
*/
/* ---- why a move is bad. fen = before, u = the move played, R = engine after it ({pv, score} for the opponent), best = {u, pv, score} ---- */
function ccBad(fen, u, R, best, o = {}) {
  const g0 = new Chess(fen), me = g0.turn(), B0 = cxGrid(g0);
  const poss = o.poss || "your", Opp = o.Opp || (me === "w" ? "Black" : "White"), oppPoss = o.oppPoss || "their";
  const g1 = new Chess(fen), m = cxPlay(g1, u); if (!m) return { t: "", tag: "calc" };
  const fen1 = g1.fen(), B1 = cxGrid(g1), pv = (R && R.pv) || [], rs = pv[0] ? ccSanN(fen1, pv[0]) : "";
  const res = (t, tag) => ({ t: t && t[0].toUpperCase() + t.slice(1), tag });
  // 1. walks into mate
  if (R && ccMate(R.score) && R.score > 0) {
    const k = ccMateIn(R.score), L = cxLine(fen1, pv, 2 * k), w = cxMateWord(L);
    const shown = k <= 3 && pv.length >= 2 * k - 1 ? cxLineTxt(fen1, pv, 2 * k - 1) : rs;
    if (w === "back-rank") return res(k <= 1 ? `It allows ${rs}, a back-rank mate. The king has no escape square behind its pawns.` : `It allows a back-rank mate in ${k}: ${shown}. The king has no escape square.`, "king");
    // a mate twenty moves deep is really "a won ending", so don't count it out
    if (k > 10) return res(`It lets ${Opp === "You" ? "you" : Opp} force a win, starting with ${rs}.`, "endgame");
    return res(k <= 1 ? `It allows checkmate with ${rs}.` : k <= 3 ? `It allows mate in ${k}: ${shown}.` : `It allows a forced mate in ${k}, starting with ${rs}.`, "king");
  }
  // 2. had mate, didn't play it
  if (best && best.u && ccMate(best.score) && best.score > 0 && !(R && ccMate(R.score) && R.score < 0)) {
    const k = ccMateIn(best.score), bs = ccSanN(fen, best.u);
    if (k > 10) return res(`There was a forced win, starting with ${bs}.`, "endgame");
    return res(k <= 1 ? `${bs} was checkmate.` : `There was a forced mate in ${k}, starting with ${bs}.`, "tactic");
  }
  const LM = pv.length ? cxLine(fen, [u].concat(pv), 7) : null; // from your side, your move first
  if (LM && LM.net <= -1 && LM.moves[1]) {
    const r0 = LM.moves[1], RM = cxMotifs(fen1, pv[0]) || {}, vic = LM.worst;
    const lostW = cxWins({ net: -LM.net, best: vic, worst: LM.best, took: LM.lost, lost: LM.took, promo: LM.lost.find(x => x.promo) }, poss);
    const lineTxt = LM.moves.length >= 4 ? ` The line: ${cxLineTxt(fen1, pv, Math.min(9, LM.moves.length - 1))}.` : "";
    const vs = vic && vic.sq, vp = vic && vic.p, hit = p => -LM.net >= CX_V[p] - 1;
    // a capture that doesn't work
    if (m.captured && r0.captured && r0.to === m.to) return res(`Taking on ${m.to} doesn't work. After ${rs}, ${cxSV(Opp, lostW.split(" ")[0])} ${lostW.split(" ").slice(1).join(" ")}.${lineTxt}`, "calc");
    // the moved piece itself is simply taken
    if (r0.captured && r0.to === m.to && m.piece !== "p" && vs === m.to) {
      const def = cxAttackers(B1, m.to, me).length, cheap = CX_V[r0.piece] < CX_V[m.piece];
      return res(def ? (cheap ? `The ${cxNm(m.piece, m.to)} can be taken by a cheaper piece: ${rs}.` : `The ${cxNm(m.piece, m.to)} isn't defended enough there. ${rs} wins it.`) : `The ${cxNm(m.piece, m.to)} isn't protected there, and ${rs} just takes it.`, "hang");
    }
    // a piece was already attacked and the move ignored it
    if (r0.captured && r0.to !== m.to && B0[r0.to] && B0[r0.to].color === me && cxLoose(B0, r0.to) && B0[r0.to].type !== "p" && vs === r0.to)
      return res(`${poss[0].toUpperCase() + poss.slice(1)} ${cxNm(B0[r0.to].type, r0.to)} was already under attack, and this move doesn't deal with it. ${rs} takes it.`, "hang");
    // the move walked away from a defence
    if (r0.captured && B0[r0.to] && B0[r0.to].color === me && cxAtt(B0, m.from).includes(r0.to) && !cxLoose(B0, r0.to) && cxLoose(B1, r0.to) && vs === r0.to)
      return res(`Moving the ${CC_PN[m.piece]} off ${m.from} leaves the ${cxNm(B0[r0.to].type, r0.to)} without a defender. ${rs} takes it.`, "hang");
    // a tactic in reply, named only if it wins the piece it hits
    if (RM.fork && RM.fork.some(x => x.p === vp && hit(x.p))) return res(`${cxSV(Opp, "has")} ${rs}, forking ${poss} ${cxList(RM.fork.map(x => CC_PN[x.p]))}. That ${lostW}.`, "tactic");
    if (RM.skewer && vp === RM.skewer.back && hit(vp)) return res(`${cxSV(Opp, "has")} ${rs}, skewering the ${CC_PN[RM.skewer.p]} and the ${CC_PN[RM.skewer.back]} behind it. That ${lostW}.`, "tactic");
    if (RM.pin && (vs === RM.pin.sq || vp === RM.pin.p) && hit(RM.pin.p)) return res(`${cxSV(Opp, "has")} ${rs}, pinning the ${cxNm(RM.pin.p, RM.pin.sq)} to the ${CC_PN[RM.pin.to]}. That ${lostW}.`, "tactic");
    if (RM.disc && (RM.disc.p === "k" || vs === RM.disc.sq) && vp !== "p") return res(`${cxSV(Opp, "has")} ${rs}, uncovering the ${cxNm(RM.disc.by, RM.disc.bySq)} onto the ${CC_PN[RM.disc.p]}. That ${lostW}.`, "tactic");
    if (LM.lost.some(x => x.promo) && -LM.net >= 3) return res(`It lets ${Opp === "You" ? "your" : Opp + "'s"} pawn run through to promote.${lineTxt}`, "endgame");
    const first = LM.moves.findIndex((x, j) => j > 0 && x.captured && x.color !== me);
    if (lostW && first >= 4) return res(`${cxSV(Opp, "gets")} the upper hand with ${rs}, and the line ${lostW}.${lineTxt}`, "calc");
    if (lostW) return res(`After ${rs}, ${cxSV(Opp, lostW.split(" ")[0])} ${lostW.split(" ").slice(1).join(" ")}.${lineTxt}`, "calc");
  }
  // 3. missed a material win
  if (best && best.u && best.pv) {
    const LB = cxLine(fen, best.pv[0] === best.u ? best.pv : [best.u], 6), bw = cxWins(LB, oppPoss), bs = ccSanN(fen, best.u);
    if (o.prev && best.u.slice(2, 4) === o.prev.sq && LB.net >= 1) return res(`It doesn't take back on ${o.prev.sq} with ${bs}.`, "hang");
    if (bw && LB.net >= 2) { const BM = cxMotifs(fen, best.u) || {}; const how = BM.fork ? "the fork " : BM.pin ? "the pin " : BM.skewer ? "the skewer " : BM.disc ? "the discovered attack " : ""; return res(`This misses ${how}${bs}, which ${bw}.`, BM.fork || BM.pin || BM.skewer || BM.disc ? "tactic" : "calc"); }
  }
  // 4. positional: say what the opponent gets
  if (pv[0]) {
    const RM = cxMotifs(fen1, pv[0]) || {};
    const kingMoved = m.piece === "k" && !m.flags.includes("k") && !m.flags.includes("q") && /K|Q/i.test((fen.split(" ")[2] || "").replace(me === "w" ? /[kq]/g : /[KQ]/g, ""));
    if (kingMoved) return res(`Moving the king gives up castling, and ${cxSV(Opp, "gets")} play with ${rs}.`, "king");
    let ks = null; for (const q in B0) if (B0[q].type === "k" && B0[q].color === me) ks = q;
    if (ks && m.piece === "p" && Math.abs(cxFR(ks)[0] - cxFR(m.from)[0]) <= 1 && "abcfgh".includes(ks[0]) && (me === "w" ? ks[1] === "1" : ks[1] === "8")) return res(`It loosens the pawns in front of ${poss} king. ${rs} takes advantage.`, "king");
    if (RM.fork) return res(`It allows ${rs}, attacking the ${cxList(RM.fork.map(x => CC_PN[x.p]))} at once.`, "tactic");
    if (RM.check && R && ccWin(ccCp(R.score)) > 70 && Object.values(B1).some(p => p.type === "q" && p.color === me)) return res(`It lets ${Opp === "You" ? "you" : Opp} start an attack with ${rs}.`, "king");
    const ply = (+(fen.split(" ")[5] || 1) - 1) * 2 + (me === "b" ? 1 : 0);
    if (ply < 20 && m.piece === "q" && !m.captured && cxAtt(cxGrid((() => { const x = new Chess(fen1); cxPlay(x, pv[0]); return x; })()), pv[0].slice(2, 4)).includes(m.to)) return res(`The queen comes out early, and ${Opp === "You" ? "you" : Opp} can gain time attacking it with ${rs}.`, "opening");
    if (ply < 20 && m.piece === "n" && "ah".includes(m.to[0])) return res(`A knight on the rim does little here, and ${cxSV(Opp, "gets")} the better game with ${rs}.`, "opening");
    const good = ccGood(fen1, pv[0], pv, R ? R.score : 0, { poss: oppPoss, oppPoss: poss, prev: m.captured ? { sq: m.to, p: m.captured } : null }), tg = "pos";
    const plan = /^(It castles|The idea|The engine|It prepares|It sets up|It develops|It claims|It keeps|It's the|It trades|It pushes|It brings|It puts|It gets|It protects|It takes the attacker|It takes back)/.test(good);
    if (good && !plan) return res(`It allows ${rs}, which ${good.replace(/^It /, "").replace(/^It's /, "is ")}`, tg);
    const drop = best && R ? ccWin(ccCp(best.score)) - ccWin(ccCp(-R.score)) : 0, ln = pv.length >= 2 ? `. The engine's line: ${cxLineTxt(fen1, pv, 3)}.` : ` with ${rs}.`;
    if (drop >= 20) return res(`It hands ${Opp === "You" ? "you" : Opp} a big advantage${ln}`, tg);
    if (drop >= 9) return res(`It lets ${Opp === "You" ? "you" : Opp} take over${ln}`, tg);
    return res(cxPick(fen, [`Not a disaster, but ${cxSV(Opp, "gets")} the easier position after ${rs}.`, `A small slip. ${Opp === "You" ? "Your" : Opp + "'s"} best answer is ${rs}.`]), tg);
  }
  return res("", "calc");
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

