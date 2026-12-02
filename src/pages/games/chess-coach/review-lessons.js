/* ABOUT THIS FILE
   Chess Coach: which lesson covers a mistake. The game review reads the coach's words about a move (what it
   allowed, and what the better move did) plus the position, and names the lesson that teaches that idea.
   Quiet mistakes with no tactic are read off the board (positional-lessons.js). Also finds the opening lesson
   whose lines the game followed.
*/
// [pattern in the coach's words, lesson id], checked in order
const CC_LES_HINTS = [
  [/back row/, "backrank"], [/checkmate in [3-9]|mate in [3-9]/i, "mate3"], [/checkmate/i, "mate2"],
  [/ at once/, "fork"], [/can't move without exposing|It pins the/, "pin"], [/When it moves, the/, "skewer"],
  [/steps out of the way|opens a line for/, "discovered"], [/It promotes|pawn run through/, "passed"],
  [/was guarding/, "removedef"], [/for free|Nothing guards|isn't guarded enough|A cheaper piece can take|forgets to take back|doesn't work\. After/, "hanging"],
  [/shield .* king|start an attack/, "defense"], [/queen comes out early/, "opening"], [/threatens .*can't stop it/, "quiet"],
];
// the lesson for one mistake: t = what the coach said, fen = the position before it, ply = move index from 0,
// mv = the move played and best = the better move (uci), for the quiet, positional ones
function ccLesFor(t, fen, ply, mv, best) {
  for (const [re, id] of CC_LES_HINTS) if (re.test(t || "")) return id;
  const quiet = mv && best ? ccLesQuiet(fen, mv, best, ply) : null; if (quiet) return quiet;
  if (ply < 20) return "opening";
  // no tactic named: an endgame lesson that fits the material left
  let n = 0, q = 0, r = 0, m = 0;
  for (const row of new Chess(fen).board()) for (const p of row) if (p && p.type !== "k" && p.type !== "p") { n++; if (p.type === "q") q++; else if (p.type === "r") r++; else m++; }
  if (!n) return "kpawn";
  if (n <= 4 && r && !q && !m) return "rook";
  if (n <= 4 && q && !r && !m) return "queen";
  if (n <= 4 && m && !q && !r) return "minor";
  return null;
}
// the opening lesson whose lines share the most first moves with the game (sans), from the side you played
function ccLesOpening(sans, you) {
  let best = null, len = 3;
  for (const l of CC_LES) {
    const O = CC_LES_OPEN[l.id]; if (!O || O.side !== you) continue;
    for (const ln of O.lines) { let k = 0; while (k < ln.m.length && k < sans.length && ln.m[k][0] === sans[k]) k++; if (k > len) { best = l.id; len = k; } }
  }
  return best;
}
