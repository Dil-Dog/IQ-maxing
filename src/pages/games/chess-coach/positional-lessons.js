/* ABOUT THIS FILE
   Chess Coach: names the lesson for a quiet mistake, one with no tactic in it. Reads the board before and after
   the move played and the better move: weak pawns made, a passed pawn not pushed, a rook that should take an
   open file or the seventh row, a knight outpost, a pawn storm or a check on an exposed king, an early hit on
   f7, or pawns pushed in front of your own king. Used by review-lessons.js.
*/
// a copy of the game after playing a uci move on fen (null if it is illegal)
function cqAfter(fen, u) { const g = new Chess(fen); return g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }) ? g : null; }
const cqF = sq => sq.charCodeAt(0) - 97, cqR = sq => +sq[1] - 1, cqSq = (f, r) => String.fromCharCode(97 + f) + (r + 1);
function cqPawns(g, c) { const out = []; for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { const p = g.get(cqSq(f, r)); if (p && p.type === "p" && p.color === c) out.push([f, r]); } return out; }
// isolated + doubled pawns for side c
function cqWeak(g, c) {
  const ps = cqPawns(g, c), files = ps.map(p => p[0]); let n = 0;
  for (const [f] of ps) { if (!files.includes(f - 1) && !files.includes(f + 1)) n++; }
  for (let f = 0; f < 8; f++) { const k = files.filter(x => x === f).length; if (k > 1) n += k - 1; }
  return n;
}
function cqPassed(g, sq, c) {
  const f = cqF(sq), r = cqR(sq), dir = c === "w" ? 1 : -1;
  for (let ff = f - 1; ff <= f + 1; ff++) for (let rr = r + dir; rr >= 0 && rr < 8; rr += dir) { if (ff < 0 || ff > 7) continue; const p = g.get(cqSq(ff, rr)); if (p && p.type === "p" && p.color !== c) return false; }
  return true;
}
const cqOpenFile = (g, f) => { for (let r = 0; r < 8; r++) { const p = g.get(cqSq(f, r)); if (p && p.type === "p") return false; } return true; };
function cqOutpost(g, sq, c) {
  const f = cqF(sq), r = cqR(sq), rel = c === "w" ? r : 7 - r, dir = c === "w" ? 1 : -1; if (rel < 3 || rel > 5) return false;
  const guard = [f - 1, f + 1].some(ff => { const p = ff >= 0 && ff < 8 && g.get(cqSq(ff, r - dir)); return p && p.type === "p" && p.color === c; });
  if (!guard) return false;
  for (const ff of [f - 1, f + 1]) for (let rr = r + dir; rr >= 0 && rr < 8; rr += dir) { if (ff < 0 || ff > 7) continue; const p = g.get(cqSq(ff, rr)); if (p && p.type === "p" && p.color !== c) return false; }
  return true;
}
const cqKing = (g, c) => { for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { const p = g.get(cqSq(f, r)); if (p && p.type === "k" && p.color === c) return cqSq(f, r); } return null; };
// pawns of side c on the three files around its king, in front of it
function cqShield(g, c) { const k = cqKing(g, c); if (!k) return 0; const f = cqF(k); let n = 0; for (let ff = f - 1; ff <= f + 1; ff++) for (let r = 0; r < 8; r++) { if (ff < 0 || ff > 7) continue; const p = g.get(cqSq(ff, r)); if (p && p.type === "p" && p.color === c && (c === "w" ? r > cqR(k) && r <= cqR(k) + 2 : r < cqR(k) && r >= cqR(k) - 2)) n++; } return n; }
function ccLesQuiet(fen, mv, best, ply) {
  const g0 = new Chess(fen), c = g0.turn(), o = c === "w" ? "b" : "w", gm = cqAfter(fen, mv), gb = cqAfter(fen, best);
  if (!gm || !gb || mv === best) return null;
  const pb = g0.get(best.slice(0, 2)), to = best.slice(2, 4), rel = r => c === "w" ? r : 7 - r;
  // the better move hit f7 / f2 early
  if (ply < 24 && to === (c === "w" ? "f7" : "f2")) return "f7";
  // the better move checks a king with no pawns around it, while there is a queen to hunt it with
  if (gb.in_check() && cqShield(g0, o) === 0 && fen.split(" ")[0].includes(c === "w" ? "Q" : "q")) return "exposed";
  // the better move pushed a passed pawn
  if (pb.type === "p" && cqPassed(g0, best.slice(0, 2), c) && ply >= 20) return "passedmid";
  // the better move put a rook on the seventh row, or on an open file
  if (pb.type === "r" && rel(cqR(to)) === 6) return "seventh";
  if (pb.type === "r" && cqF(to) !== cqF(best.slice(0, 2)) && cqOpenFile(g0, cqF(to))) return "openfile";
  // the better move put a knight on an outpost
  if (pb.type === "n" && cqOutpost(gb, to, c)) return "outpost";
  // kings on opposite wings and the better move storms pawns at theirs
  const kc = cqKing(g0, c), ko = cqKing(g0, o);
  if (pb.type === "p" && kc && ko && Math.abs(cqF(kc) - cqF(ko)) >= 4 && Math.abs(cqF(to) - cqF(ko)) <= 1) return "oppcastle";
  // the move played gave you weak pawns the better move didn't
  if (cqWeak(gm, c) > cqWeak(gb, c)) return "weakpawns";
  // it pushed the pawns in front of your own king
  if (g0.get(mv.slice(0, 2)).type === "p" && cqShield(gm, c) < cqShield(g0, c) && ply >= 14) return "defense";
  return null;
}
