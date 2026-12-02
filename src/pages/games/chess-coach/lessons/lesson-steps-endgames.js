/* ABOUT THIS FILE
   Chess lessons, units 4 and 5 (Endgames, Attack and defense): the teaching boards for each lesson's Learn part.
   Step fields are explained in lesson-steps-basics.js. Every position here was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  kpawn: [
    { f: "8/8/5k2/8/2P5/8/8/6K1 w - - 0 1", t: "Can the king catch the pawn? Picture a square from the pawn to its promotion square. If the king can step inside it, it catches the pawn.", h: "c4 c8 g8 g4",
      t2: "The black king on f6 is inside the square, so it catches the c-pawn in time." },
    { f: "7k/8/8/p7/8/8/8/5K2 w - - 0 1", t: "Your turn. Black's pawn is running to a1. Step into its square.", h: "a5 a1 e1 e5", y: "f1e2",
      t2: "Now your king is inside the square and catches the pawn. Any other move and it queens." },
    { f: "8/8/4k3/8/8/4K3/4P3/8 w - - 0 1", t: "When you have the pawn, lead with your king. A king in front of its pawn clears the way and fights for the squares the pawn needs.", a: "e3e4",
      t2: "Kings are strong in the endgame. Bring yours to the middle early." },
  ],
  opposition: [
    { f: "4k3/8/4K3/4P3/8/8/8/8 b - - 0 1", t: "Kings can never stand next to each other. When they face each other with one square between, the side to move must give way. Here Black is to move.", m: "e8f8 e6d7 f8f7 e5e6",
      t2: "Black had to step aside, White's king took d7, and the pawn walks in. Making your opponent move in that face-off is called having the opposition." },
    { f: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1", t: "Same position, but White is to move. Now White has to give way, and the black king holds the draw. One tempo changes the result.", h: "e8 e6" },
    { f: "8/8/4k3/8/4K3/8/4P3/8 w - - 0 1", t: "Your turn. The kings face off and it's your move, but you have a spare pawn move. Use it.", y: "e2e3",
      t2: "Now it's Black who has to move, and the black king must give way." },
  ],
  passed: [
    { f: "8/5pk1/6p1/1P5p/8/6P1/5PKP/8 w - - 0 1", t: "A passed pawn has no enemy pawns in front of it or on the files next to it. The b5 pawn is passed.", h: "b5",
      t2: "Every step forward makes it stronger, and the other side has to tie down a piece to stop it." },
    { f: "7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1", t: "You can even create a passed pawn by force. Three pawns against three, and the kings are far away.", m: "b5b6 a7b6 c5c6 b7c6 a5a6",
      t2: "b6 broke through. After axb6, c6 cleared the way, and now the a-pawn can't be stopped." },
    { f: "k7/5ppp/8/5PPP/8/8/8/K7 w - - 0 1", t: "Your turn. Break through on the other side.", y: "g5g6",
      t2: "g6! Whichever pawn takes, the next push makes a passed pawn that runs to the end." },
  ],
  rook: [
    { f: "6k1/5ppp/8/8/P7/8/5PPP/R5K1 w - - 0 1", t: "Put rooks behind passed pawns. Your rook pushes your pawn from behind, and its power grows as the pawn advances.", a: "a1a4", h: "a4",
      t2: "Behind the enemy's passed pawn works too: there your rook chases it all the way." },
    { f: "8/2k5/8/8/8/8/4P3/R3K3 w - - 0 1", t: "Cut the enemy king off from your pawn with your rook.", m: "a1d1", a2: "d1d8",
      t2: "Rd1 keeps the black king out of the d-file. Now your king and pawn can walk up together." },
    { f: "8/8/8/8/8/2k5/8/K2R4 w - - 0 1", t: "Active rooks win. A rook that checks, cuts off and attacks is worth far more than one that waits.",
      t2: "In the Try and Test, look for the most active square for your rook." },
  ],
  queen: [
    { f: "7k/8/6K1/8/8/8/Q7/8 w - - 0 1", t: "With king and queen against a king, push the king to the edge, bring your own king close, then mate.", m: "a2a8",
      t2: "Qa8 is mate. Your king guards g7 and h7, and the queen covers the back rank." },
    { f: "k7/8/1K6/8/8/8/8/2Q5 w - - 0 1", t: "Watch out for stalemate. If Black has no legal move and isn't in check, the game is a draw.", a: "c1c7", h: "a8",
      t2: "Qc7 here would be stalemate. Always leave the king a square, or give check." },
    { f: "k7/8/1K6/8/8/8/8/2Q5 w - - 0 1", t: "Your turn. Same position. Find the mate instead.", y: "c1c8",
      t2: "Qc8 is mate. Your king covers a7 and b7." },
  ],
  minor: [
    { f: "8/8/3k4/6b1/8/2N5/4P3/6K1 w - - 0 1", t: "Knights shine in close fights because they fork. Your turn: find the fork.", y: "c3e4",
      t2: "Ne4+ checks the king and attacks the bishop." },
    { f: "4k3/8/8/2p1p3/2P1P3/8/3B4/4K3 w - - 0 1", t: "A bishop is 'bad' when its own pawns sit on its color. This bishop moves on dark squares and the white pawns are on light ones, so it's a good bishop.", h: "c5 e5",
      t2: "Put your pawns on the opposite color to your bishop, and it can attack the enemy pawns." },
  ],
  kingattack: [
    { f: "r1bq1rk1/ppp2ppp/2np1n2/2b1p1B1/2B1P3/2NP1N2/PPP2PPP/R2QK2R w KQ - 0 1", t: "Before attacking the king, count. How many of your pieces aim at it, and how many defend it? Attack when you have more.", a: "g5f6 c4f7",
      t2: "Open lines toward the king, bring more pieces than the defender has, and only then strike." },
    { f: "rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1", t: "Your turn. The classic bishop sacrifice on h7 is on.", y: "d3h7",
      t2: "Bxh7+! After Kxh7, Ng5+ and Qh5 bring a fierce attack. This sacrifice works when the knight can reach g5 and the queen can reach h5." },
  ],
  defense: [
    { f: "6k1/5ppp/8/8/8/8/5PPP/1r4K1 w - - 0 1", t: "Good defense starts with one question: what does my opponent's last move threaten? Here Black's rook checks on the back rank.", a: "b1g1",
      t2: "Know the threats before you make plans of your own." },
    { f: "r5k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", t: "Your turn. Black threatens nothing yet, but your back rank is weak. Make room for your king.", y: "h2h3", free: 1,
      t2: "h3 gives your king a square. Now a rook check on the back rank won't be mate." },
  ],
  quiet: [
    { f: "6k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1", t: "Checks and captures come first, but not every winning move is one. A quiet move makes a threat your opponent can't meet: a mate, or a piece that can't be saved.", h: "f7 g7 h7",
      t2: "In the Try and Test, the answer is often a calm move. Ask what it threatens next." },
    { f: "7k/8/6K1/8/8/8/8/6R1 w - - 0 1", t: "Your turn. No check mates here. Find the quiet rook move that sets up mate.", y: "g1a1",
      t2: "A calm rook move along the first rank. Black's king has only g8, and then the rook mates on the back rank." },
  ],
});
