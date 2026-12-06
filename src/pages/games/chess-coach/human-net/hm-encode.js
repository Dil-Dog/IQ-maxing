/* ABOUT THIS FILE
   Turns a chess.js position into the human move network's input planes, and moves into the network's move numbers.
*/
// Same layout as the training data (app-src/hm/encode.py): the board is seen from the side to move (flipped for Black),
// planes 0-5 own pawn..king, 6-11 the opponent's, 12-13 last move from/to, 14-17 castling rights, 18 en passant, 19 all ones.
const HM_PC = "pnbrqk", HM_DIR = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]], HM_KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const hmSq = (s, black) => { const i = s.charCodeAt(0) - 97 + (s.charCodeAt(1) - 49) * 8; return black ? i ^ 56 : i; };
function hmPlanes(game, last) {
  const fen = game.fen().split(" "), black = fen[1] === "b", x = new Float32Array(20 * 64), rows = fen[0].split("/");
  for (let r = 0; r < 8; r++) { let f = 0; for (const ch of rows[r]) {
    if (ch >= "1" && ch <= "8") { f += +ch; continue; }
    const white = ch === ch.toUpperCase(), t = HM_PC.indexOf(ch.toLowerCase()), sq = (7 - r) * 8 + f, s = black ? sq ^ 56 : sq;
    x[(t + (white !== black ? 0 : 6)) * 64 + s] = 1; f++;
  } }
  if (last) { x[12 * 64 + hmSq(last.from, black)] = 1; x[13 * 64 + hmSq(last.to, black)] = 1; }
  const c = fen[2], own = black ? ["k", "q"] : ["K", "Q"], opp = black ? ["K", "Q"] : ["k", "q"];
  [own[0], own[1], opp[0], opp[1]].forEach((k, i) => { if (c.includes(k)) x.fill(1, (14 + i) * 64, (15 + i) * 64); });
  // en passant only counts when a capture there is legal (as python-chess does)
  if (fen[3] !== "-" && game.moves({ verbose: true }).some(m => m.flags.includes("e"))) x[18 * 64 + hmSq(fen[3], black)] = 1;
  x.fill(1, 19 * 64, 20 * 64);
  return x;
}
// network move number for a chess.js verbose move: plane * 64 + from square (both seen from the mover's side)
function hmIndex(m, black) {
  const f = hmSq(m.from, black), t = hmSq(m.to, black), df = (t & 7) - (f & 7), dr = (t >> 3) - (f >> 3);
  if (m.promotion && m.promotion !== "q") return (64 + (df + 1) * 3 + "nbr".indexOf(m.promotion)) * 64 + f;
  const kn = HM_KN.findIndex(([a, b]) => a === df && b === dr); if (kn >= 0) return (56 + kn) * 64 + f;
  const n = Math.max(Math.abs(df), Math.abs(dr)), d = HM_DIR.findIndex(([a, b]) => a === df / n && b === dr / n);
  return (d * 7 + n - 1) * 64 + f;
}
