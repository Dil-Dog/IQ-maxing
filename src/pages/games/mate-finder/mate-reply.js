/* ABOUT THIS FILE
   Mate Finder: what the opponent does about a move that did not work. mateReply() picks a real answer (always a legal move that stops the mate),
   mateSays() puts it into words made only from the moves on the board, mateArrow() draws it and mateBack() slides the pieces home again.
   Listed by mate-finder.js. Looks: themes/lab/screens/mate-reply.css.
*/
let mateEng = null; // the built-in engine, made when the first wrong move is played
// could the side to move in this position mate at once? (the engine is about ten times quicker at this than chess.js)
function mateNow(fen) { mateEng = mateEng || LabEngine(); mateEng.setHistory([]); mateEng.setFen(fen); return mateEng.think({ ms: 60, depth: 2 }).score >= 29999; }
const mateUci = m => m.from + m.to + (m.promotion || "");
// game: the position after the wrong move m; left: how many moves you still had.
// First choice: taking the piece that moved. Otherwise what the engine likes best. Never an answer that still lets you mate at once
function mateReply(game, m, left) {
  const all = game.moves({ verbose: true }); if (!all.length) return null;
  try {
    const holds = all.filter(r => { game.move(r); const f = game.fen(); game.undo(); return !mateNow(f); }), pool = holds.length ? holds : all, E = mateEng, worth = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const takes = pool.filter(r => r.to === m.to && r.captured).sort((a, b) => worth[a.piece] - worth[b.piece]);
    // with three moves to go, taking must not run into a longer mate
    const safe = takes.find(r => { if (left < 3) return true; game.move(r); E.setHistory([]); E.setFen(game.fen()); game.undo(); return E.think({ ms: 25, depth: 4 }).score < 29000; });
    if (safe) return safe;
    E.setHistory([]); E.setFen(game.fen());
    const no = all.filter(r => !pool.includes(r)).map(mateUci), best = E.think({ ms: 45, depth: 5, exclude: no }).best;
    return pool.find(r => mateUci(r) === best) || pool[0];
  } catch (e) { return all.find(r => r.to === m.to) || all[0]; }
}
// [the reason, what he does]: the reason stands large. m: your move, r: the answer (null: there is none), check: your move gave check, after: the position after the answer, stops: the answer ended a threat of mate. A quiet answer to a quiet move: the reason is said (no check, or no threat), the arrow shows the answer
const mateMiss = (m, left) => { const san = m.san.replace("+", ""); return left > 1 ? `${san} misses the mate` : `${san} is ${san !== m.san ? "check, not mate" : "not mate"}`; };
function mateWords(m, r, left, check, after, stops) {
  const NAME = { q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" }, who = m.color === "w" ? "Black" : "White", king = r && r.piece === "k";
  const small = mateMiss(m, left);
  if (!r) return [small, "Stalemate, a draw"];
  if (r.captured && r.to === m.to) return [small, m.captured && !king ? `${who} takes back` : `${king ? "The king" : who} takes the ${NAME[r.captured]}`];
  if (check) return [small, king ? `The king escapes to ${r.to}` : r.captured ? `${who} takes the ${NAME[r.captured]}` : `${who} blocks on ${r.to}`];
  if (after.in_checkmate()) return [small, `${who} mates first`];
  if (after.in_check()) return [small, `${who} gives check`];
  if (r.captured) return [small, `${king ? "The king" : who} takes the ${NAME[r.captured]}`];
  if (/^O-O/.test(r.san)) return [small, `${who} castles`];
  return [small, left === 1 ? "The king is not in check" : stops ? king ? `The king steps to ${r.to}` : `${r.san} stops the mate` : left === 2 ? "It threatens no mate" : `${who} plays ${r.san}`];
}
// the small line is a sentence and ends as one; "Stalemate, a draw" is none
function mateSays(...a) { const [small, big] = mateWords(...a); return [small, big + (/^Stalemate/.test(big) ? "" : ".")]; }
// did your move threaten mate? (the same position, with the move handed back to you)
function mateThreat(fen) {
  const p = fen.split(" "); p[1] = p[1] === "w" ? "b" : "w"; p[3] = "-";
  try { return mateNow(p.join(" ")); } catch (e) { return false; }
}
// the piece he took fades out after a moment (mate-reply.css): a pale ghost a third of a square aside, behind the one that stands there now. It leans to the free side, away from where he came from
function mateGhost(bd, a) {
  const sq = q => $(`[data-sq="${q}"]`, bd), one = sq(a.from), two = sq(a.to); if (!two) return; const row = [...bd.querySelectorAll(".sq")], at = row.indexOf(two), col = at % 8;
  const from = Math.sign(one.offsetLeft - two.offsetLeft), empty = d => col + d >= 0 && col + d < 8 && !$(".pc", row[at + d]), side = [-from || 1, from || -1].find(empty) || (col ? -1 : 1);
  two.insertAdjacentHTML("afterbegin", `<span class="mtghost" aria-hidden="true" style="transform:translateX(${side * 36}%)"><svg viewBox="0 0 45 45">${PSVG[a.took]}</svg></span>`);
}
// a thin arrow in the color of the pieces that answer. It stops at the edge of the square it points to, so it never covers a piece there
function mateArrow(bd, from, to, color) {
  $$(".mtarrow", bd).forEach(x => x.remove()); const one = $(`[data-sq="${from}"]`, bd), two = $(`[data-sq="${to}"]`, bd); if (!one || !two) return;
  const S = one.offsetWidth, mid = q => [q.offsetLeft + S / 2, q.offsetTop + S / 2], a = mid(one), b = mid(two), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const P = (d, side) => `${(a[0] + u[0] * d - u[1] * side).toFixed(1)} ${(a[1] + u[1] * d + u[0] * side).toFixed(1)}`, end = L - S * .4 / Math.max(Math.abs(u[0]), Math.abs(u[1])), h = S * .26;
  const line = `M${P(0, 0)}L${P(end - h * .8, 0)}`, tip = `M${P(end, 0)}L${P(end - h, h * .62)}L${P(end - h, -h * .62)}Z`;
  bd.insertAdjacentHTML("beforeend", `<svg class="mtarrow ${color}" width="${bd.clientWidth}" height="${bd.clientHeight}" aria-hidden="true"><g class="o"><path d="${line}"/><path d="${tip}"/></g><g class="i"><path d="${line}"/><path class="t" d="${tip}"/></g></svg>`);
  return [$(".mtarrow", bd), u, S];
}
// the pieces go back to where they stood before these moves. Call it after the earlier position is drawn
function mateBack(moves, square) {
  const slide = { duration: 230, easing: "cubic-bezier(.3,.9,.3,1)" }, home = new Map(); // the square a piece stands on now -> the square it came from
  for (const m of moves) { const was = home.get(m.from) || m.from; home.set(m.from, null); home.set(m.to, was); }
  const own = new Set([...home.values()].filter(Boolean));
  home.forEach((was, now) => { if (!was || was === now) return; const a = square(now), b = square(was), pc = b && $(".pc", b); if (pc) FX.a(pc, [{ transform: `translate(${a.offsetLeft - b.offsetLeft}px,${a.offsetTop - b.offsetTop}px)` }, { transform: "none" }], slide); });
  for (const m of moves) if (m.captured && !own.has(m.to)) { const pc = $(".pc", square(m.to)); if (pc) FX.a(pc, [{ opacity: 0 }, { opacity: 1 }], slide); }
}
