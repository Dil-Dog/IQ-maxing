/* ABOUT THIS FILE
   Chess Coach: names the lessons for a quiet mistake, one with no tactic in it. Reads the board before and after
   the move played and the better move: a queen trade, a king stuck in the center, a passed pawn not pushed, a rook
   that should take an open file or the seventh row, a knight outpost, a pawn break or a pawn storm, a check on an
   exposed king, an early hit on f7, weak pawns made, or pawns pushed in front of your own king.
   Used by review-lessons.js, which picks one of the lessons (they go from basic to harder).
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
// how many pieces are left, without kings and pawns
const cqPieces = g => g.board().flat().filter(p => p && p.type !== "k" && p.type !== "p").length;
function ccLesQuiet(fen, mv, best, ply) {
  const g0 = new Chess(fen), c = g0.turn(), o = c === "w" ? "b" : "w", gm = cqAfter(fen, mv), gb = cqAfter(fen, best);
  if (!gm || !gb || mv === best) return [];
  const pb = g0.get(best.slice(0, 2)), from = best.slice(0, 2), to = best.slice(2, 4), take = g0.get(to), rel = r => c === "w" ? r : 7 - r, left = cqPieces(g0);
  const type = sq => (g0.get(sq) || {}).type, mine = (sq, t) => { const p = g0.get(sq); return p && p.color === c && t.includes(p.type); };
  const file = f => [...Array(8).keys()].map(r => cqSq(f, r)), kc = cqKing(g0, c), ko = cqKing(g0, o), queens = /q/.test(fen.split(" ")[0]) && /Q/.test(fen.split(" ")[0]);
  // the better move hit f7 / f2 early
  if (ply < 24 && to === (c === "w" ? "f7" : "f2")) return ["f7"];
  // one of the two moves trades the queens and the other doesn't
  const swaps = u => type(u.slice(0, 2)) === "q" && type(u.slice(2, 4)) === "q"; if (swaps(mv) !== swaps(best)) return ["queentrade"];
  // the better move checks a king with no pawns around it, while there is a queen to hunt it with
  if (gb.in_check() && cqShield(g0, o) === 0 && fen.split(" ")[0].includes(c === "w" ? "Q" : "q")) return ["exposed"];
  // their king never left the center: the better move opens a middle file, or puts a heavy piece on one
  if (ply >= 16 && queens && left >= 6 && ko === (o === "w" ? "e1" : "e8") && (pb.type === "p" && take && "de".includes(from[0] + to[0]) || pb.type === "p" && "de".includes(to[0]) && cqHits(gb, to, o) || "rq".includes(pb.type) && to[0] === "e" && cqOpenFile(g0, 4))) return ["centerking"];
  // the better move pushed a passed pawn
  if (pb.type === "p" && cqPassed(g0, from, c) && ply >= 20) {
    const f = cqF(from), pair = cqPawns(g0, c).some(p => Math.abs(p[0] - f) === 1 && cqPassed(g0, cqSq(p[0], p[1]), c) && Math.abs(p[1] - cqR(from)) <= 1);
    if (left > 4) return ["passedmid", "passed", "promote"];
    return left ? ["passed", "promote", pair ? "connected" : ""] : ["passed", "promote", pair ? "connected" : cqPawns(g0, o).some(p => cqPassed(g0, cqSq(p[0], p[1]), o)) ? "pawnrace" : Math.abs(cqF(ko) - f) >= 4 ? "outsidepasser" : ""];
  }
  if (pb.type === "r") {
    const pal = file(cqF(to)).some(sq => sq !== from && mine(sq, "rq")), free = cqOpenFile(g0, cqF(to)), moved = to[0] !== from[0];
    // a rook on the seventh row, on an open file, behind another heavy piece, or lifted off the back row toward their king
    if (rel(cqR(to)) === 6) return ["seventh", [...Array(8).keys()].some(f => cqSq(f, cqR(to)) !== from && mine(cqSq(f, cqR(to)), "r")) ? "blindswine" : ""];
    if (moved && free) return ["openfile", pal ? "doublerooks" : ""];
    if (moved && pal && !take && left > 4) return ["openfile", "doublerooks"];
    if (!moved && queens && rel(cqR(from)) === 0 && [2, 3].includes(rel(cqR(to))) && !free && !take && cqF(ko) >= 5) return ["rooklift"];
  }
  // the better move put a knight on an outpost
  if (pb.type === "n" && cqOutpost(gb, to, c)) return ["outpost"];
  // kings on opposite wings and the better move storms pawns at theirs
  if (pb.type === "p" && kc && ko && Math.abs(cqF(kc) - cqF(ko)) >= 4 && Math.abs(cqF(to) - cqF(ko)) <= 1) return ["oppcastle", "openlines"];
  if (pb.type === "p" && !take && ply >= 14 && left > 4) {
    // the f-pawn runs at a king castled on that side
    if (to[0] === "f" && [3, 4].includes(rel(cqR(to))) && cqF(ko) >= 6 && queens && rel(cqR(ko)) === 7) return ["fpawn"];
    // the center is locked and the better push hits an enemy pawn
    if (ply >= 20 && "cdef".includes(to[0]) && cqLocked(g0) && cqHits(gb, to, o)) return ["breaks"];
  }
  // few pieces left (not against a lone king) and the better move walks the king toward the middle
  const mid = sq => Math.abs(cqF(sq) - 3.5) + Math.abs(cqR(sq) - 3.5);
  if (pb.type === "k" && left <= 3 && cxCount(g0, o) && !queens && !take && !g0.in_check() && mid(to) < mid(from)) return ["activeking"].concat(left ? [] : ["kpawn", "opposition"]);
  // the move played gave you weak pawns the better move didn't
  if (cqWeak(gm, c) > cqWeak(gb, c)) { const twins = g => cqPawns(g, c).length - new Set(cqPawns(g, c).map(p => p[0])).size; return ["weakpawns", twins(gm) > twins(gb) ? "doubled" : ""]; }
  // it pushed the pawns in front of your own king
  if (type(mv.slice(0, 2)) === "p" && cqShield(gm, c) < cqShield(g0, c) && ply >= 14) return ["defense"];
  // a full board, and the better move brings a piece off the back row (the king and the queen don't count)
  if (ply >= 20 && left >= 7 && "nb".includes(pb.type) && rel(cqR(from)) === 0 && rel(cqR(to)) > 0 && !take && !g0.in_check() && !gb.in_check() && rel(cqR(mv.slice(0, 2))) > 0) return ["worstpiece"];
  return [];
}
// the pawn on sq attacks a pawn of side o
function cqHits(g, sq, o) { const p = g.get(sq), r = cqR(sq) + (p.color === "w" ? 1 : -1); return [cqF(sq) - 1, cqF(sq) + 1].some(f => { const q = f >= 0 && f < 8 && r >= 0 && r < 8 && g.get(cqSq(f, r)); return q && q.type === "p" && q.color === o; }); }
// two pawns stand head to head in the middle of the board
const cqLocked = g => cqPawns(g, "w").some(([f, r]) => f > 1 && f < 6 && r < 7 && (p => p && p.type === "p" && p.color === "b")(g.get(cqSq(f, r + 1))));
