/* ABOUT THIS FILE
   Chess Coach: which lesson covers a mistake. The game review reads the coach's words about a move (what it
   allowed, and what the better move did) plus the position, and names the lesson that teaches that idea.
   Quiet mistakes with no tactic are read off the board (positional-lessons.js). Also finds the opening lesson
   whose lines the game followed.
*/
// [pattern in the coach's words (see explain-*.js), lesson id], checked in order; an id that isn't in the course is passed over
const CC_LES_HINTS = [
  [/back row/, "backrank"], [/checkmate in ([3-9]|10)\b/i, "mate3"], [/checkmate/i, "mate2"],
  [/ at once/, "fork"], [/can't move without exposing/, "pin"], [/When it moves, the|, with the \w+ behind it/, "skewer"],
  [/steps out of the way|opens a line for/, "discovered"], [/It promotes|pawn run through|pawn through to promote/, "passed"],
  [/stops guarding/, "removedef"], [/a rook for a|queen for a|capture doesn't work|with the wrong piece/, "value"],
  [/was under attack|A cheaper piece can take|isn't guarded enough|Nothing guards|you lose the (?:queen|rook|bishop|knight)/, "safe"],
  [/for free|was under attack|guard|cheaper piece|forgets to take back|you lose the (?:queen|rook|bishop|knight)|(?:It wins|to take) the (?:queen|rook|bishop|knight)/, "hanging"],
  [/shield .* king|start an attack/, "defense"], [/king in the middle|can't castle anymore/, "castle"], [/queen comes out early|a new piece into|shuts in|edge of the board/, "opening"],
  [/pawns on the same line|a pawn alone,/, "weakpawns"], [/The best reply is .* It attacks the|you lose (?:the|two|three|four) pawn/, "safe"], [/Trades help the side/, "trade"],
];
// the lesson for one mistake: t = what the coach said, fen = the position before it, ply = move index from 0,
// mv = the move played and best = the better move (uci), for the quiet, positional ones
function ccLesFor(t, fen, ply, mv, best) {
  for (const [re, id] of CC_LES_HINTS) if (re.test(t || "") && ccLes(id)) return id;
  const quiet = mv && best ? ccLesQuiet(fen, mv, best, ply) : null; if (quiet) return quiet;
  if (ply < 20) return "opening";
  // no tactic named: an endgame lesson that fits the material left
  let n = 0, q = 0, r = 0, m = 0; const g = new Chess(fen), side = { w: "", b: "" }; // side: each side's pieces, pawns too, without the king
  for (const row of g.board()) for (const p of row) if (p && p.type !== "k") { side[p.color] += p.type; if (p.type === "p") continue; n++; if (p.type === "q") q++; else if (p.type === "r") r++; else m++; }
  const me = side[g.turn()], op = side[g.turn() === "w" ? "b" : "w"];
  const id = !op && me.includes("q") ? "queenmate" : !op && me.includes("r") ? "rookmate" : n === 2 && me.includes("r") && op.includes("r") && me.length + op.length <= 5 ? "lucena" : "";
  if (id && ccLes(id)) return id;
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
