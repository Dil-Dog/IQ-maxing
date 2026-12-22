/* ABOUT THIS FILE
   Move labels (brilliant, best, mistake, blunder...) and chess math helpers.
*/
// move classes: own names and marks
const CC_CLS = {
  brilliant: { n: "Brilliant", s: "!!", c: "#1BACA6" },
  only: { n: "Great", s: "!", c: "#5C8BB0" },
  best: { n: "Best", s: "*", c: "#81B64C" }, // shown drawn (CC_GLYPH)
  strong: { n: "Excellent", s: "+", c: "#96BC4B" }, // shown drawn (CC_GLYPH), never as this text
  fine: { n: "Good", s: "✓", c: "#96AF8B" }, // shown drawn (CC_GLYPH)
  book: { n: "Book", s: "=", c: "#A88865" }, // shown drawn (CC_GLYPH)
  inacc: { n: "Inaccuracy", s: "?!", c: "#F0B429" },
  mistake: { n: "Mistake", s: "?", c: "#FF9A4A" },
  miss: { n: "Miss", s: "×", c: "#FF6B5E" },
  blunder: { n: "Blunder", s: "??", c: "#FA412D" },
};
// older saved drills used two extra labels; read them as their chess.com equivalents
Object.defineProperty(CC_CLS, "missWin", { value: CC_CLS.miss, enumerable: false });
Object.defineProperty(CC_CLS, "interesting", { value: CC_CLS.inacc, enumerable: false });
const CC_ORDER = ["brilliant", "only", "best", "strong", "fine", "book", "inacc", "mistake", "miss", "blunder"];
const CC_BAD = ["inacc", "mistake", "miss", "blunder"];
const CC_FOCUS = {
  hang: { n: "Keeping pieces safe", tips: ["Before you let go of a piece, ask: what can take it, and what defends it?", "When your opponent moves, ask what the move attacks before you make your plan.", "Before every move, ask what your opponent's last move attacks.", "After you pick a move, check that the piece you moved is still defended.", "Count attackers and defenders on any piece in front of the enemy pawns."] },
  tactic: { n: "Spotting tactics", tips: ["Undefended pieces are targets. Spot every loose piece on the board, theirs and yours.", "When their king and a rook or queen stand on one line, look for a move that hits both.", "Look at every check, capture and threat first. That's where tricks hide.", "When their king and queen are close together, look for one move that attacks both.", "If a piece of theirs is undefended, look for a way to attack it twice."] },
  king: { n: "King safety", tips: ["Once you've castled, make sure your back rank has an escape square, like h3 or g3.", "Count the attackers near your king. Three or more pieces aiming at it means it's time to defend.", "Castle early, usually by move 10.", "Don't push the pawns in front of your castled king unless you have to.", "When their queen joins the attack, count how many pieces defend your king."] },
  opening: { n: "Opening play", tips: ["Control the center with pawns, then bring out knights before bishops.", "Try not to move the same piece twice in the opening.", "Bring your queen out after your minor pieces, not before."] },
  endgame: { n: "Endgames", tips: ["Put your rooks behind free-running pawns, yours or theirs.", "With few pawns left, one pawn that no enemy pawn can stop often wins the game. Make one.", "With few pieces left, your king is a fighter. March it to the middle.", "A pawn that no enemy pawn can stop should be pushed. Put a rook behind it.", "When you're ahead, trade pieces, not pawns."] },
  calc: { n: "Calculation", tips: ["Before you move, picture your opponent's best reply.", "When things get sharp, look one move further than feels needed.", "When nothing is happening, move your worst piece to a better square."] },
};
const CC_PN = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const CC_PV = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const ccWin = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
const ccMate = s => Math.abs(s) > 29000;
const ccMateIn = s => Math.ceil((30000 - Math.abs(s)) / 2);
const ccCp = s => ccMate(s) ? (s > 0 ? 2000 : -2000) : Math.max(-1500, Math.min(1500, s));
const ccAcc = loss => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
const ccKey = fen => fen.split(" ").slice(0, 4).join(" ");
let CC_BOOKMAP = null;
function ccBookMap() {
  if (CC_BOOKMAP) return CC_BOOKMAP; CC_BOOKMAP = new Map();
  // A position is named only for what has really been played (v178): the opening every book line through it shares, or
  // the line that ends there, or their family ("Sicilian Defense"), or the last opening finished on the way. After 1.e4 alone: no name.
  const at = new Map(), fam = n => ({ "Caro-Kann": "Caro-Kann Defense", "Two Knights": "Two Knights Defense", "Open Sicilian": "Sicilian Defense", English: "English Opening" })[n.split(",")[0]] || n.split(",")[0];
  const walk = (line, f) => { const g = new Chess(), us = line.split(" "); us.forEach((u, i) => { g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); f(ccKey(g.fen()), i === us.length - 1, i); }); };
  const NAMED = CC_BOOK.concat([["Sicilian Defense", "e2e4 c7c5"], ["Queen's Gambit", "d2d4 d7d5 c2c4"], ["Benko Gambit", "d2d4 g8f6 c2c4 c7c5 d4d5 b7b5 c4b5 a7a6"]]);
  // names that only become true at a later half-move than the one where the book line stands alone, and what to say until then ("" = nothing) (v178)
  const FROM = { "Open Sicilian": [5, "Sicilian Defense"], "Sicilian Defense, Taimanov": [8, "Sicilian Defense"], "Nimzo-Indian Defense": [6, ""], "Queen's Indian Defense": [6, ""], "Four Knights Game": [6, ""], "Benko Gambit": [6, "Benoni Defense"] };
  for (const [name, line] of NAMED) walk(line, (k, end, i) => { const p = at.get(k) || { all: new Set(), end: "" }, F = FROM[name]; p.all.add(F && i + 1 < F[0] ? F[1] : name); if (end) p.end = name; at.set(k, p); });
  for (const [, line] of NAMED) { let last = ""; walk(line, k => { const p = at.get(k), f = new Set([...p.all].map(fam)); const name = p.end || ((p.all.size === 1 ? [...p.all][0] : f.size === 1 ? [...f][0] : "") || last); if (name) last = name; if (!CC_BOOKMAP.get(k) || name) CC_BOOKMAP.set(k, { name }); }); }
  // continuations for the bots
  CC_BOOKMAP.next = new Map();
  for (const [, line] of CC_BOOK) { const g = new Chess(); for (const u of line.split(" ")) { const k = ccKey(g.fen()); const a = CC_BOOKMAP.next.get(k) || []; if (!a.includes(u)) a.push(u); CC_BOOKMAP.next.set(k, a); g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } }
  return CC_BOOKMAP;
}
const ccUci = m => m.from + m.to + (m.promotion || "");
const ccMat = g => { let w = 0, b = 0; for (const row of g.board()) for (const p of row) if (p) { if (p.color === "w") w += CC_PV[p.type]; else b += CC_PV[p.type]; } return { w, b }; };
function ccSan(fen, uci) { try { const g = new Chess(fen); const m = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" }); return m ? m.san : uci; } catch (e) { return uci; } }
function ccLineSan(fen, pv, n) { const g = new Chess(fen), out = []; for (const u of pv.slice(0, n)) { const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); if (!m) break; out.push(m.san); } return out; }
// first sentence of a coach note; a move number like "37. d8=Q" is not the end of a sentence (v131)
const ccFirst = s => String(s || "").split(/(?<!(?:^|\s)\d+\.)(?<=\.) (?=[A-Z])/)[0];
// the same with move numbers, so it's clear whose move it is: "2. e5", "2… e5", "2… e5 3. d4 d6" (v131)
const ccMoveNo = fen => { const f = fen.split(" "); return { n: +(f[5] || 1), b: f[1] === "b" }; };
function ccSanN(fen, uci) { const { n, b } = ccMoveNo(fen); return `${n}${b ? "…" : "."} ${ccSan(fen, uci)}`; }
function ccLineNum(fen, pv, k) {
  let { n, b } = ccMoveNo(fen); const out = [];
  ccLineSan(fen, pv, k).forEach((s, j) => { out.push(j === 0 ? `${n}${b ? "…" : "."} ${s}` : b ? s : `${n}. ${s}`); if (b) n++; b = !b; });
  return out.join(" ");
}
