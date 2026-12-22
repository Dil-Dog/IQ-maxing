/* ABOUT THIS FILE
   Chess lessons, Tactics: the teaching boards for the lessons added in v181. Step fields are explained in
   lesson-steps-basics.js. Every position was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  knightforks: [
    { f: "6k1/3q1p1p/6p1/8/4N3/8/5PPP/6K1 w - - 0 1", t: "A knight always attacks squares of one color, never both. So look for two big pieces on the same color. Here the king and queen both stand on light squares.", h: "g8 d7", m: "e4f6 g8g7 f6d7", t2: "Nf6+ hit the king and the queen together. The king had to move, and the knight took the queen." },
    { f: "4q1k1/3n1p1p/6p1/1B6/4N3/5P2/6PP/6K1 w - - 0 1", t: "This time a knight on d7 guards the f6 square. White trades it off first.", h: "f6", a: "d7f6", m: "b5d7 e8d7 e4f6 g8g7 f6d7", t2: "The bishop took the guard. When the queen took back, it landed on a light square, and the fork was there again." },
    { f: "1r1q3k/6pp/8/4N3/8/1P5P/P4PP1/4R1K1 w - - 0 1", t: "Your turn. Your knight has two forks here. Pick the one that gives check.", y: "e5f7", t2: "Nf7+ wins the queen, because Black must answer the check first. A fork on c6 hits the queen and the rook, but without a check the queen just moves away." },
  ],
  queenforks: [
    { f: "r5k1/p1p3p1/7p/8/8/8/5PPP/3Q2K1 w - - 0 1", t: "The queen attacks in eight directions, so she can check the king and hit something else far away. Black's rook has no guard.", h: "a8", m: "d1d5 g8h7 d5a8", t2: "Qd5+ hit the king on one side and the rook on the other. The king moved, and the rook was free." },
    { f: "5rk1/pp3ppp/8/8/n7/3B4/P3QPPP/6K1 w - - 0 1", t: "A threat of mate works just like a check. Watch the queen aim at h7, with the bishop behind her.", h: "h7 a4", m: "e2e4 g7g6 e4a4", t2: "Qe4 threatened mate on h7 and attacked the knight. Black stopped the mate, so the knight was lost." },
    { f: "rnbqkbnr/pp1p1ppp/8/4N3/3pP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4", t: "Your turn. White's knight just grabbed a pawn on e5, and nothing guards it. Find the queen check that wins it.", y: "d8a5 c1d2 a5e5", t2: "Qa5+ hit the king and the knight on the same move. White had to stop the check, and your queen took the knight." },
  ],
  pawnforks: [
    { f: "r1bq1rk1/ppp2ppp/2nb1n2/8/3PP3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 1", t: "Two black pieces stand side by side with one square between them. That's what a pawn fork needs.", h: "d6 f6", m: "e4e5 d6e7 e5f6", t2: "The pawn attacked the bishop and the knight. Black could save only one. Another pawn guards e5, so taking it doesn't help." },
    { f: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 0 4", t: "You can even set up a pawn fork by giving a piece first. This one comes up in real openings. Watch Black.", o: "b", m: "f6e4 c3e4 d7d5", t2: "Black gave a knight for a pawn, and then d5 forked the bishop and the knight. Black gets the piece back and has a fine center." },
    { f: "8/pp3ppp/2r1k3/8/2PP4/8/P4PPP/3R2K1 w - - 0 1", t: "Your turn. Find the pawn push that attacks two pieces at once.", y: "d4d5 e6d6 d5c6", t2: "d5+ checked the king and hit the rook. The king had to step away, so a small pawn won a whole rook." },
  ],
  breakpin: [
    { f: "r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/3P1N2/PPP2PPP/RNBQ1RK1 w kq - 0 1", t: "Black's bishop pins your knight to your queen. One way out is to push your pawns at the bishop.", a: "g4d1", m: "h2h3 g4h5 g2g4", t2: "The bishop has to back off to g6, and the knight is free again. Be careful, though: those pawns were guarding your king." },
    { f: "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5", t: "The knight on f3 is pinned to the queen, but it isn't frozen. It may move if the threat is big enough.", a: "g4d1", m: "f3e5 g4d1 c4f7 e8e7 c3d5", t2: "Black took the queen and got checkmated. It's called Legal's mate. Taking the knight on e5 instead costs Black only a pawn." },
    { f: "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6", t: "Your turn. White took a pawn on d5, thinking your knight is pinned to your queen. Take back anyway, and find the check that follows.", a: "g5d8", y: "f6d5 g5d8 f8b4", t2: "Bb4+ is the point. White must block with the queen, so you win her back and stay a knight ahead." },
  ],
  overload: [
    { f: "6k1/pp1q1ppp/8/1b6/3P2n1/1PN5/PB3PPP/3Q2K1 w - - 0 1", t: "Black's queen guards the bishop on b5 and the knight on g4. That's two jobs for one piece.", a: "d7b5 d7g4", m: "c3b5 d7b5 d1g4", t2: "White took one, and the queen took back. That left the other one with no guard. White came out a whole piece ahead." },
    { f: "6k1/q4p2/4b1pp/8/8/6QP/2B2PP1/4R1K1 w - - 0 1", t: "Pawns get overworked too. The f7 pawn guards the bishop on e6 and the pawn on g6.", a: "f7e6 f7g6", m: "e1e6 f7e6 g3g6", t2: "The rook took on e6. When the pawn took back, it let go of g6, and the queen crashed in with check." },
    { f: "r3qrk1/pp3ppp/5n2/3b4/7Q/2NB4/PP3PPP/2RR2K1 w - - 0 1", t: "Your turn. The knight on f6 guards the bishop on d5. It also stops mate on h7. Make it choose.", a: "f6d5 f6h7", y: "c3d5 f6d5 h4h7", t2: "Nxd5 took the bishop. The knight couldn't take back without allowing Qxh7 mate." },
  ],
  interference: [
    { f: "3r2k1/p5pp/1pB5/8/3bP3/8/PP3PPP/3R2K1 w - - 0 1", t: "Black's rook guards the bishop on d4 from far away. What if something landed on the line between them?", a: "d8d4", h: "d5", m: "c6d5 g8h8 d1d4", t2: "Bd5+ cut the line, and with check. Black had no time to help the bishop on d4, so White's rook took it." },
    { f: "8/P4k2/8/8/2P1b3/4N3/5PPP/6K1 w - - 0 1", t: "Black's bishop stops the pawn on a7 from far away. White cuts the bishop off.", a: "e4a8", m: "e3d5 f7e6 a7a8q", t2: "The knight stepped onto the bishop's line, and the pawn became a queen. Taking the knight doesn't help, because the c4 pawn takes back and the bishop is gone." },
    { f: "rn2k2r/pp3ppp/4p3/q1b5/8/3BB3/P1P1QPPP/R4RK1 w kq - 0 1", t: "Your turn. The queen on a5 guards the bishop on c5. Cut the line between them with a check.", a: "a5c5", y: "d3b5 b8c6 e3c5", t2: "Bb5+ got in the way, and Black had to answer the check. Then nothing guarded the bishop on c5." },
  ],
  xray: [
    { f: "2r3k1/5ppp/8/5Q2/8/2r4P/5PP1/2R3K1 w - - 0 1", t: "White's rook on c1 looks up the file at c8. A black rook is in the way, but if it moves up, the line opens.", a: "c1c8", m: "f5c8 c3c8 c1c8", t2: "The queen took on c8, the black rook took back, and White's rook took last with checkmate. That's an X-ray: working through a piece." },
    { f: "R2r2k1/5ppp/2Q5/8/3q4/7P/5PP1/6K1 w - - 0 1", t: "White's rook looks along the back row, through the black rook. If White takes on d8, Black's queen takes back. Watch this instead.", a: "a8e8", m: "c6e8 d8e8 a8e8", t2: "Qe8+ pulled the black rook one square over, and White's rook was waiting behind it. Checkmate." },
    { f: "3r2k1/5ppp/8/6Q1/3q4/8/p4PPP/3R2K1 w - - 0 1", t: "Your turn. Your rook on d1 looks through Black's queen, all the way to d8. Use it.", a: "d1d8", y: "g5d8 d4d8 d1d8", t2: "Qxd8+ made the black queen take back. That cleared the file, and your rook gave mate." },
  ],
  windmill: [
    { f: "4rnk1/1b3pp1/5B1p/7q/8/6RP/5PP1/6K1 w - - 0 1", t: "The rook checks on g7, guarded by the bishop. Then it steps away, and the bishop gives check. Watch it go round and round.", a: "g3g7 f6h8", m: "g3g7 g8h8 g7f7 h8g8 f7g7 g8h8 g7b7", t2: "Check, take, check, take. Every move was a check, so Black could only shuffle the king while the rook ate two pawns and a bishop." },
    { f: "4rn1k/6R1/5B1p/7q/8/7P/5PP1/6K1 w - - 0 1", t: "Your turn. The mill has done its work, and the biggest prize is left. Step away with a check that also attacks the queen.", y: "g7g5 h8h7 g5h5", t2: "Rg5+ uncovered the bishop's check and attacked the queen. Carlos Torre beat Emanuel Lasker with this idea in Moscow in 1925." },
    { f: "r4rk1/1b1n2pp/8/8/8/6R1/1B3PPP/6K1 w - - 0 1", t: "Your turn. Your rook and bishop both aim at g7. Start the mill and win the knight on d7.", a: "g3g7 b2g7", y: "g3g7 g8h8 g7d7", t2: "The rook took the knight and uncovered the bishop's check. If the king steps back to g8, the rook checks on g7 again, and the mill keeps turning." },
  ],
  desperado: [
    { f: "8/Bk3ppp/1pp5/8/8/8/5PPP/6K1 w - - 0 1", t: "White's bishop is trapped, and the king is about to take it. If it's lost anyway, it should take something with it.", a: "b7a7", m: "a7b6 b7b6", t2: "White got a pawn for the bishop. That's better than nothing. A piece that sells itself like this is called a desperado." },
    { f: "r4rk1/2q2ppp/1pn5/p1bNp3/P7/1P2QP2/1P2B1PP/R2R2K1 w - - 0 1", t: "Your queen is pinned to your king by the bishop on c5, so she's lost. Your knight attacks Black's queen. But if it takes her now, the bishop takes yours with check.", a: "c5g1 d5c7", m: "e3c5 b6c5 d5c7", t2: "She took the bishop first. Black took back, and only then did the knight take the queen. White ended up a bishop ahead." },
    { f: "r2qk2r/ppp2ppp/2p5/4P3/3bR1b1/5N2/PP3PPP/RNBQ2K1 b kq - 0 1", t: "Your turn. White attacks both of your bishops, and you can't save them both. The one on d4 can sell itself for the higher price.", y: "d4f2 g1f2 d8d1", t2: "Bxf2+ took a pawn with check, so White had no time to think about anything else. It also opened the d-file, and your queen took White's queen." },
  ],
  backrankwins: [
    { f: "3r2k1/5ppp/8/3n4/8/7P/5PP1/3RR1K1 w - - 0 1", t: "The knight on d5 looks guarded. But Black's rook is also needed at home, because the king has no way out.", h: "d5", m: "d1d5 d8d5 e1e8", t2: "When the rook took back, it was mate. So Black should let the knight go. White wins a piece just because mate is in the air." },
    { f: "2r1r1k1/1p1q1ppp/3p1b2/p2P4/3Q4/5N2/PP2RPPP/4R1K1 w - - 0 1", t: "Adams against Torre, New Orleans, 1920. White offers the queen again and again. If a rook or queen takes her, e8 falls and it's mate.", h: "e8", m: "d4g4 d7b5 g4c4", t2: "Black's queen and the rook on c8 both have to guard e8. Neither one can take White's queen, so Black is running out of safe moves." },
    { f: "2r3k1/q4ppp/2n5/8/8/2Q4P/5PP1/4R1K1 w - - 0 1", t: "Your turn. A rook guards the knight on c6. Does that guard really count?", a: "c8c6", y: "c3c6", t2: "Qxc6 is safe. If the rook takes your queen, Re8 is mate. You won a knight for free." },
  ],
  promotetactics: [
    { f: "8/pp2kP2/8/6N1/5B2/8/1r3PPP/6K1 w - - 0 1", t: "Black's king guards f8, so the pawn can't go there yet. White pulls the king away.", a: "e7f8", m: "f4d6 e7d6 f7f8q", t2: "The bishop gave itself up with check. The king took it and let go of f8. If the king steps aside instead, the bishop guards f8 and the pawn goes through anyway." },
    { f: "5rk1/3P2pp/8/5n2/8/1P6/P5PP/5RK1 w - - 0 1", t: "Black's rook guards the knight on f5. It's also the only piece that stops the pawn from becoming a queen.", a: "f8f5 f8d8", m: "f1f5 f8f5 d7d8q", t2: "White took the knight. When the rook took back, it left the back row, and the pawn walked in." },
    { f: "5rk1/pb1P1ppp/8/2Q5/8/1q6/5PPP/6K1 w - - 0 1", t: "Your turn. If you promote now, the rook takes your new queen. Get rid of the rook first.", a: "d7d8 f8d8", y: "c5f8 g8f8 d7d8q", t2: "You gave a queen for a rook and got a new queen right away. This time it's checkmate." },
  ],
  underpromote: [
    { f: "8/3q1Ppk/7p/8/8/8/5PPP/6K1 w - - 0 1", t: "A new queen on f8 would lose here, because Black has Qd1 mate. So White picks another piece.", a: "d7d1", m: "f7f8n h7g8 f8d7", t2: "The pawn became a knight, with check, and it forked the king and the queen. Promoting to anything but a queen is called underpromotion." },
    { f: "8/2P5/8/8/3r4/8/2K5/k7 w - - 0 1", t: "This is a famous puzzle from 1895. If the pawn becomes a queen, Black plays Rc4+, and taking that rook is stalemate.", a: "d4c4", m: "c7c8r d4a4 c2b3", t2: "White made a rook, so there's no stalemate. Now Kb3 attacks the black rook and threatens mate on c1. Black can't stop both." },
    { f: "8/5P1R/6k1/6P1/5K2/8/8/8 w - - 0 1", t: "Your turn. If you make a queen, the king takes your rook. Pick a piece that gives check and guards the rook too.", y: "f7f8n", t2: "Checkmate with a brand new knight. It gives check and guards your rook on h7. A queen on f8 would do neither." },
  ],
  greekgift: [
    { f: "rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1", t: "Black castled, and no knight on f6 guards h7. White gives a bishop to pull the king out.", a: "d3h7", m: "d3h7 g8h7 f3g5 h7g8 d1h5", t2: "Bishop, knight, queen. Now Qh7 mate is the threat, and Black's king has almost no help. This is the Greek gift." },
    { f: "rnbq1rk1/ppp1bppp/4pn2/3p4/3P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1", t: "Here a black knight stands on f6. Watch what happens to the same sacrifice.", a: "f6h7", m: "d3h7 f6h7", t2: "The knight just took the bishop. Before you give it, check three things: no knight on f6, your own knight can reach g5 safely, and your queen can get to the h-file." },
    { f: "r1bq1rk1/pp2nppp/2n1p3/3pP3/1b6/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 1", t: "Your turn. No knight on f6, your knight can reach g5, and your queen can reach h5. Play all three moves.", y: "d3h7 g8h7 f3g5 h7g8 d1h5", t2: "Bxh7+, Ng5+ and Qh5. Mate on h7 is the threat, and Black has no good answer." },
  ],
  exchangesac: [
    { f: "5r2/7p/1nk5/p1Np2p1/3Pp3/PR2P3/4K1PP/8 w - - 0 1", t: "A rook is worth more than a knight. But this knight guards d7, a square White's knight would love to use.", a: "b6d7", m: "b3b6 c6b6 c5d7 b6c6 d7f8", t2: "White gave a rook for a knight. Then Nd7+ forked the king and the other rook. White ends up a piece ahead." },
    { f: "2r2rk1/pp1bppbp/3p1np1/q7/3NP3/2N1B3/PPPQ1PPP/2KR3R b - - 0 1", t: "Sometimes you don't win it all back at once. The knight on c3 guards White's king and the pawn on e4. Watch Black.", a: "c3e4", m: "c8c3 d2c3 a5c3 b2c3 f6e4", t2: "Black has a knight and a pawn for the rook. White's pawns are broken, and Black's knight is strong. Players call this an exchange sacrifice." },
    { f: "r1b2r2/5p1k/p3p2b/1p2Q3/2p1NnP1/P7/BPP3q1/1K5R w - - 0 1", t: "Your turn. The bishop on h6 guards g5 and shields the king. Give your rook for it and keep checking.", a: "h6g5", y: "h1h6 h7h6 e5g5 h6h7 e4f6 h7h8 g5h6", t2: "Checkmate. With the bishop gone, your queen and knight had the dark squares to themselves." },
  ],
  cct: [
    { f: "6k1/1q3ppp/8/8/8/8/2Q2PPP/4R1K1 w - - 0 1", t: "Before every move, look at three things in order: checks, captures, threats. Checks come first. White has three here.", a: "c2h7 c2c8 e1e8", m: "e1e8", t2: "Two of the checks lose the queen, and the third is checkmate. You only find it if you look at every check, even the silly ones." },
    { f: "3r2k1/p4pp1/4p2p/3n4/6b1/1B5P/PP3PP1/3R2K1 w - - 0 1", t: "Your turn. White has no checks here, so look at captures next. There are three. Which one is really free?", a: "b3d5 d1d5 h3g4", y: "h3g4", t2: "hxg4 wins a bishop for nothing. The knight on d5 is guarded by a pawn, so taking it is only a trade or worse." },
    { f: "1r3rk1/p4p1p/5Pp1/n7/8/7P/3Q1PP1/6K1 w - - 0 1", t: "Your turn. You could win a knight with Qxa5. But look at threats too before you decide. One is even better.", y: "d2h6 a5c6 h6g7", t2: "Qh6 threatened mate on g7, and Black had no way to stop it. When you see a good move, take one more look for a better one." },
  ],
});
