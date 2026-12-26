/* ABOUT THIS FILE
   Chess lessons, units 4 and 5 (Endgames, Attack and defense): the teaching boards for each lesson's Learn part.
   Step fields are explained in lesson-steps-basics.js. Every position here was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  kpawn: [
    { f: "8/8/5k2/8/2P5/8/8/6K1 w - - 0 1", t: "Can the king catch the pawn? Picture a big box, with the pawn's path to the last row as one side. If the king can step inside the box, it catches the pawn.", h: "c4 c8 g8 g4",
      t2: "The black king on f6 is inside the box, so it catches the c-pawn in time." },
    { f: "7k/8/5K2/p7/8/8/8/8 w - - 0 1", t: "Your turn. Black's pawn is running to a1. Step into the box.", h: "a5 a1 e1 e5", y: "f6e5",
      t2: "Now your king is inside the box and catches the pawn." },
    { f: "8/8/4k3/8/8/4K3/4P3/8 w - - 0 1", t: "When you have the pawn, lead with your king. A king in front of its pawn clears the way and fights for the squares the pawn needs.", a: "e3e4",
      t2: "Kings are strong in the endgame. Bring yours to the middle early." },
  ],
  opposition: [
    { f: "4k3/8/4K3/4P3/8/8/8/8 b - - 0 1", t: "Kings can never stand next to each other. When they face each other with one square between, the side to move must give way. Here Black is to move.", m: "e8f8 e6d7 f8f7 e5e6",
      t2: "Black had to step aside, White's king took d7, and the pawn walks in. When your opponent has to move in that face-off, you have the opposition." },
    { f: "8/4k3/8/4K3/4P3/8/8/8 w - - 0 1", t: "Now the kings are one row further back, and White is to move. White has to give way, so the black king holds the draw. With Black to move, White would win.", h: "e7 e5" },
    { f: "8/8/4k3/8/4K3/8/4P3/8 w - - 0 1", t: "Your turn. The kings face off and it's your move, but you have a spare pawn move. Use it.", y: "e2e3",
      t2: "Now it's Black who has to move, and the black king must give way." },
  ],
  passed: [
    { f: "8/5pk1/6p1/1P5p/8/6P1/5PKP/8 w - - 0 1", t: "A passed pawn has no enemy pawns in front of it or on the files next to it. The b5 pawn is passed.", h: "b5",
      t2: "Every step forward makes it stronger, and the other side has to tie down a piece to stop it." },
    { f: "7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1", t: "You can even create a passed pawn by force. Three pawns against three, and the kings are far away.", m: "b5b6 a7b6 c5c6 b7c6 a5a6",
      t2: "b6 broke through. After axb6, c6 cleared the way, and now the a-pawn can't be stopped." },
    { f: "k7/5ppp/8/5PPP/8/8/8/K7 w - - 0 1", t: "Your turn. Break through on the other side.", y: "g5g6",
      t2: "g6! If the h-pawn takes, push the f-pawn. If the f-pawn takes, push the h-pawn. Either way, one of your pawns gets through." },
  ],
  rook: [
    { f: "6k1/5ppp/8/8/P7/8/5PPP/R5K1 w - - 0 1", t: "Put rooks behind passed pawns. Your rook pushes your pawn from behind, and its power grows as the pawn advances.", a: "a1a4", h: "a4",
      t2: "Behind the enemy's passed pawn works too: there your rook chases it all the way." },
    { f: "8/2k5/8/8/8/8/4P3/R3K3 w - - 0 1", t: "Cut the enemy king off from your pawn with your rook.", m: "a1d1", a2: "d1d8",
      t2: "Rd1 keeps the black king out of the d-file. Now your king and pawn can walk up together." },
    { f: "R7/P4k2/6pp/8/8/8/r5PP/6K1 w - - 0 1", t: "Your turn. An active rook wins games, but yours is stuck in front of its own pawn. Move it so that if Black takes the pawn, you win the rook.", y: "a8h8 a2a7 h8h7",
      t2: "Rh8 threatened to make a queen, so Black took the pawn. Then Rh7+ hit the king, and the rook behind it is lost." },
  ],
  queen: [
    { f: "8/5p2/1p2q1pk/7p/1P1Q3P/5PK1/8/8 w - - 0 1", t: "Your turn. A queen can give mate with very little help. Black's king has just stepped onto the edge. Finish it.", y: "d4h8",
      t2: "Qh8 is mate. The queen covers g7 and h7, your pawn covers g5, and Black's own pawns block the rest." },
    { f: "8/5pkp/6p1/P7/3q4/8/1P3PP1/2Q3K1 w - - 0 1", t: "Trading queens can win the game when your pawn is ready to run. Black's queen and king stand on one long diagonal. Watch.", h: "d4 g7", m: "c1c3 d4c3 b2c3", a2: "a5a8",
      t2: "Qc3 pinned the queen, so the trade was forced. Now the a-pawn runs, and Black's king is too far away to catch it." },
    { f: "8/8/8/1K6/4Q3/8/3p1k2/8 w - - 0 1", t: "Here Black's pawn is one step from becoming a queen. Watch how White's queen gains time.", m: "e4d3 f2e1 d3e3 e1d1 b5c4",
      t2: "The check pushed the king in front of its own pawn, so White's king got a free step closer. Repeat that until your king arrives, and you win." },
    { f: "6k1/2Q5/8/8/8/7p/4pq1P/7K w - - 0 1", t: "Your turn. You're losing, but your king and pawn can't move at all. Give your queen away with check, and it's stalemate.", y: "c7g7 g8g7",
      t2: "Qg7+ had to be taken. Now White isn't in check and has no legal move, so the game is a draw. Remember this trick, and watch for it when you're winning." },
  ],
  minor: [
    { f: "8/8/3k4/6b1/8/2N5/4P3/6K1 w - - 0 1", t: "Knights shine in close fights because they fork. Your turn: find the fork.", y: "c3e4",
      t2: "The knight checks the king and attacks the bishop at the same time." },
    { f: "4k3/8/8/2p1p3/2P1P3/8/3B4/4K3 w - - 0 1", t: "A bishop is called bad when its own pawns sit on its color. This bishop moves on dark squares and the white pawns are on light ones, so it's a good bishop.", h: "c5 e5",
      t2: "Put your pawns on the opposite color to your bishop, and it can attack the enemy pawns." },
  ],
  kingattack: [
    { f: "r1bq1rk1/ppp2ppp/2np1n2/2b1p1B1/2B1P3/2NP1N2/PPP2PPP/R2QK2R w KQ - 0 1", t: "Before attacking the king, count. How many of your pieces aim at it, and how many defend it? Attack when you have more.", a: "g5f6 c4f7",
      t2: "Open lines toward the king, bring more pieces than the defender has, and only then strike." },
    { f: "rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1", t: "Your turn. The classic bishop sacrifice on h7 is on.", y: "d3h7",
      t2: "Bxh7+! After Kxh7, Ng5+ and Qh5 bring a fierce attack. This sacrifice needs a knight that can reach g5 and a queen that can reach h5." },
    { f: "rnbq1rk1/pppn1pp1/4p3/3pP1NQ/1b1P4/2N5/PPP2PPP/R1B1K2R b KQ - 3 3", t: "Here's what comes after the sacrifice. The knight and queen threaten mate on h7, so Black makes room with the rook.", m: "f8e8 h5f7 g8h8 f7h5 h8g8 h5h7 g8f8 h7h8 f8e7 h8g7",
      t2: "Checkmate. The king ran, but the queen and knight caught it. Black's best try was giving up the queen for the knight." },
  ],
  defense: [
    { f: "1r4k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1", t: "Good defense starts with one question: what does my opponent's last move threaten? Here Black's rook wants to come down and give mate on the back rank.", a: "b8b1",
      t2: "Know the threats before you make plans of your own." },
    { f: "3r2k1/5ppp/p7/8/8/8/PR3PPP/6K1 w - - 0 1", t: "Your turn. Black's rook threatens mate on d1. Make room for your king.", y: "h2h3",
      t2: "h3 gives your king a square. Now a rook check on the back rank won't be mate." },
  ],
  quiet: [
    { f: "5rk1/5p1p/5Pp1/8/8/8/3Q1PPP/6K1 w - - 0 1", t: "Checks and captures come first, but not every winning move is one. A quiet move makes a threat your opponent can't meet: a mate, or a piece that can't be saved.", m: "d2h6", a2: "h6g7",
      t2: "Qh6 isn't a check or a capture, but it threatens mate on g7, and Black can't stop it. That's a quiet move." },
    { f: "7k/8/6K1/8/8/8/8/6R1 w - - 0 1", t: "Your turn. No check mates here. Find the quiet rook move that sets up mate.", y: "g1a1", also: "g1b1 g1c1 g1d1 g1e1",
      t2: "A calm rook move along the first rank. Black's king has only g8, and then the rook mates on the back rank." },
  ],
});
