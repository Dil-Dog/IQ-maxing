/* ABOUT THIS FILE
   What a human notices about a move (captures, checks, escaping an attack, developing...), used to pick bot moves the way real players do.
*/
// One row of numbers per legal move. The human move model (bot-lapses.js) weighs these against the engine's score.
// the features, in order: ["capture", "gain", "recapture", "check", "castle", "pawn", "knight", "bishop", "rook", "queen", "king", "develop", "back", "edge", "again", "promote", "earlyQ", "escape", "intoAttack", "far"];
function ccSquaresHit(game) { // squares the side NOT to move attacks (as if it were its turn)
  const f = game.fen().split(" "); f[1] = f[1] === "w" ? "b" : "w"; f[3] = "-";
  let g; try { g = new Chess(f.join(" ")); } catch (e) { return new Set(); }
  const s = new Set(); for (const m of g.moves({ verbose: true })) s.add(m.to); return s;
}
function ccHumanFeats(game, verbose) {
  const H = game.history({ verbose: true }), last = H[H.length - 1], mine = H[H.length - 2], ply = H.length;
  const hit = ccSquaresHit(game), back = game.turn() === "w" ? "1" : "8", up = game.turn() === "w" ? 1 : -1;
  return verbose.map(v => {
    const dr = (+v.to[1] - +v.from[1]) * up, df = Math.abs(v.to.charCodeAt(0) - v.from.charCodeAt(0));
    return [v.captured ? 1 : 0, v.captured ? CC_PV[v.captured] / 9 : 0, last && v.captured && last.to === v.to ? 1 : 0, /[+#]/.test(v.san) ? 1 : 0,
      /[kq]/.test(v.flags) ? 1 : 0, v.piece === "p" ? 1 : 0, v.piece === "n" ? 1 : 0, v.piece === "b" ? 1 : 0, v.piece === "r" ? 1 : 0, v.piece === "q" ? 1 : 0,
      v.piece === "k" && !/[kq]/.test(v.flags) ? 1 : 0, (v.piece === "n" || v.piece === "b") && v.from[1] === back ? 1 : 0, dr < 0 ? 1 : 0,
      v.piece !== "p" && /[ah]/.test(v.to[0]) ? 1 : 0, mine && mine.to === v.from ? 1 : 0, v.promotion ? 1 : 0, v.piece === "q" && ply < 16 ? 1 : 0,
      hit.has(v.from) && v.piece !== "p" && v.piece !== "k" ? 1 : 0, hit.has(v.to) && v.piece !== "p" ? 1 : 0, Math.max(Math.abs(dr), df) / 7];
  });
}
