/* ABOUT THIS FILE
   Bot personalities: style bonuses when a bot picks a move.
*/
// style bonus (centipawns) for one candidate move; capped by the bot's budget so style never buys much strength
function ccRkKing(game, c) { const b = game.board(); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && p.type === "k" && p.color === c) return [f, 7 - r]; } return [4, 0]; }
function ccRkBias(k, v, game, early) {
  const sq = s => [s.charCodeAt(0) - 97, +s[1] - 1], me = v.color, ek = ccRkKing(game, me === "w" ? "b" : "w");
  const dist = s => { const [f, r] = sq(s); return Math.max(Math.abs(f - ek[0]), Math.abs(r - ek[1])); };
  const even = v.captured && v.piece !== "p" && CC_PV[v.captured] === CC_PV[v.piece];
  let b = 0;
  if (k.agg) { if (v.san.includes("+")) b += 30 * k.agg; if (v.captured) b += 8 * k.agg; if (dist(v.to) < dist(v.from)) b += 10 * k.agg; }
  if (k.trade && even) b += 35 * k.trade;
  if (k.end) { if (even) b += 15 * k.end; const m = ccMat(game); if (m.w + m.b < 30 && v.piece === "k") { const [f, r] = sq(v.to), [f0, r0] = sq(v.from), c = (x, y) => Math.abs(3.5 - x) + Math.abs(3.5 - y); if (c(f, r) < c(f0, r0)) b += 20 * k.end; } }
  if (k.storm && v.piece === "p") { const [f] = sq(v.to); if (Math.abs(f - ek[0]) <= 2 && !early) b += 30 * k.storm; else b += 10 * k.storm; }
  if (k.grab && v.captured) b += 45 * k.grab;
  if (k.eq && v.piece === "q" && early) b += 40 * k.eq;
  const cap = 15 + (k.risk || 0);
  return Math.max(-cap, Math.min(cap, b));
}
function ccRkTilt(k, game) { if (!k.tilt) return 1; const m = ccMat(game), d = game.turn() === "w" ? m.w - m.b : m.b - m.w; return d <= -2 ? 1 + k.tilt : 1; }
let CC_RK_NEXT = null;
function ccRkBook(k, fen, nx) {
  if (!k.open || !k.open.length) return pick(nx);
  if (!CC_RK_NEXT) { CC_RK_NEXT = new Map(); for (const [name, line] of CC_BOOK) { const g = new Chess(); for (const u of line.split(" ")) { const key = ccKey(g.fen()); const a = CC_RK_NEXT.get(key) || []; a.push({ u, name }); CC_RK_NEXT.set(key, a); g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } } }
  const all = CC_RK_NEXT.get(ccKey(fen)) || [], pref = all.filter(x => nx.includes(x.u) && k.open.some(s => x.name.includes(s)));
  return pref.length ? pick(pref).u : pick(nx);
}
