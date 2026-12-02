/* ABOUT THIS FILE
   Chess lessons: the course outline. Five units, 36 lessons. Each lesson has a name, a one-line summary and
   "look" (what to look for, said when a Try move misses). The teaching boards for each lesson are in the
   lesson-steps-*.js files, and the practice puzzles in lesson-puzzles.js.
*/
const CC_LES_UNITS = [
  { id: "basics", n: "The basics", d: "Checkmate, the special moves, and how to start a game." },
  { id: "tactics", n: "Tactics", d: "Short tricks that win material. Most games are decided by one of these." },
  { id: "mates", n: "Checkmate patterns", d: "The mating nets that come up again and again." },
  { id: "endgames", n: "Endgames", d: "Fewer pieces, sharper rules. Kings fight and pawns become queens." },
  { id: "attack", n: "Attack and defense", d: "Going after the king, and holding on when it's yours." },
];
const CC_LES = [
  { id: "check", u: "basics", n: "Check and checkmate", d: "Attack the king so it has no way out.", look: "Look for a check that leaves the king no square." },
  { id: "castle", u: "basics", n: "Castling", d: "Tuck the king away and bring a rook out in one move.", look: "Is castling part of the answer here?" },
  { id: "enpassant", u: "basics", n: "En passant", d: "A pawn that jumps past yours can still be taken.", look: "Did a pawn just jump two squares past one of yours?" },
  { id: "promote", u: "basics", n: "Promotion", d: "A pawn that reaches the last rank becomes a queen.", look: "Which pawn is closest to promoting, and what stops it?" },
  { id: "opening", u: "basics", n: "Opening principles", d: "Take the center, develop, castle early.", look: "Your opponent broke a rule of the opening. How do you punish it?" },
  { id: "hanging", u: "tactics", n: "Hanging pieces", d: "Take what's free, and keep your own pieces guarded.", look: "Find a piece that is attacked and not defended." },
  { id: "fork", u: "tactics", n: "Forks", d: "One piece attacks two at once.", look: "Which of your pieces can attack two things at once?" },
  { id: "pin", u: "tactics", n: "Pins", d: "A piece that can't move without exposing a bigger one.", look: "Look for two enemy pieces on one line, the bigger one behind." },
  { id: "skewer", u: "tactics", n: "Skewers", d: "Attack the big piece so it moves and exposes the one behind.", look: "Look for two enemy pieces on one line, the bigger one in front." },
  { id: "discovered", u: "tactics", n: "Discovered attacks", d: "Move one piece and unmask the one behind it.", look: "Which of your pieces is blocking another one's line?" },
  { id: "double", u: "tactics", n: "Double check", d: "Two checks at once. Only a king move helps.", look: "Can you give check with two pieces at once?" },
  { id: "removedef", u: "tactics", n: "Removing the defender", d: "Capture the piece that guards the target.", look: "What defends the piece you want, and can you take it?" },
  { id: "deflect", u: "tactics", n: "Deflection", d: "Drag a defender away from its job.", look: "Which enemy piece has an important job? Make it leave." },
  { id: "decoy", u: "tactics", n: "Decoys", d: "Lure a piece onto a square where it gets hit.", look: "Can a sacrifice pull a piece onto a bad square?" },
  { id: "zwischen", u: "tactics", n: "In-between moves", d: "Before you take back, look for something stronger.", look: "Before the obvious move, look for a check or a bigger threat." },
  { id: "trapped", u: "tactics", n: "Trapped pieces", d: "A piece with no safe squares can be hunted down.", look: "Which enemy piece has run out of safe squares?" },
  { id: "sac", u: "tactics", n: "Sacrifices", d: "Give material to get more back.", look: "What if you gave something up? Look at the forcing moves." },
  { id: "backrank", u: "mates", n: "Back-rank mate", d: "A king stuck behind its own pawns.", look: "Is the king boxed in on the back rank?" },
  { id: "smothered", u: "mates", n: "Smothered mate", d: "A knight mates a king hemmed in by its own pieces.", look: "Is the king surrounded by its own pieces? Think knight." },
  { id: "anastasia", u: "mates", n: "Anastasia's mate", d: "Knight and rook trap the king on the edge.", look: "Can a knight close the escape squares while a rook checks on the edge?" },
  { id: "arabian", u: "mates", n: "Arabian mate", d: "Rook and knight in the corner.", look: "Look at the corner: a knight guarding a rook next to the king." },
  { id: "hook", u: "mates", n: "Hook mate", d: "Rook, knight and pawn hold each other up.", look: "A rook check next to the king, guarded by a knight." },
  { id: "boden", u: "mates", n: "Boden's mate", d: "Two bishops on crossing diagonals.", look: "Two bishops can cover the squares around a castled king." },
  { id: "bishops", u: "mates", n: "Two-bishop mate", d: "Bishops side by side sweep the king away.", look: "Line your bishops up on neighbouring diagonals." },
  { id: "dovetail", u: "mates", n: "Dovetail mate", d: "The queen checks up close and the king's own pieces block it in.", look: "Can your queen check from right next to the king, with backup?" },
  { id: "mate2", u: "mates", n: "Mate in two", d: "A forcing move, then the finish.", look: "Start with checks. Which one leaves the fewest replies?" },
  { id: "mate3", u: "mates", n: "Mate in three", d: "Keep forcing until the king runs out of squares.", look: "Checks first, then captures, then threats." },
  { id: "kpawn", u: "endgames", n: "King and pawn", d: "The king becomes a fighter in the endgame.", look: "Count the moves: who gets there first?" },
  { id: "opposition", u: "endgames", n: "Opposition", d: "When kings face off, the side to move gives way.", look: "Put your king opposite theirs and make them move." },
  { id: "passed", u: "endgames", n: "Passed pawns", d: "A pawn with no pawns in its way wants to run.", look: "Which pawn can run, and what stops it?" },
  { id: "rook", u: "endgames", n: "Rook endgames", d: "Active rooks, behind passed pawns.", look: "Where is your rook most active?" },
  { id: "queen", u: "endgames", n: "Queen endgames", d: "Checks, mates, and stalemate traps.", look: "Look at every check, and watch out for stalemate." },
  { id: "minor", u: "endgames", n: "Bishop and knight endings", d: "Small pieces, big differences.", look: "Knights fork, bishops cover long lines. Use yours." },
  { id: "kingattack", u: "attack", n: "Attacking the king", d: "Open lines and bring more attackers than defenders.", look: "Count attackers and defenders near the king." },
  { id: "defense", u: "attack", n: "Defending", d: "Find the move that stops every threat.", look: "What does your opponent threaten? Stop it first." },
  { id: "quiet", u: "attack", n: "Quiet moves", d: "Sometimes the best move is not a check or a capture.", look: "No check or capture works here. Look for a calm move with a big threat." },
];
const CC_LES_STEPS = {};
const ccLes = id => CC_LES.find(l => l.id === id);
