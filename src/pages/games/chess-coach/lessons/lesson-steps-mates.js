/* ABOUT THIS FILE
   Chess lessons, unit 3 (Checkmate patterns): the teaching boards for each lesson's Learn part.
   Step fields are explained in lesson-steps-basics.js. Every position here was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  backrank: [
    { f: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", t: "The king is tucked behind three pawns that never moved. That looks safe, until a rook arrives.", h: "f7 g7 h7", m: "e1e8",
      t2: "Re8 is mate. The rook covers the back rank, and the king's own pawns block every other square. This is the back-rank mate, and it ends thousands of games." },
    { f: "6k1/5pp1/7p/8/8/8/5PPP/4R1K1 w - - 0 1", t: "The cure is an escape square, often called luft. With the pawn on h6, the king has h7.", h: "h7", m: "e1e8 g8h7",
      t2: "Now Re8+ is only a check and the king walks to h7. Make luft before your back rank becomes a problem." },
    { f: "r5k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1", t: "Your turn. Black's rook is the only guard of the back rank. Break through.", y: "e2e8 a8e8 e1e8",
      t2: "Re8+ forced Rxe8, and your second rook took back with mate. Two attackers beat one defender." },
  ],
  smothered: [
    { f: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", t: "The king is surrounded by its own rook and pawns. Nothing can block a knight check.", m: "g5f7",
      t2: "Nf7 is checkmate. The king is smothered by its own pieces." },
    { f: "r6k/6pp/7N/8/2Q5/8/8/6K1 w - - 0 1", t: "The famous version starts with a queen sacrifice. The knight on h6 guards g8.", a: "c4g8", m: "c4g8 a8g8 h6f7",
      t2: "Qg8+ had to be taken by the rook, which boxed the king in. Then Nf7 was mate." },
    { f: "1r5k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1", t: "Your turn. Smother the king.", y: "d5g8 b8g8 h6f7",
      t2: "Qg8+ forced Rxg8, and then Nf7 was smothered mate." },
    { f: "r1bqkb1r/pp1npppp/2p2n2/8/3PN3/8/PPP1QPPP/R1B1KBNR w KQkq - 4 6", t: "Your turn. A king that never moved can be smothered too. Your queen pins the e7 pawn, so it can't take on d6.", y: "e4d6",
      t2: "Nd6 is mate. The king's own pieces fill every square around it, and the pinned pawn can't capture the knight." },
  ],
  anastasia: [
    { f: "8/4Nppk/8/8/8/8/8/K2R4 w - - 0 1", t: "Anastasia's mate: a knight on e7 covers g8 and g6, and the king's own pawn blocks g7.", h: "g8 g6", m: "d1h1",
      t2: "Rh1 is mate. The king is stuck on the edge with no squares left." },
    { f: "1q3r1k/4Nppp/8/7Q/8/5R2/5PPP/6K1 w - - 0 1", t: "Your turn. The knight is in place. Open the h-file and finish.", y: "h5h7 h8h7 f3h3",
      t2: "Qxh7+ forced Kxh7, and then Rh3 was Anastasia's mate." },
  ],
  arabian: [
    { f: "7k/8/5N2/8/8/8/8/6RK w - - 0 1", t: "The Arabian mate is one of the oldest recorded checkmates. The knight on f6 guards g8 and h7.", h: "g8 h7", m: "g1g8",
      t2: "Rg8 is mate. The knight guards the rook, the rook covers the g-file, and the corner king has nowhere to go." },
    { f: "7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1", t: "Your turn. Mate in one with rook and knight.", y: "b7h7",
      t2: "Rh7 is mate. The knight protects the rook and covers g8." },
  ],
  hook: [
    { f: "5k2/5pp1/5N2/6P1/8/8/8/4R1K1 w - - 0 1", t: "The hook mate: a rook, guarded by a knight, guarded by a pawn.", m: "e1e8",
      t2: "Re8 is mate. The knight on f6 guards the rook and g8, the pawn guards the knight, and the king's own pawn blocks g7." },
    { f: "2k5/1pp5/2N5/1P6/8/8/8/3R2K1 w - - 0 1", t: "Your turn. The same pattern on the other side.", y: "d1d8",
      t2: "Rd8 is the hook mate. Each piece holds up the next." },
  ],
  boden: [
    { f: "2kr4/p2n4/8/8/5B2/3B4/8/6K1 w - - 0 1", t: "Boden's mate uses two bishops on crossing diagonals. One already covers b8 and c7.", a: "f4b8", m: "d3a6",
      t2: "Ba6 is mate. The king's own rook and knight block the other squares." },
    { f: "2kr4/pp1n4/2p5/8/5B2/2QB4/8/6K1 w - - 0 1", t: "Your turn. The b7 pawn is in the way. Get rid of it.", y: "c3c6 b7c6 d3a6",
      t2: "Qxc6+ forced bxc6, and then Ba6 was Boden's mate." },
  ],
  bishops: [
    { f: "7k/7p/8/8/2B5/8/8/2B3K1 w - - 0 1", t: "Two bishops side by side on the diagonals sweep the king off the board. One covers g8 already.", a: "c4g8", m: "c1b2",
      t2: "Bb2 is mate. One bishop checks on the long diagonal, the other covers g8, and the king's own pawn blocks h7." },
    { f: "k7/p7/8/8/5B2/8/8/5BK1 w - - 0 1", t: "Your turn. One bishop covers b8. Bring the other one to the long diagonal.", y: "f1g2",
      t2: "Bg2 is mate." },
  ],
  dovetail: [
    { f: "2b5/1pk4q/8/4P3/8/8/8/3Q2K1 w - - 0 1", t: "Here is the full dovetail. A queen diagonally next to the king covers every square around it except two. Black's own pawn and bishop fill those two.", h: "b7 c8", m: "d1d6",
      t2: "Qd6 is mate. The e5 pawn guards the queen, and the king's own pieces on b7 and c8 shut it in." },
    { f: "3qk3/8/8/8/2B5/8/8/5QK1 w - - 0 1", t: "In a dovetail mate the queen checks from right beside the king, guarded by another piece.", m: "f1f7",
      t2: "Qf7 is mate. The bishop guards the queen, the queen covers the squares around the king, and Black's own queen blocks d8." },
    { f: "3kq3/Q7/8/8/5B2/8/8/6K1 w - - 0 1", t: "Your turn. Find the dovetail mate.", y: "a7c7",
      t2: "Qc7 is mate, guarded by the bishop." },
  ],
  mate2: [
    { f: "8/7k/R7/8/8/8/8/1R4K1 w - - 0 1", t: "Most mates take more than one move. Two rooks work like a ladder: one guards a row, the other checks on the next.", m: "b1b7 h7g8 a6a8",
      t2: "Rb7+ pushed the king to the back rank, and Ra8 was mate." },
    { f: "6k1/3r1ppp/8/8/8/8/1Q3PPP/3R2K1 w - - 0 1", t: "Your turn. Mate in two. Start with a check.", y: "b2b8 d7d8 b8d8",
      t2: "Qb8+ forced Rd8, and Qxd8 was mate. Checks leave your opponent the fewest replies, so look at them first." },
  ],
  mate3: [
    { f: "8/8/7k/R7/8/8/8/1R4K1 w - - 0 1", t: "Long mates are built from forcing moves. Watch the rooks climb.", m: "b1b6 h6g7 a5a7 g7f8 b6b8",
      t2: "Each time, one rook checked and the other stopped the king from coming forward. The third check, Rb8, was mate." },
    { f: "r5k1/5ppp/8/8/8/1Q6/6PP/5RK1 w - - 0 1", t: "Your turn. Mate in three. Look at checks first, then captures, then threats. Forcing moves leave few replies, so you can see far ahead.", y: "b3f7 g8h8 f7f8 a8f8 f1f8",
      t2: "Qxf7+ sent the king to the corner. Qf8+ gave up the queen to drag the rook over, and Rxf8 was mate. In the Try and Test, every puzzle is a forced mate in three." },
  ],
});
