/* ABOUT THIS FILE
   Chess lessons, unit 2 (Tactics): the teaching boards for each lesson's Learn part.
   Step fields are explained in lesson-steps-basics.js. Every position here was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  hanging: [
    { f: "4k3/8/2n5/8/8/8/8/2R1K3 w - - 0 1", t: "A piece is hanging when it's attacked and nothing defends it. The rook attacks the knight on c6, and no black piece guards it.", a: "c1c6", m: "c1c6",
      t2: "So White simply takes it. Free material is the easiest win in chess, and it's missed all the time." },
    { f: "4k3/3p4/2n5/8/8/8/8/2R1K3 w - - 0 1", t: "Now the d7 pawn guards the knight. If you take it, Black takes back, and you've given a rook for a knight. That's a bad deal.", a: "c1c6", h: "d7",
      t2: "Before you capture, count. Who attacks, who defends, and what is each piece worth? A rook is worth about five pawns, a knight or bishop three." },
    { f: "r3k2r/ppp2ppp/8/4b3/8/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1", t: "Your turn. One black piece is hanging. Take it.", y: "f3e5",
      t2: "Nxe5 wins a whole bishop. Nothing on Black's side was guarding it." },
  ],
  fork: [
    { f: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", t: "A fork is one piece attacking two targets at once. Knights are the best forkers, because their jumps are hard to see coming.", m: "d5c7", a2: "c7e8 c7a8",
      t2: "Nc7+ checks the king and hits the rook on a8. Black must move the king, and then the rook falls." },
    { f: "4k3/8/8/2n1n3/8/2PP4/8/4K3 w - - 0 1", t: "Any piece can fork, even a pawn.", m: "d3d4", a2: "d4c5 d4e5",
      t2: "d4 attacks both knights. Only one can escape, so White wins the other for a pawn." },
    { f: "r3k2r/ppp1bppp/8/1N6/8/8/PPP2PPP/R3K2R w KQkq - 0 1", t: "Your turn. Find the knight fork.", y: "b5c7",
      t2: "Nxc7+ grabs a pawn with check and hits the rook on a8. After the king moves, the rook is yours." },
  ],
  pin: [
    { f: "4k3/8/2n5/8/B7/8/8/4K3 w - - 0 1", t: "A pin traps a piece in front of a more valuable one. The bishop lines up the knight and the king.", a: "a4e8", h: "c6",
      t2: "The knight can't move at all, because that would put its own king in check." },
    { f: "4k3/1p6/2n5/8/B2P4/8/8/4K3 w - - 0 1", t: "Pinned pieces are targets. Attack them again.", m: "d4d5", a2: "a4e8 d5c6",
      t2: "After d5, a pawn attacks the knight and it can't run. It's lost." },
    { f: "7k/6q1/8/8/8/2P5/5BPP/6K1 w - - 0 1", t: "Your turn. Black's queen and king stand on the same diagonal. Pin the queen.", y: "f2d4",
      t2: "Bd4 pins the queen to the king. It can't step off the line, so Black loses the queen for a bishop." },
    { f: "3r1rk1/1b3p2/6p1/8/2B5/6Q1/5PPP/6K1 w - - 0 1", t: "Your turn. A pinned piece is a poor guard. The f7 pawn seems to protect g6, but the bishop on c4 pins it to the king. Take on g6.", y: "g3g6",
      t2: "Your queen is safe there. If the f7 pawn took it, Black's own king would stand in the bishop's line." },
  ],
  skewer: [
    { f: "8/1q6/8/3k4/8/8/4B3/6K1 w - - 0 1", t: "A skewer is a pin turned around: the more valuable piece is in front. Watch the bishop.", m: "e2f3", a2: "f3b7",
      t2: "Bf3+ checks the king. When the king steps off the diagonal, the queen behind it is open, and White takes it." },
    { f: "7R/8/8/4k3/8/8/7K/4q3 w - - 0 1", t: "Your turn. The black king and queen stand on the same file. Skewer them.", y: "h8e8",
      t2: "Re8+ checks the king. It must leave the e-file, and then Rxe1 wins the queen." },
  ],
  discovered: [
    { f: "3q4/6k1/8/8/3N4/8/8/3RK3 w - - 0 1", t: "In a discovered attack, one piece moves out of the way and unmasks the piece behind it. Here the knight blocks the rook's line to the queen.", a: "d1d8", m: "d4f5", a2: "d1d8 f5g7",
      t2: "Nf5+ checks the king and opens the rook's line at the same time. Black must answer the check, so the queen falls." },
    { f: "1n1q2k1/5ppp/8/8/8/3B4/5PPP/3Q2K1 w - - 0 1", t: "Your turn. Your bishop stands between the two queens. Move it with check.", y: "d3h7",
      t2: "Bxh7+! The king has to deal with the check, and your queen takes the queen on d8." },
  ],
  double: [
    { f: "4k3/8/8/8/4B3/8/8/4RK2 w - - 0 1", t: "In a double check, two pieces give check at once.", m: "e4c6", a2: "c6e8 e1e8",
      t2: "The bishop checks from c6 and the rook checks along the e-file. You can't block two lines or capture two pieces in one move, so the king has to move." },
    { f: "3qkb2/3p1p2/8/8/4N3/8/8/4R1K1 w - - 0 1", t: "Your turn. The king is boxed in by its own pieces. Find the double check.", y: "e4d6",
      t2: "Double check and mate. The rook covers e7, and the king's own pieces block every other square." },
  ],
  removedef: [
    { f: "r4rk1/ppp2ppp/5n2/6BQ/8/3B4/PPP2PPP/R4RK1 w - - 0 1", t: "Besides the king, only the knight on f6 guards h7. White's queen and bishop are both aiming there.", a: "h5h7 d3h7", h: "f6", m: "g5f6 g7f6 h5h7",
      t2: "White took the defender with the bishop. Black took back on f6, so only the king was left to guard h7, and Qxh7 was checkmate." },
    { f: "1q3rk1/5ppp/5n2/7Q/8/3B4/PPP3PP/5RK1 w - - 0 1", t: "Your turn. The same knight guards h7. Remove it.", y: "f1f6",
      t2: "Rxf6! If gxf6, Qxh7 is mate. The defender is gone either way." },
  ],
  deflect: [
    { f: "2r3k1/2P2ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", t: "Deflection pulls a defender away from its job. The rook on c8 is the only thing stopping the c7 pawn.", h: "c8", m: "d1d8 c8d8 c7d8q",
      t2: "Rd8+ forced the rook to capture, and the pawn took back on d8 to make a new queen. It's even checkmate." },
    { f: "1r4k1/1P3ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", t: "Your turn. Black's rook blocks your pawn. Deflect it.", y: "c1c8 b8c8 b7c8q",
      t2: "Rc8+ forced Rxc8, out of your pawn's way. The pawn took back on c8, and the new queen gives checkmate." },
  ],
  decoy: [
    { f: "6k1/6pp/8/6N1/3q4/5R2/5PPP/6K1 w - - 0 1", t: "A decoy lures a piece onto a bad square, usually with a sacrifice. Look at the knight and the queen.", m: "f3f8 g8f8 g5e6 f8e7 e6d4",
      t2: "Rf8+ gave up the rook, but Kxf8 put the king on a square the knight could fork. Ne6+ hit the king and the queen together." },
    { f: "1k6/pp6/8/1N6/4q3/2R5/5PPP/6K1 w - - 0 1", t: "Your turn. Lure the king onto a forking square.", y: "c3c8 b8c8 b5d6",
      t2: "Rc8+ forced Kxc8, and then Nd6+ forked the king and queen. You gave a rook to win a queen." },
  ],
  zwischen: [
    { f: "6k1/5ppp/8/8/8/8/5PPK/3qR3 w - - 0 1", t: "Black just took your queen on d1. Taking back with Rxd1 looks automatic. Before you do, look for something stronger.", a: "e1d1", m: "e1e8",
      t2: "Re8 is checkmate. An in-between move is any move you play before the expected one, usually a check or a bigger threat." },
    { f: "6k1/5ppp/8/8/8/8/P4PPP/R2nR1K1 w - - 0 1", t: "Your turn. A knight just took your queen on d1. Don't recapture yet.", y: "e1e8",
      t2: "Re8 is mate. The knight on d1 never mattered." },
    { f: "6k1/5ppp/5n2/3N4/4q3/3B4/5PPP/6K1 w - - 0 1", t: "Your turn. Black just took your queen on e4. You can take back, but first look for a check that wins something extra.", y: "d5f6 g7f6 d3e4",
      t2: "Nxf6 won a knight with check. Black had to answer it, and then your bishop took the queen." },
  ],
  trapped: [
    { f: "4k3/8/8/8/8/8/bPP5/2K5 w - - 0 1", t: "A piece is trapped when every square it can reach is unsafe. Black's bishop just grabbed a pawn on a2.", m: "b2b3 e8d7 c1b2",
      t2: "After b3 the bishop can't get out, and the king walks over to win it." },
    { f: "4k3/pp3pp1/8/8/8/8/PP3PPb/2N2K2 w - - 0 1", t: "Your turn. Black's bishop took a pawn on h2. Trap it.", y: "g2g3",
      t2: "g3 shuts the door. Next the king comes to g2 and the bishop is lost." },
    { f: "r1b3k1/pp3ppp/8/8/8/6P1/PP3KNq/2Q2R2 w - - 0 1", t: "Your turn. Queens get trapped too. Black's queen came in alone and has almost no squares. Attack it with your rook.", y: "f1h1",
      t2: "Rh1 traps the queen. Wherever it goes, you can take it. Even if it takes the rook, your queen takes back." },
  ],
  sac: [
    { f: "r5k1/5ppp/8/8/8/3Q4/5PPP/3R2K1 w - - 0 1", t: "A sacrifice gives up material on purpose to get something bigger back. Here White gives up the queen.", m: "d3d8 a8d8 d1d8",
      t2: "Qd8+ forced Rxd8, and Rxd8 was checkmate. The queen was a small price for the game." },
    { f: "r5k1/1b3ppp/8/8/8/8/3R1PPP/3Q2K1 w - - 0 1", t: "Your turn. Give something up to break through on the back rank.", y: "d2d8 a8d8 d1d8",
      t2: "Rd8+ forced Rxd8, and Qxd8 was checkmate. The rook was worth giving to open the back rank." },
  ],
});
