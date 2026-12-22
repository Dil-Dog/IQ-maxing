/* ABOUT THIS FILE
   Chess lessons, Attack and defense: the teaching boards for the lessons added in v181. Step fields are explained in
   lesson-steps-basics.js. Every position was checked with Stockfish 16. "crosscheck" is the lesson about answering a check
   with a check: we found no Lichess puzzles that start with you ahead, so the first idea (give material back) was dropped.
*/
Object.assign(CC_LES_STEPS, {
  openlines: [
    { f: "r4rk1/ppp2ppp/8/5PP1/8/8/PPP5/1K1Q2R1 w - - 0 1", t: "White's rook is on the g-file, but pawns are in the way. White offers one to clear the road.", h: "g5 g7", m: "f5f6 g7f6 g5f6", a2: "g1g8", t2: "Now the rook gives check down the open g-file. The pawn in front of Black's king is gone for good." },
    { f: "r4rk1/pp3p1p/6p1/7P/8/8/PPPQ1PP1/2K4R w - - 0 1", t: "White can push this pawn to h6 or take on g6. Pushing would shut the h-file, and then the rook can't get in.", a: "h5h6 h5g6", m: "h5g6 f7g6", a2: "h1h7 d2h6", t2: "Taking opened it. The rook already attacks h7, and the queen comes to h6 next. When you attack a king, trade pawns and don't lock them." },
    { f: "5rk1/5pp1/7p/4Q1P1/8/8/PP6/1K4R1 w - - 0 1", t: "Your turn. Your own pawn stands between your rook and Black's king. Make it take something and open the road.", a: "g1g7", y: "g5h6", t2: "gxh6. The rook sees all the way to g7 now, and your queen threatens mate there." },
  ],
  centerking: [
    { f: "r1bqkb1r/ppp2ppp/2n5/3p4/2Bpn3/5N2/PPP2PPP/RNBQR1K1 w kq - 0 7", t: "Black's king is still on e8, and White's rook looks down the e-file. White gives a bishop to clear the pawn on d5.", a: "e1e8", m: "c4d5 d8d5 b1c3", a2: "c3d5 c3e4 e1e8", t2: "The knight attacks the queen and the knight on e4. If the pawn takes it, White's queen takes Black's. White gets the piece back." },
    { f: "r1bqk1nr/pp1nbppp/2p1p3/3pP3/3P4/3B1N2/PPP2PPP/RNBQ1RK1 w kq - 0 1", t: "Here Black's king is on e8 too, but the pawns in the middle are locked. No file leads to it yet.", h: "d4 e5 d5 e6", t2: "So the question is always the same: can you open the middle? Look for a pawn trade or a push, and do it before they castle." },
    { f: "r2qkb1r/pp1n1ppp/2p1p3/3P4/8/5N2/PPP1QPPP/R1B1R1K1 w kq - 0 1", t: "Your turn. Your queen and rook wait on the e-file, and Black hasn't castled. Open it.", a: "e2e8", y: "d5e6", t2: "dxe6. One pawn trade, and the king is under fire. If Black takes back, your queen takes on e6 with check." },
  ],
  counterattack: [
    { f: "5rk1/5p1p/p4Pp1/1p6/2b5/8/3Q1PPP/R4RK1 w - - 0 1", t: "Black's bishop attacks the rook on f1. White could save it. But White has something bigger.", a: "c4f1", m: "d2h6 c4f1 h6g7", t2: "White let the rook go and gave mate on g7. When something of yours is attacked, look for a bigger threat before you save it." },
    { f: "4r1k1/5p1p/p4Pp1/8/1b6/8/3Q1PPP/6K1 w - - 0 1", t: "Be careful, though. Now the bishop attacks White's queen, and White tries the same idea.", a: "b4d2", m: "d2h6 e8e1", t2: "Re1 is mate, and White's threat came too late. Before you let something go, check that they have no check that spoils your threat." },
    { f: "r3kb1r/pp1q1ppp/5n2/4p3/3N4/8/PPP1BPPP/R2Q1RK1 w kq - 0 1", t: "Your turn. A pawn attacks your knight. Don't save it. Look at Black's king and queen.", a: "e5d4", y: "e2b5", t2: "Bb5. The bishop pins the queen to the king. If Black takes your knight, you take the queen." },
  ],
  crosscheck: [
    { f: "8/6pk/7p/3q4/Q7/3P4/P5KP/8 w - - 0 1", t: "Black's queen gives check. White could move the king, but there's a better answer.", a: "d5g2", m: "a4e4 d5e4 d3e4", t2: "The queen blocked the check and gave check itself, so Black had to trade queens. White is a pawn ahead in a simple ending." },
    { f: "4k3/8/8/8/4K1r1/8/8/4R3 w - - 0 1", t: "A king can never give check itself, but it can step out of the way of a piece that does. Watch it leave the e-file.", a: "g4e4", m: "e4f3 e8d7 f3g4", t2: "The king attacked the rook and opened the e-file with check. Black had to answer the check, so the rook was lost." },
    { f: "6k1/pp4pp/8/3R4/2B5/8/5PPP/1q4K1 w - - 0 1", t: "Your turn. Black's queen gives check. Block it with your rook, and see what opens behind it.", a: "b1g1", y: "d5d1", t2: "Rd1+. Your bishop now checks the king, and your rook attacks the queen. Black must answer the check, so the queen is lost." },
  ],
  swindle: [
    { f: "1r4k1/5ppp/8/8/8/7P/q4PP1/3R2K1 w - - 0 1", t: "White is a queen behind, but the game isn't over. White puts the rook where it can do harm and waits for a mistake.", m: "d1e1 b8b2 e1e8", t2: "Black attacked f2 and left the back rank, and it was mate. When you're losing, set a new problem with every move." },
    { f: "6k1/3q1p1p/6p1/8/4N3/8/5PPP/6K1 w - - 0 1", t: "Your turn. You only have a knight against a queen. But Black just moved that queen to d7 without looking. What does that allow?", y: "e4f6", t2: "Check. The king has to move, and then your knight takes the queen. When you're losing, look hard at every move they make." },
    { f: "6q1/pp5r/8/3k4/8/8/1Q4P1/1K6 w - - 0 1", t: "Your turn. You're a whole rook behind. Before you give up, look at every check.", y: "b2b3", also: "b2a2", t2: "Check. The king has to step aside, and your queen takes the queen on g8. One check turned the game around." },
  ],
});
