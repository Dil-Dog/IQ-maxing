/* ABOUT THIS FILE
   Chess lessons, The basics: the teaching boards for the lessons added in v181. Step fields are explained in
   lesson-steps-basics.js. Every position was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  board: [
    { f: "4k3/8/8/8/4N3/8/8/4K3 w - - 0 1", t: "Lines going up the board are files, a to h from White's left. Lines going across are ranks, 1 to 8 from White's side.", h: "e1 e2 e3 e4 e5 e6 e7 e8 a4 b4 c4 d4 f4 g4 h4", t2: "The knight stands where the e-file meets the fourth rank, so its square is e4." },
    { f: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", t: "A move is written as the piece's letter and the square it lands on. The knight's letter is N, because K is the king. Pawns have no letter.", m: "e2e4 e7e5 g1f3", t2: "White played e4, Black played e5, and White played Nf3. An x in a move means it takes something, and a plus sign means check." },
    { f: "7r/5k2/8/8/8/8/5PPP/B5K1 w - - 0 1", t: "Your turn. Bishops, rooks and queens can cross the whole board in one move. Follow your bishop's diagonal all the way.", y: "a1h8", t2: "Bxh8. The bishop went from one corner to the other and won a rook that nothing guarded." },
    { f: "6k1/5pp1/7p/7Q/8/6P1/5P1K/3q4 w - - 0 1", t: "Your turn. Long moves that go backward are the easiest to miss. Follow your queen's lines back toward your own side.", y: "h5d1", t2: "Qxd1. Your queen went all the way back to the first rank and took Black's queen." },
  ],
  outofcheck: [
    { f: "4r1k1/5ppp/8/1B6/8/8/5PPP/4K2R w K - 0 1", t: "Black's rook gives check. There are three ways out: take the piece, put something in between, or move the king.", a: "b5e8 b5e2 e1d2", m: "b5e8", t2: "White took the rook, and that was the best answer here. A block or a king move would have let it get away." },
    { f: "6k1/5ppp/8/8/8/5n2/5PPP/3R2K1 w - - 0 1", t: "A knight jumps, so nothing can block its check. You have to take it or move the king.", a: "f3g1", m: "g2f3", t2: "The pawn took the knight. If two pieces ever give check at once, the king has to move." },
    { f: "rn2kb1r/pp3ppp/4p3/q5B1/3P4/5Q2/PP2PPPP/R3KB1R w KQkq - 0 1", t: "Your turn. The queen on a5 checks your king and attacks your bishop too. Find the one move that answers both.", a: "a5e1 a5g5", y: "g5d2", t2: "Bd2. The bishop blocked the check, got out of danger, and now attacks the queen. Try all three ways out before you choose." },
  ],
  scholar: [
    { f: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", t: "This is the quick mate many beginners lose to. Watch White's bishop and queen both aim at f7.", h: "f7", m: "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7", t2: "Mate on move four. The bishop guards the queen, so the king can't take it. Black's knight attacked the queen but forgot about f7." },
    { f: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", t: "Your turn. You're Black, and the mate on f7 is coming. Stop it with a pawn that also attacks the queen.", a: "h5f7 c4f7", y: "g7g6", t2: "g6. The pawn stands between the queen and f7, and White's queen has to move again." },
    { f: "r1bqkbnr/pppp1p1p/2n3p1/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4", o: "b", t: "White often tries once more with the queen on f3. It's the same threat, down the f-file.", a: "f3f7 c4f7", m: "h5f3 g8f6", t2: "The knight blocks the f-file and comes into the game. White's queen has moved twice for nothing, and Black is doing well." },
    { f: "r1b1k1nr/pppp1ppp/2n2q2/2b1p3/4P3/2NP4/PPP2PPP/R1BQKBNR b KQkq - 0 4", t: "Your turn. The same trick works for Black on f2. White just forgot to guard it.", a: "f6f2 c5f2", y: "f6f2", t2: "Qxf2 is mate. When your own king is still at home, check what aims at f2 or f7 before every move." },
  ],
  attacktwice: [
    { f: "3r2k1/5ppp/8/3n4/8/8/4BPPP/3R2K1 w - - 0 1", t: "White's rook attacks the knight, and Black's rook guards it. Taking now would lose a rook for a knight, so White brings a second attacker.", h: "d5", m: "e2f3 g8f8 f3d5", t2: "Two attackers against one guard won the knight. It couldn't run, because then White's rook would have taken the rook on d8." },
    { f: "3r2k1/5ppp/2p5/3n4/8/5B2/5PPP/3R2K1 w - - 0 1", t: "Here a pawn guards the knight as well. Now it's two attackers against two guards.", h: "d5", a: "f3d5 d1d5 d8d5 c6d5", t2: "If White takes with the bishop, Black takes back, and it's an even trade. Bring one more attacker than they have guards." },
    { f: "r3k2r/ppp1n1pp/5p2/8/8/1P6/PBP2PPP/R3R1K1 w - - 0 1", t: "Your turn. The knight on e7 can't move, because your rook looks through it at the king. Only the king guards it. Attack it again.", h: "e7", a: "e1e7", y: "b2a3", t2: "Ba3. Now your rook and bishop both attack the knight, and Black has no good way to add a second guard." },
  ],
  takeback: [
    { f: "r2q1rk1/ppp2ppp/2np1n2/2b1p3/2B1P1b1/2PP1N1P/PP3PP1/RNBQ1RK1 b - - 0 1", o: "w", t: "Black takes the knight on f3. White can take back with the queen or with the g-pawn.", a: "g4f3", m: "g4f3 d1f3", t2: "The queen took back. Taking with the g-pawn would have opened a hole in front of White's own king." },
    { f: "rnbq1rk1/ppp2ppp/3bpn2/3p4/3P4/3BPNB1/PPPN1PPP/R2QK2R b KQ - 0 1", o: "w", t: "This time two pawns can take back on g3. Which one gives White more?", m: "d6g3 h2g3", a2: "h1h7", t2: "The h-pawn took, and now the rook on h1 has an open road to h7. Ask what each way of taking back opens up." },
    { f: "3r2k1/5ppp/8/6B1/8/8/5PPP/3R2K1 w - - 0 1", t: "Your turn. Black's rook just took on d8. Your rook and your bishop can both take back. Pick the better one.", h: "d8", y: "d1d8", t2: "Rxd8 is mate. Taking with the bishop wins a rook too, but the game would go on. Look at every way to take back before you choose." },
  ],
  bait: [
    { f: "rnbqkb1r/ppp1pppp/3p1n2/8/4P3/2P2N2/PP1P1PPP/RNBQKB1R b KQkq - 0 3", o: "w", t: "Nothing guards White's pawn on e4. Black's knight takes it. Is it really free?", a: "f6e4", m: "f6e4 d1a4 c7c6 a4e4", t2: "The queen gave check on a4 and then took the knight. Black won a pawn and lost a knight." },
    { f: "6k1/5ppp/8/8/8/8/q4PPP/3R2K1 w - - 0 1", t: "Your turn. Black's queen just took a pawn on a2. Look at what it left behind.", y: "d1d8", t2: "Rd8 is mate. The queen went far away for a pawn, and nobody was home to guard the back rank." },
    { f: "4r1k1/p4ppp/8/8/8/8/1P3PPP/R5K1 w - - 0 1", t: "Now you're offered something. The pawn on a7 looks free, but see what happens if your rook takes it.", a: "a1a7", m: "a1a7 e8e1", t2: "Mate. The rook was guarding the first rank. Before you take, ask what they will do next." },
    { f: "4r1k1/5ppp/8/n2b4/8/2N5/5PPP/R5K1 w - - 0 1", t: "Your turn. Black's bishop just took a pawn on d5. Now two pieces look free, but one of them is bait. Take the right one.", a: "a1a5 c3d5", y: "c3d5", t2: "Nxd5. Your rook stayed home and guards the first rank. If it takes the knight on a5, Black's rook gives mate on e1." },
  ],
  center: [
    { f: "4k3/8/8/8/3N4/8/8/N3K3 w - - 0 1", t: "The center is the four squares in the middle. From d4 this knight can go to eight squares. From the corner a knight has only two.", h: "d4 e4 d5 e5", a: "d4b3 d4b5 d4c6 d4e6 d4f5 d4f3 d4e2 d4c2 a1b3 a1c2", t2: "Most pieces do more from the middle of the board." },
    { f: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", t: "Pawns take the center first. Here Black spends two moves on the edge instead.", m: "e2e4 a7a6 d2d4 h7h6", a2: "d4c5 d4e5 e4d5 e4f5", t2: "White's two pawns stand side by side. They guard c5, d5, e5 and f5, so a black knight or bishop can't settle there." },
    { f: "r1bqkb1r/pppp1ppp/2n5/4p3/2B1N3/5N2/PPPP1PPP/R1BQK2R b KQkq - 0 5", t: "Your turn. You're Black. You gave a knight for White's center pawn. Win a piece back with a pawn move in the center.", y: "d7d5", t2: "d5 attacks the bishop and the knight at once, so you get a piece back. And your pawns stand proudly in the center." },
  ],
  queenearly: [
    { f: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", t: "Watch what happens when Black's queen comes out on move two.", m: "e2e4 e7e5 g1f3 d8f6 b1c3 c7c6 d2d4 e5d4 c1g5 f6g6 d1d4", t2: "The bishop attacked the queen, so Black lost a move saving it. White has four pieces out, and Black has only the queen." },
    { f: "rnb1kbnr/pppp1ppp/8/4p1q1/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3", t: "Your turn. Black's queen is out already. Bring out a knight and attack it.", y: "g1f3", t2: "Nf3. You brought out a piece, and Black has to move the queen again. Each time you do this, you win a move." },
    { f: "rnb1kbnr/ppp1pppp/2q5/8/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 4", t: "Your turn. An early queen can even get lost. This one stands on the same diagonal as its king.", a: "c6e8", y: "f1b5", t2: "Bb5. The queen can't leave the diagonal, and if it takes the bishop, your knight takes the queen." },
  ],
  traps: [
    { f: "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5", t: "Black thinks the knight on f3 can't move, because the queen stands behind it. White moves it anyway.", a: "g4d1", m: "f3e5 g4d1 c4f7 e8e7 c3d5", t2: "Mate with two knights and a bishop. It's called Legal's mate. Taking the queen lost the game, and dxe5 would have lost only a pawn." },
    { f: "r1bqkb1r/pppn1ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR w KQkq - 0 6", t: "Traps work for Black too. The pawn on d5 looks free, because the knight on f6 seems stuck in front of the queen.", a: "g5d8", m: "c3d5 f6d5 g5d8 f8b4 d1d2 b4d2 e1d2 e8d8", t2: "White won the queen, but the check on b4 won it right back. Black came out a knight ahead for a pawn. This is the Elephant Trap." },
    { f: "r1bqkbnr/pppp1ppp/8/4N3/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 4", t: "Your turn. You're Black, and White just grabbed the pawn on e5. Bring your queen out and attack two things.", y: "d8g5 e5f7 g5g2 h1f1 g2e4 c4e2 d4f3", t2: "The queen hit the knight and the g2 pawn, and White got greedy. The knight on f3 gives mate, because the bishop can't leave the e-file." },
  ],
});
