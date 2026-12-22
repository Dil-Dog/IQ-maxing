/* ABOUT THIS FILE
   Coach explanations, part 4: why a move is bad when nothing is lost. Reads the board before and after the move and
   compares it with the better move: king safety, development, blocked pieces, pawns; then says who is ahead now.
   Used by explain-bad.js.
*/
// pawns of side c that stand behind another of their own on the same line, and pawns with no pawn of their own on the lines beside them
function cxPawnFaults(B, c) {
  const n = Array(8).fill(0); for (const q in B) if (B[q].type === "p" && B[q].color === c) n[cxFR(q)[0]]++;
  return { twins: n.reduce((s, x) => s + Math.max(0, x - 1), 0), alone: n.reduce((s, x, i) => s + (x && !n[i - 1] && !n[i + 1] ? x : 0), 0) };
}
// a bishop still on its first square that had a way out before the move and has none now
function cxShutIn(B0, B1, c) {
  const free = (B, q) => cxAtt(B, q).some(t => !B[t] || B[t].color !== c);
  return (c === "w" ? ["c1", "f1"] : ["c8", "f8"]).some(q => [B0, B1].every(B => B[q] && B[q].type === "b" && B[q].color === c) && free(B0, q) && !free(B1, q));
}
const CX_HOME = { n: "bg", b: "cf", q: "d" }; // the files where these pieces start the game
const cxAtHome = (p, sq, c) => (CX_HOME[p] || "").includes(sq[0]) && sq[1] === (c === "w" ? "1" : "8");
// x: what ccBad already worked out. m = the move played, BK = the better move, fen1/B1 = after the move, pv/rs = the best reply
function ccBadQuiet(x) {
  const { fen, me, mine, own, Opp, m, B0, B1, g0, fen1, pv, rs, R, best, BK, res } = x;
  const castles = v => /[kq]/.test(v.flags), ply = (+(fen.split(" ")[5] || 1) - 1) * 2 + (me === "b" ? 1 : 0), check = g0.in_check(), bestKing = BK && BK.piece === "k" && !castles(BK);
  const ks = Object.keys(B0).find(q => B0[q].type === "k" && B0[q].color === me), B2 = BK ? cxGrid(cxNext(fen, best.u)) : null; // B2 = after the better move
  const reply = `The best reply is ${rs}.`, after = R ? ccCp(-R.score) : 0, before = best ? ccCp(best.score) : after, drop = ccWin(before) - ccWin(after);
  const RM = cxMotifs(fen1, pv[0]) || {}, g2 = cxNext(fen1, pv[0]);
  // who is really better now, not only that the score fell
  let lead = "";
  if (drop >= 9) {
    if (after >= 100) lead = `${mine ? "You're" : "Your opponent is"} still ahead, but this gives some of the lead away.`;
    else if (after > -90) lead = before >= 100 ? "It gives the lead away." : "";
    else if (before <= -90) lead = `It makes ${mine ? "your" : "their"} position even worse.`;
    else lead = drop >= 20 && after <= -200 ? `It hands ${Opp} a big advantage.` : `It lets ${Opp} get ahead.`;
  }
  const why = (t, tag) => res(lead ? `${t} ${lead}` : t, tag);
  // the king
  const mayCastle = (me === "w" ? /[KQ]/ : /[kq]/).test(fen.split(" ")[2] || "");
  if (m.piece === "k" && !castles(m) && mayCastle && !bestKing) return why("Moving the king means it can't castle anymore.", "king");
  const shield = v => v.piece === "p" && !v.captured && Math.abs(cxFR(ks)[0] - cxFR(v.from)[0]) <= 1;
  if (ks && shield(m) && !(BK && shield(BK)) && "abcfgh".includes(ks[0]) && ks[1] === (me === "w" ? "1" : "8")) return why(`It weakens the pawns that shield ${own} king.`, "king");
  if (RM.fork && cxSafe(fen1, pv[0])) return res(`It allows ${rs}. That move attacks the ${cxPair(RM.fork)} at once.`, "tactic");
  if (RM.check && !RM.took && R && ccWin(ccCp(R.score)) > 70 && Object.values(B1).some(p => p.type === "q" && p.color === me)) return res(`It lets ${Opp} start an attack with ${rs}.`, "king");
  // the opening
  if (ply < 20 && m.piece === "q" && m.from === (me === "w" ? "d1" : "d8") && !m.captured && !(BK && BK.piece === "q") && cxSafe(fen1, pv[0]) && cxAtt(cxGrid(g2), pv[0].slice(2, 4)).includes(m.to)) return why(`The queen comes out early. It can be chased with ${rs}.`, "opening");
  if (ply < 20 && m.piece === "n" && !m.captured && "ah".includes(m.to[0]) && !(BK && BK.piece === "n" && "ah".includes(BK.to[0]))) return why("A knight on the edge of the board does little.", "opening");
  // the best reply hits something
  const good = ccGood(fen1, pv[0], pv, R ? R.score : 0, { mine: !mine, prev: m.captured ? { sq: m.to, p: m.captured } : null });
  const plan = /^(It castles|The idea|It gets ready|It takes a share|It keeps|It's |It trades|It pushes|It brings|It puts|It aims|It saves|It guards|It takes the attacker|It takes the piece|It gets the king|It blocks|It takes back)/.test(good);
  if (good && !plan) return res(`${reply} ${good}`, "pos");
  // what the better move does for the position and this one doesn't
  if (BK && ply < 24 && !check) {
    if (castles(BK)) return why(`It leaves ${own} king in the middle.`, "king");
    if (cxShutIn(B0, B1, me) && !cxShutIn(B0, B2, me)) return why(`It shuts in ${own} bishop.`, "opening");
    const out = v => "nb".includes(v.piece) && cxAtHome(v.piece, v.from, me);
    if (out(BK) && !BK.captured && !out(m) && !m.captured && !castles(m)) return why("It doesn't bring a new piece into the game.", "opening");
  }
  // the better move takes a share of the center; this one neither stands in the middle nor looks at it
  const mid = ["d4", "e4", "d5", "e5"], center = (B, q) => mid.includes(q) || cxAtt(B, q).some(t => mid.includes(t));
  if (BK && ply < 20 && !check && BK.piece === "p" && !BK.captured && mid.includes(BK.to) && !m.captured && !castles(m) && !center(B1, m.to)) return why("It doesn't fight for the center.", "opening");
  if (!m.captured && !check && CX_HOME[m.piece] && cxAtHome(m.piece, m.to, me) && !cxAtHome(m.piece, m.from, me) && !cxLoose(B0, m.from) && !(BK && BK.from === m.from)) return why(`It puts the ${CC_PN[m.piece]} back where it started the game.`, "pos");
  if (m.piece === "p" && B2) {
    const p0 = cxPawnFaults(B0, me), p1 = cxPawnFaults(B1, me), p2 = cxPawnFaults(B2, me);
    if (p1.twins > p0.twins && p1.twins > p2.twins) return why("It leaves two pawns on the same line, in each other's way.", "pos");
    if (p1.alone > p0.alone && p1.alone > p2.alone) return why("It leaves a pawn alone, with no other pawn to guard it.", "pos");
  }
  if (lead) return res(`${lead} ${reply}`, "pos");
  return res(`A small slip. ${reply}${good ? ` ${good}` : ""}`, "pos");
}
