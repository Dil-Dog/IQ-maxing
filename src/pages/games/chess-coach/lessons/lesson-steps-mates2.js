/* ABOUT THIS FILE
   Chess lessons, Checkmate patterns: the teaching boards for the lessons added in v181. Step fields are explained in
   lesson-steps-basics.js. Every position was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  epaulette: [
    { f: "3rkr2/pp4pp/8/8/8/1Q6/PP3PPP/6K1 w - - 0 1", t: "Black's king stands between its own two rooks. They look like guards, but they take away two of its squares.", h: "d8 f8", m: "b3e6", t2: "Qe6 is mate. The queen covers the squares in front of the king, and the rooks block both sides. An epaulette is a shoulder patch on a uniform." },
    { f: "3rk3/pp4pp/8/8/8/1Q6/PP3PPP/6K1 w - - 0 1", t: "Now take one rook away and try the same check.", h: "f8", m: "b3e6 e8f8", t2: "The king stepped to f8, so it's only a check. Look for a piece on each side of the king before you count on this mate." },
    { f: "3rkr2/pp1n1ppp/4b3/8/8/1Q6/P4PPP/4R1K1 w - - 0 1", t: "Your turn. Black's king has a rook on each side again, but a bishop on e6 shields it. Two of your pieces can take. Pick the right one.", h: "e6", y: "e1e6 f7e6 b3e6", t2: "Rxe6+ and Qxe6 mate. The pawn had to take the rook, and then your queen came in with the last check." },
  ],
  damiano: [
    { f: "5rk1/5pp1/6P1/8/7Q/8/5PP1/6K1 w - - 0 1", t: "White's pawn on g6 stands right in front of Black's pawns. It guards h7, next to the king.", a: "g6h7", m: "h4h7", t2: "Qh7 is mate. The pawn guards the queen, and Black's own rook on f8 blocks the way out." },
    { f: "5rk1/5pp1/6P1/3p4/8/8/4QPP1/6KR w - - 0 1", t: "Black wants to take the pawn on g6. White gives a rook to keep the checks coming.", a: "h1h8", m: "h1h8 g8h8 e2h5 h8g8 h5h7", t2: "Checkmate. Every move was a check, so Black never had time to take the pawn. Pedro Damiano wrote about this mate in 1512." },
    { f: "r4rk1/ppp2pp1/2np2P1/4p3/4P3/3P4/PPP2PP1/1KQ4R w - - 0 1", t: "Your turn. Your pawn is on g6 and the h-file is open. Bring your queen over with checks.", y: "h1h8 g8h8 c1h1 h8g8 h1h7", t2: "Rh8+, Qh1+ and Qh7 mate. The rook pulled the king into the corner, and that gave your queen time to come over." },
  ],
  greco: [
    { f: "3q1r1k/pp4p1/8/8/2B5/3P4/PPP2PPP/3Q2K1 w - - 0 1", t: "Black's king is in the corner, and the pawn on g7 blocks it. The bishop on c4 covers g8.", a: "c4g8", m: "d1h5", t2: "Qh5 is mate. The queen checks along the edge, and the king has no square to go to. Gioachino Greco showed ideas like this 400 years ago." },
    { f: "r2q1r1k/ppp3p1/3p3p/6N1/2B4P/3P4/PPP2PP1/2K4R b - - 0 1", t: "White's rook stands behind its own pawn on the h-file. Black can take a knight with the h-pawn. Watch what that opens.", a: "h6g5", m: "h6g5 h4g5", t2: "Checkmate. White took back with the pawn, and that opened the file for the rook. The knight was bait." },
    { f: "r4r1k/ppp3pp/3p4/8/2B2N2/2P1R3/PP3PPP/6K1 w - - 0 1", t: "Your turn. Your bishop already covers g8. Black's pawn on h7 keeps the file closed, so make it move.", h: "h7", y: "f4g6 h7g6 e3h3", t2: "Ng6+ and Rh3 mate. The pawn had to take the knight, and that left the h-file open for your rook." },
  ],
  lolli: [
    { f: "r5k1/p4p1p/5Pp1/8/8/8/3Q1PPP/6K1 w - - 0 1", t: "White's pawn on f6 has gone deep into Black's camp, and it guards g7. All the queen has to do is reach h6.", h: "g7", a: "d2h6", m: "d2h6 a7a5 h6g7", t2: "Qg7 is mate. Black had one move and couldn't guard g7. The mate is named after Giambattista Lolli, who wrote about chess in 1763." },
    { f: "6rk/5p1p/5PpQ/8/8/5R2/5PPP/6K1 w - - 0 1", t: "Here Black is ready. The rook on g8 guards g7, so Qg7 would only lose the queen. But look at the h-file.", a: "g8g7", m: "h6h7 h8h7 f3h3", t2: "Checkmate. The queen gave herself up to pull the king out. The pawn on f6 still covers g7, and Black's own rook blocks g8." },
    { f: "5rk1/3q1ppp/pQ6/8/8/2N2pP1/PP3P1P/R4RK1 b - - 0 1", t: "Your turn. This time you're Black, and your pawn on f3 guards g2. Bring your queen in.", a: "f3g2", y: "d7h3 b6a6 h3g2", t2: "Qh3 and Qg2 mate. White took a pawn, but nothing could guard g2 in time." },
  ],
  swallowtail: [
    { f: "3r1b2/pp2k1pp/8/3P4/6Q1/8/PP3PPP/6K1 w - - 0 1", t: "Black's king has stepped forward. Behind it, its own rook and bishop fill two squares.", h: "d8 f8", m: "g4e6", t2: "Qe6 is mate. The pawn on d5 guards the queen, and she covers every other square around the king. The two blocked squares look like a swallow's tail." },
    { f: "r4b2/pp2k1pp/8/3P4/6Q1/8/PP3PPP/6K1 w - - 0 1", t: "Here the rook is still on a8, so d8 is empty. Watch what changes.", h: "d8", m: "g4e6 e7d8", t2: "The king slipped away to d8. The queen can't reach the two squares diagonally behind the king, so check them first. In a dovetail mate, she checks from a diagonal instead." },
    { f: "3r1r2/p3k1pp/1p6/2nP4/6Q1/4B3/PP4PP/5RK1 w - - 0 1", t: "Your turn. Your queen would mate on e6, but Black's knight guards that square. Deal with the knight first.", a: "c5e6", y: "e3c5 b6c5 g4e6", t2: "Bxc5+ and Qe6 mate. The knight was the only guard of e6. Once it was gone, the king's own rooks locked it in." },
  ],
  morphymate: [
    { f: "5r1k/5p1p/8/6B1/8/8/PP3P1P/6RK w - - 0 1", t: "Black's king is in the corner behind its pawn on h7. White's rook stands on the g-file, with the bishop in front of it.", a: "g1g8", m: "g5f6", t2: "Bf6 is mate. The bishop gives check along the long diagonal, the rook covers g8, and the pawn blocks h7." },
    { f: "r4rk1/1b3p1p/pp3p2/8/8/1P2R3/PB3PPP/6K1 w - - 0 1", t: "White's bishop already looks down the long diagonal. The rook goes first, with a check.", m: "e3g3 g8h8 b2f6", t2: "Checkmate. The rook sent the king to the corner and kept the g-file covered. Then the bishop took on f6. The mate is named after Paul Morphy." },
    { f: "r1b2rk1/pp3ppp/2p2n2/8/8/1P2RQ2/PB3PPP/6K1 w - - 0 1", t: "Your turn. The pawn on g7 keeps the g-file closed. Give something up to open it.", h: "g7", y: "f3f6 g7f6 e3g3 g8h8 b2f6", t2: "Qxf6, Rg3+ and Bxf6 mate. If Black doesn't take the queen, you're threatening mate on g7." },
  ],
  vukovic: [
    { f: "4k3/R7/4NP2/8/8/8/1r4PP/6K1 w - - 0 1", t: "The knight stands two squares in front of Black's king. From there it covers both squares beside the king.", a: "e6d8 e6f8", m: "a7e7", t2: "Re7 is mate. The rook covers the squares in front, and the pawn guards the rook. The mate is named after Vladimir Vukovic." },
    { f: "5kr1/R5p1/5P2/8/3N4/8/1r4PP/6K1 w - - 0 1", t: "The knight can arrive with a check. Watch where the king has to go.", m: "d4e6 f8e8 a7e7", t2: "Checkmate. The knight's check pushed the king to e8, two squares in front of the knight. Then the rook came in, guarded by the pawn." },
    { f: "8/p4ppp/k7/8/2P1N3/6P1/3r1P1P/1R4K1 w - - 0 1", t: "Your turn. It works on the side of the board too. Start with the knight.", y: "e4c5 a6a5 b1b5", t2: "Nc5+ and Rb5 mate. The knight covers the squares above and below the king, and your pawn on c4 guards the rook." },
  ],
  queenknight: [
    { f: "5rk1/5ppp/8/6N1/8/3Q4/5PPP/6K1 w - - 0 1", t: "A queen and a knight work well together. The knight on g5 guards h7, so the queen can land there.", a: "g5h7", m: "d3h7", t2: "Qxh7 is mate. The king can't take the queen, and Black's own rook on f8 blocks the way out." },
    { f: "4r1k1/4bppp/8/6N1/8/3Q4/5PPP/6K1 w - - 0 1", t: "Here f8 is empty, so the king can run. White just keeps checking.", h: "f8", m: "d3h7 g8f8 h7h8", t2: "Checkmate. It worked because Black's own bishop blocks e7. Before you start, look at where the king can run." },
    { f: "r4r2/pp3pp1/2p4k/8/3N3P/6Q1/PP3PP1/3B2K1 w - - 0 1", t: "Your turn. Your queen wants to take on g7, but nothing guards her there yet. Bring the knight, with a check.", h: "g7", y: "d4f5 h6h7 g3g7", t2: "Nf5+ and Qxg7 mate. The knight checked first and then guarded the queen on g7." },
  ],
  blindswine: [
    { f: "5rk1/pR5R/1p6/8/8/6P1/5P1P/6K1 w - - 0 1", t: "White's rooks both stand on the row where Black's pawns started. Players have an old nickname for this pair: the blind swine.", m: "b7g7", t2: "Rg7 is mate. The rooks guard each other, and Black's own rook on f8 blocks the way out." },
    { f: "6rk/pR5p/1p6/8/8/6P1/5P1P/3R2K1 w - - 0 1", t: "One rook is on the seventh row already. Watch the second one join it.", a: "d1d7", m: "d1d7 h7h6 d7h7", t2: "Checkmate. The other rook guarded h7 from far away, and Black's own rook on g8 shut the king in." },
    { f: "5rk1/pR1R2pp/1p6/8/8/6P1/5P1P/6K1 w - - 0 1", t: "Your turn. Both rooks are in place. Take the pawns with check, and keep going.", y: "d7g7 g8h8 g7h7 h8g8 b7g7", t2: "Rxg7+, Rxh7+ and Rg7 mate. One rook cleared the pawns away, and the other came over to finish." },
  ],
  killbox: [
    { f: "4k3/pp4pp/3Q4/8/8/8/PPq3PP/5R1K w - - 0 1", t: "White's queen stands a knight's jump from Black's king. She covers three of its squares, and the rook covers the f-file.", h: "d8 d7 e7", m: "f1f8", t2: "Rf8 is mate. The queen guards the rook from a diagonal. Together they shut the king in a small box, so players call it a kill box." },
    { f: "2rk4/pp4pp/8/8/8/6Q1/PP4PP/5RK1 w - - 0 1", t: "White can build the box with a check. Black's rook on c8 leaves the king only one way to go.", m: "g3d6 d8e8 f1f8", t2: "Checkmate. The queen checked first, and that put her a knight's jump from the king's new square. Then the rook closed the box." },
    { f: "8/pp3p1p/7k/8/4R3/1rQ5/PP3PPP/6K1 w - - 0 1", t: "Your turn. The box can stand on the side of the board too. Bring your queen close with a check.", y: "c3f6 h6h5 e4h4", t2: "Qf6+ and Rh4 mate. Your queen guards the rook and covers the squares on her side. Your rook covers the rest." },
  ],
  cornermate: [
    { f: "r6k/pp5p/8/4N3/8/8/PP3P1P/6RK w - - 0 1", t: "Black's king is in the corner. Its own pawn blocks h7, and White's rook covers the whole g-file.", a: "g1g8", m: "e5f7", t2: "Nf7 is mate. Nothing can take the knight, and nothing can block its check." },
    { f: "r5k1/pp5p/2p5/4N3/8/B2R4/P4PPP/6K1 w - - 0 1", t: "Here the king isn't in the corner yet. White's bishop covers f8, so a rook check leaves only one square.", a: "a3f8", m: "d3g3 g8h8 e5f7", t2: "Checkmate. The rook pushed the king into the corner and kept the g-file covered. Then the knight finished the job." },
    { f: "k2rr3/p4ppp/8/1N2b3/8/6P1/P4P1P/1R2R1K1 w - - 0 1", t: "Your turn. If your knight goes to c7, it gives check and opens the b-file for your rook. But Black's bishop guards c7.", a: "b5c7", h: "e5", y: "e1e5 e8e5 b5c7", t2: "Rxe5 and Nc7 mate. If Black doesn't take your rook, you've still won a bishop." },
  ],
});
