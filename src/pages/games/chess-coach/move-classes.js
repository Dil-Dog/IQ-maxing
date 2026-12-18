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
  for (const [name, line] of CC_BOOK) { const g = new Chess(); for (const u of line.split(" ")) { g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); const k = ccKey(g.fen()); const cur = CC_BOOKMAP.get(k); if (!cur || cur.d < g.history().length) CC_BOOKMAP.set(k, { name, d: g.history().length }); } }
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
// what a line wins for the side to move: { net (pawns), took: [pieces taken from the other side], lost: [...] }
function ccLineGain(fen, pv, plies) {
  const g = new Chess(fen), me = g.turn(), took = [], lost = [];
  let n = Math.min(plies, pv.length); if (n > 1 && n % 2 === 1 && pv.length > n) n++;
  for (let i = 0; i < n; i++) { const u = pv[i]; const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); if (!m) break; if (m.captured) (m.color === me ? took : lost).push(m.captured); }
  const v = a => a.reduce((s, p) => s + CC_PV[p], 0);
  return { net: v(took) - v(lost), took, lost };
}
const ccArt = p => (p === "e" ? "an " : "a ") + CC_PN[p];
function ccWinWord(gain, victim) { // gain from ccLineGain
  const big = gain.took.slice().sort((a, b) => CC_PV[b] - CC_PV[a])[0];
  const bigLost = gain.lost.slice().sort((a, b) => CC_PV[b] - CC_PV[a])[0];
  if (gain.net >= 1.5 && big === "r" && bigLost && (bigLost === "n" || bigLost === "b") && gain.net < 3) return "wins a rook for a smaller piece";
  if (big && CC_PV[big] >= 3 && (!bigLost || CC_PV[bigLost] < CC_PV[big])) return `wins ${victim ? victim + " " : "a "}${CC_PN[big]}`;
  if (gain.net >= 2) return "wins material";
  if (gain.net >= 1) return "wins a pawn";
  return "";
}

