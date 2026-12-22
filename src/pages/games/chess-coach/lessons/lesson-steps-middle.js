/* ABOUT THIS FILE
   Chess lessons, Middlegame unit: the teaching boards for each lesson's Learn part (weak pawns, passed pawns,
   open files, the seventh rank, outposts, f7, the exposed king, pawn storms).
   Step fields are explained in lesson-steps-basics.js. Every position here was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  weakpawns: [
    { f: "4k3/pp3ppp/8/8/3P4/8/PP3PPP/4K3 w - - 0 1", t: "Pawns can't move backward, so some get stuck and weak. The d4 pawn has no white pawns on the files next to it. That's an isolated pawn.", h: "d4",
      t2: "No pawn can ever guard it, so a piece has to do the job. A piece stuck guarding a pawn isn't doing anything else." },
    { f: "3r2k1/pp3ppp/4n3/8/3P4/8/PP3PPP/3R2K1 b - - 0 1", t: "Pile up on the weak pawn. The rook and knight both hit d4, and only the rook guards it.", a: "d8d4 e6d4", m: "e6d4",
      t2: "Two attackers against one defender, so the pawn falls. If White takes the knight, Black's rook takes back and wins a rook for it." },
    { f: "5rk1/p1p2ppp/2p5/8/8/7P/PP3PP1/2R3K1 w - - 0 1", t: "Your turn. Black's c-pawns are doubled: one sits in front of the other, so they can't guard each other. Win one.", h: "c6 c7", y: "c1c6",
      t2: "Rxc6 wins a pawn, and c7 and a7 are next. Doubled pawns are easy targets." },
  ],
  passedmid: [
    { f: "r4rk1/pp3ppp/8/3P4/8/8/PP3PPP/R4RK1 w - - 0 1", t: "A passed pawn has no enemy pawns in front of it or beside it. Even with all the pieces on, it's strong: every step forward costs your opponent more effort.", h: "d5",
      t2: "Black has to keep a piece watching it the whole game." },
    { f: "r4rk1/pp3ppp/3n4/3P4/8/8/PP3PPP/R4RK1 w - - 0 1", t: "The best way to stop a passed pawn is to park a piece right in front of it. A knight is the best blocker, because it still attacks squares from there.", h: "d6",
      t2: "So when you have the passed pawn, push it before a blocker arrives, and chase the blocker away." },
    { f: "2r3k1/3P1ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", t: "Your turn. The pawn is one step from becoming a queen. Find the fastest win.", y: "d7c8q",
      t2: "Take the rook, make a queen, and it's checkmate. A passed pawn on the seventh rank is a monster." },
  ],
  openfile: [
    { f: "r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R4RK1 w - - 0 1", t: "A file with no pawns on it is an open file. Rooks belong there: nothing blocks them, so they can run all the way into the enemy camp.", h: "d1 d8 e1 e8",
      t2: "Rooks stuck behind their own pawns do nothing. Put them where the lines are open." },
    { f: "r5k1/1p3ppp/p7/8/8/1P6/P4PPP/3R2K1 w - - 0 1", t: "White owns the open d-file. Watch the rook go all the way up it.", a: "d1d7", m: "d1d7",
      t2: "Rd7. The rook reached the seventh rank and hits the b7 pawn. Black's rook is still sitting in the corner." },
    { f: "6k1/5ppp/p7/8/8/8/5PPP/3R2K1 w - - 0 1", t: "Your turn. The d-file is open all the way to Black's back rank. Use it.", y: "d1d8",
      t2: "Rd8 is checkmate. The open file was a highway straight to the king." },
  ],
  seventh: [
    { f: "2r3k1/pp2Rppp/8/8/8/1P5P/P4PP1/6K1 w - - 0 1", t: "The seventh rank is where the enemy pawns start. A rook there attacks them from the side, where they can't guard each other.", a: "e7f7 e7b7", h: "e7",
      t2: "It also keeps the enemy king stuck on the back rank." },
    { f: "r5k1/1p3ppp/p7/8/8/1P6/P4PPP/3R2K1 w - - 0 1", t: "Get there first. The rook comes up the open file to the seventh.", m: "d1d7", a2: "d7b7 d7f7",
      t2: "Rd7 hits b7 and f7. Black has to defend, and the black rook is still asleep in the corner." },
    { f: "3r2k1/1R3ppp/8/8/8/7P/5PP1/2R3K1 w - - 0 1", t: "Your turn. One rook is on the seventh. Two are much stronger. Bring the other one.", y: "c1c7",
      t2: "Rcc7. Two rooks on the seventh eat pawns and threaten mate. Players call them pigs on the seventh." },
  ],
  outpost: [
    { f: "r4rk1/pp3ppp/3p1b2/4p3/4P3/2N5/PPP2PPP/R4RK1 w - - 0 1", t: "An outpost is a square in the enemy half that no enemy pawn can ever attack, guarded by your own pawn. d5 is one: Black has no c-pawn, and the e-pawn has gone past it.", h: "d5", a: "c3d5",
      t2: "Black's bishop moves on dark squares, so it can't touch d5 either. A knight there can never be chased away." },
    { f: "r4rk1/pp3ppp/3p1b2/4p3/4P3/2N5/PPP2PPP/R4RK1 w - - 0 1", t: "Your turn. Put the knight on its outpost.", y: "c3d5", free: true,
      t2: "Nd5. From there it hits c7, b6, e7 and f6, and nothing can kick it out. Knights love outposts most, because they need to be close to the action." },
  ],
  f7: [
    { f: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", t: "At the start, the f7 pawn is guarded only by the king. That makes it the weakest square in Black's camp. For White, it's f2.", h: "f7 f2",
      t2: "Many early attacks aim right at it, usually with the bishop on c4 and the queen or a knight." },
    { f: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", t: "The bishop on c4 already points at f7. White brings the knight to help, and Black doesn't notice.", a: "c4f7", m: "f3g5 h7h6 g5f7", a2: "f7d8 f7h8",
      t2: "The knight took on f7 and attacks the queen and the rook at once. The king can't take it, because the bishop guards it." },
    { f: "rnbqkb1r/ppp1pp1p/5np1/8/2B5/2N2N2/PPP2PPP/R1BQK2R w KQkq - 0 1", t: "Your turn. The two queens face each other, and only the king guards Black's. Use the weak f7 square to pull the king away.", a: "d1d8 e8d8", y: "c4f7 e8f7 d1d8",
      t2: "Bxf7+ gave up the bishop to drag the king to f7. Then nothing guarded the black queen, and White took her." },
  ],
  exposed: [
    { f: "r6r/ppp2ppp/8/3k4/8/8/PPP2PPP/R3KB1R w KQ - 0 1", t: "This black king has walked into the middle with no pawns around it. An exposed king is a target: every check wins time to bring another piece.", h: "d5",
      t2: "When the enemy king is out in the open, look for checks that also develop a piece." },
    { f: "r6r/ppp2ppp/8/3k4/8/8/PPP2PPP/R3KB1R w KQ - 0 1", t: "Your turn. Give a check that brings a piece into the game at the same time.", y: "e1c1",
      t2: "Castling long is check! The rook lands on d1 hitting the king, and your own king is safe. Next, bring out the bishop and keep up the chase." },
  ],
  oppcastle: [
    { f: "r2q1rk1/pp1bppbp/2np1np1/8/3NP1P1/2N1BP2/PPPQ3P/2KR1B1R w - - 0 1", t: "When the kings castle on opposite sides, it's a race. Push the pawns in front of the enemy king. Your own king is on the other side, so those pawns aren't its shield.", a: "h2h4 h4h5",
      t2: "White wants h4, h5 and a swap on g6 to open the h-file. Black will do the same with pawns and pieces on the queenside. Speed is everything." },
    { f: "r4rk1/pp2pp1p/6p1/7P/8/8/PPPQ1PP1/2K4R w - - 0 1", t: "Here the storm has arrived. Trade the pawn on g6, and the h-file opens for your rook.", m: "h5g6 h7g6 d2h6", a2: "h6h7 h6h8",
      t2: "The queen and rook line up on the h-file. Mate comes next move, whatever Black does." },
    { f: "r4rk1/pp3pp1/2p4p/8/6P1/2P5/PPQ4P/2KR2R1 w - - 0 1", t: "Your turn. Black's h6 pawn is a hook for your g-pawn. Hit it.", y: "g4g5",
      t2: "g5. If Black takes, the g-file opens straight at the king for your rook. If not, you take on h6 or push to g6, and the king's cover falls apart." },
  ],
});
