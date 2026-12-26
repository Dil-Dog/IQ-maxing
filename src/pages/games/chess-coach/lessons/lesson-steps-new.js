/* ABOUT THIS FILE
   Chess lessons, the 16 added in v179 to fill the gaps from beginner to about 1800: the teaching boards for each
   lesson's Learn part. Step fields are explained in lesson-steps-basics.js. Every position was checked with
   Stockfish 16. The practice puzzles are in lesson-puzzles-new.js and the bot drills in lesson-drills.js.
*/
Object.assign(CC_LES_STEPS, {
  pieces: [
    { f: "4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1", t: "Rooks move in straight lines and bishops move on diagonals. The queen can do both, as far as the way is clear.", a: "d4d8 d4h8 d4h4 d4g1 d4d1 d4a1 d4a4 d4a7", t2: "The king also moves in every direction, but only one square at a time." },
    { f: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", t: "The knight moves in an L: two squares one way, then one to the side. It can jump over anything in between.", a: "g1f3 b1c3", m: "g1f3", t2: "The knight hopped over its own pawns to f3. No other piece can do that." },
    { f: "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1", t: "Pawns are different. They move straight ahead, one square at a time, but they take diagonally.", a: "e4d5", m: "e4d5", t2: "The pawn took on d5. On its first move a pawn may also go two squares, and no pawn ever moves backward." },
    { f: "4k3/pp3p2/8/3r4/8/2N5/5PP1/4K3 w - - 0 1", t: "Your turn. You take a piece by landing on its square. Your knight can take something right now.", y: "c3d5", t2: "The knight landed on d5 and took the rook. Every piece except the pawn takes the same way it moves." },
  ],
  value: [
    { f: "k7/8/8/pnbrq3/8/8/8/7K w - - 0 1", t: "Think of each piece's worth in pawns. A knight or a bishop is worth about three pawns, a rook five, and a queen nine.", h: "a5 b5 c5 d5 e5", t2: "The king has no price. If it's checkmated, the game is over." },
    { f: "5rk1/5ppp/3B4/8/8/8/5PPP/6K1 w - - 0 1", t: "White's bishop can take the rook, and the king will take back. Is that a good trade?", a: "d6f8", m: "d6f8 g8f8", t2: "Yes. White gave a bishop, worth three, and got a rook, worth five. Players call that winning the exchange." },
    { f: "3r2k1/5pp1/7p/3n4/8/1B6/5PPP/3R2K1 w - - 0 1", t: "When a piece is guarded, count. A bishop and a rook attack the knight on d5, and only a rook guards it.", a: "b3d5 d1d5", h: "d5", m: "b3d5 d8d5 d1d5", t2: "Two attackers beat one guard. White took with the cheaper piece first, gave a bishop, and got a knight and a rook." },
    { f: "6k1/5pp1/2p1p2p/3n4/2P5/8/5PPP/3R2K1 w - - 0 1", t: "Your turn. The knight on d5 is guarded twice. You can take it with your pawn or your rook. Pick the right one.", h: "d5", y: "c4d5", t2: "cxd5 wins a knight for a pawn. If the rook had taken, you'd have given five to get three." },
  ],
  stalemate: [
    { f: "7k/5Q2/8/8/8/8/8/6K1 b - - 0 1", t: "It's Black's move. The king isn't in check, but every square it could go to is covered. That's stalemate, and the game is a draw.", a: "f7g8 f7g7 f7h7", o: "w", t2: "White is a whole queen ahead and still doesn't win." },
    { f: "7k/8/6K1/3Q4/8/8/8/8 w - - 0 1", t: "Your turn. Your queen and king already cover every square around the black king. Any move that isn't check could be stalemate, so give mate.", a: "d5g8", y: "d5d8", t2: "Qd8 is mate. The king had no squares before and it has none now, but this time it's in check." },
    { f: "8/8/3k4/8/8/3K1B2/8/8 w - - 0 1", t: "There are other draws. A king with only a bishop or only a knight can't checkmate a lone king, so the game ends at once.", h: "f3", t2: "It's also a draw if the same position comes up three times, or after fifty moves each with no capture and no pawn move." },
  ],
  safe: [
    { f: "4k3/ppp2ppp/8/4p3/3N4/8/PPP2PPP/4K3 w - - 0 1", t: "After every move your opponent makes, ask what it attacks. Black's pawn just came to e5, and it hits your knight.", a: "e5d4", t2: "Losing a knight for a pawn is a bad deal, so the knight has to move." },
    { f: "r5k1/5pp1/7p/8/B7/8/5PPP/R5K1 w - - 0 1", t: "Then check your own move. What was that piece guarding? Watch the rook leave the a-file.", a: "a1a4", m: "a1d1 a8a4", t2: "The rook was the only guard of the bishop, so Black took it for free. Look at what you leave behind." },
    { f: "6k1/pp3pp1/7p/4n3/1b6/8/PP3PPP/4R1K1 w - - 0 1", t: "Your turn. Black's bishop attacks your rook. Save the rook, and win something while you're at it.", a: "b4e1", y: "e1e5", t2: "Rxe5. The rook got away from the bishop and took a knight that nothing guarded." },
  ],
  tempo: [
    { f: "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3", t: "Black's queen came out early. White wants to bring out a knight anyway. Watch where it goes.", a: "b1c3", m: "b1c3 d5a5 g1f3", t2: "The knight attacked the queen, so Black spent a move saving it. White brought out another knight for free. That's called winning a tempo." },
    { f: "r5k1/pbp2ppp/1p3q2/8/4P3/2P3P1/PP2QPBP/5RK1 w - - 0 1", t: "Your turn. Your bishop wants to take on b7, but your own pawn is in the way. Move the pawn so Black has no time to save the bishop.", h: "b7", y: "e4e5 f6e7 g2b7", t2: "The pawn attacked the queen and opened the line. Black had to save the queen, so your bishop took a piece for free." },
  ],
  clearance: [
    { f: "5rk1/5pp1/8/8/8/3B4/PK6/2Q4R w - - 0 1", t: "White's queen wants to get to h7, where the bishop would guard it. But White's own rook stands on the h-file, right where the queen needs to go.", a: "c1h1 h1h7", m: "h1h8 g8h8 c1h1 h8g8 h1h7", t2: "Checkmate. The rook gave itself up with check, so Black had no time to do anything else, and the queen took its place." },
    { f: "r1b2rk1/pp2bpp1/2p2n1p/q7/4N3/2PQ4/PPB2PPP/3R2K1 w - - 0 1", t: "Your turn. Your queen could give mate on h7, but your own knight is in the way. Move the knight with a check.", a: "d3h7", y: "e4f6 e7f6 d3h7", t2: "Nxf6+ and Qh7 mate. Black had to answer the check, and by then the road to h7 was open." },
  ],
  trade: [
    { f: "3r4/pp2kppp/8/8/8/2N5/PP3PPP/3R2K1 w - - 0 1", t: "White is a knight ahead. The simplest plan is to swap the rooks.", a: "d1d8", m: "d1d8 e7d8", t2: "Now Black has only a king and pawns, and nothing to fight White's knight with. The fewer pieces left, the more your extra one counts." },
    { f: "4k3/8/8/8/8/2N5/1P6/4K3 w - - 0 1", t: "Swap pieces, but hold on to your pawns. A king and a knight can't checkmate on their own.", h: "b2", t2: "So this one pawn is the whole win. Lose it and the game is a draw." },
    { f: "3r4/4k1p1/P6p/8/8/8/3R2PP/6K1 w - - 0 1", t: "Your turn. One trade turns this into a race you can't lose. Find it.", y: "d2d8", t2: "Rxd8. After Kxd8 the pawn goes to a7, and with the rooks gone nothing can stop it from becoming a queen." },
  ],
  ladder: [
    { f: "8/8/4k3/R7/8/8/8/1R4K1 w - - 0 1", t: "Two rooks can give mate without any help. One holds a row, the other checks on the next. Watch them take turns.", m: "b1b6 e6e7 a5a7 e7e8 b6b8", t2: "Checkmate. Each check pushed the king back one row, until no rows were left. It's like climbing a ladder." },
    { f: "8/2k5/1R6/R7/8/8/8/6K1 w - - 0 1", t: "Sometimes the king attacks one of your rooks. Then slide that rook to the far side, on the same row.", a: "c7b6", m: "b6h6 c7d7 a5a7 d7e8 h6h8", t2: "The rook got away and still held its row. After that, the ladder went on as before." },
    { f: "8/4k3/R7/8/8/8/8/1R4K1 w - - 0 1", t: "Your turn. Your rook on a6 already holds the sixth row. Climb the last two steps and give mate.", y: "b1b7 e7f8 a6a8", t2: "Rb7+ and Ra8 mate. One rook held a row while the other gave check. A queen and a rook can do it the same way." },
  ],
  queenhelp: [
    { f: "5rk1/5p1p/5PpQ/8/8/8/5PPP/6K1 w - - 0 1", t: "This is one of the most common mates. The queen lands right next to the king, and another piece guards the queen.", a: "f6g7", m: "h6g7", t2: "Qg7 is mate. The pawn on f6 guards the queen, so the king can't take it." },
    { f: "5rk1/5ppp/8/7Q/8/8/5PPP/6K1 w - - 0 1", t: "The helper matters. Here the queen goes in alone.", m: "h5h7 g8h7", t2: "The king simply took the queen. Bring the helper first, then the queen." },
    { f: "5rk1/5ppp/8/8/7Q/3B4/5PPP/6K1 w - - 0 1", t: "Your turn. The helper is ready: your bishop on d3 looks at h7.", a: "d3h7", y: "h4h7", t2: "Qxh7 is mate. The bishop guards the queen, and Black's own rook on f8 blocks the way out." },
  ],
  opera: [
    { f: "1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 0 1", t: "This king never castled. A rook can land right beside it, guarded by a bishop from far away.", a: "g5d8", m: "d1d8", t2: "Rd8 is mate. The bishop guards the rook and covers e7, and Black's own pieces fill f7 and f8." },
    { f: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1", t: "Your turn. This was played at the Paris opera in 1858. Black's knight blocks your rook. Get it out of the way.", y: "b3b8 d7b8 d1d8", t2: "Qb8+ and Rd8 mate. The queen pulled the knight off the d-file, and the rook did the rest." },
  ],
  pillsbury: [
    { f: "5rk1/5p1p/5B2/8/8/8/5P1P/3R3K w - - 0 1", t: "Black's g-pawn is gone, so the g-file leads straight to the king. White's bishop already covers g7 and h8.", h: "g7 h8", m: "d1g1", t2: "Rg1 is mate. The bishop covers the corner, and Black's own rook and pawns block the other squares." },
    { f: "5rk1/5p1p/7B/8/8/8/5P1P/3R3K w - - 0 1", t: "Your turn. This time the bishop starts on h6. Give check, and keep giving check.", y: "d1g1 g8h8 h6g7 h8g8 g7f6", t2: "Rg1+, Bg7+ and Bf6 mate. The bishop stepped off the g-file, so the rook gave check while the bishop covered the corner." },
  ],
  queenmate: [
    { f: "8/8/8/3k4/8/8/8/Q3K3 w - - 0 1", t: "The queen can't mate alone, but it can box the king in. Put it a knight's jump away from the king, then copy the king's moves.", m: "a1f6 d5c5 f6e6 c5d4 e6f5 d4c4 f5e5", t2: "Every time the king moved, the queen moved the same way. Keep going until the king is stuck on the edge." },
    { f: "5k2/3Q4/8/8/8/8/8/4K3 w - - 0 1", t: "Now the king is on the edge. Leave the queen where it is and walk your own king over.", m: "e1e2 f8g8 e2e3 g8h8 e3e4", t2: "Black's king can only shuffle along the back row. Careful now: with the king on h8, a queen on f7 or g6 would be stalemate." },
    { f: "6k1/3Q4/5K2/8/8/8/8/8 w - - 0 1", t: "Your turn. Your king is close enough now. Give mate.", y: "d7g7", t2: "Qg7 is mate. Your king guards the queen, so the black king can't take it." },
  ],
  rookmate: [
    { f: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", t: "A rook is a wall. The king can't cross the row it stands on.", m: "a1a4", t2: "Now the black king can't get past the fourth row. Your own king can walk up behind the wall." },
    { f: "8/8/8/4k3/7R/4K3/8/8 w - - 0 1", t: "When the two kings face each other, a check from the side pushes the king back.", a: "h4h5", m: "h4h5 e5d6", t2: "Your king covers the row below, so Black had to go back a row. If the kings aren't facing yet, make a waiting move with the rook." },
    { f: "4k3/8/4K3/8/8/8/8/R7 w - - 0 1", t: "Your turn. The king is on the edge, and your king stands opposite. Finish it.", y: "a1a8", t2: "Ra8 is mate. The rook covers the back row, and your king covers the squares in front of Black's king." },
  ],
  rookpawn: [
    { f: "k7/8/1K6/P7/8/8/8/8 w - - 0 1", t: "White is a pawn ahead, but it's on the edge of the board, and Black's king is already in the corner. Watch.", m: "a5a6 a8b8 a6a7 b8a8 b6a6", t2: "Stalemate. With an edge pawn, a king that reaches the corner in front of it can't be pushed out, so it's a draw." },
    { f: "7k/8/6K1/7P/8/3B4/8/8 w - - 0 1", t: "Even an extra bishop may not help. The pawn queens on h8, a dark square, and this bishop only moves on light squares.", h: "h8", t2: "It can never chase the king out of the corner, so this is a draw. Players call it the wrong bishop." },
    { f: "3k4/8/2K5/8/P7/8/8/8 w - - 0 1", t: "Your turn. Black's king is heading for the corner. Keep it out.", y: "c6b7", t2: "Kb7. Your king covers the corner and the squares next to it, so the pawn walks all the way." },
  ],
  lucena: [
    { f: "3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1", t: "White's king is stuck in front of its own pawn. The rook goes to the fourth row first, and then the king comes out.", m: "f1f4 c2c1 d8e7 c1e1 e7d6 e1d1 d6e6 d1e1 e6d5 e1d1 f4d4", t2: "The rook stepped in front of the check on d4, and now the pawn becomes a queen. Players call this building a bridge." },
    { f: "8/3P2k1/8/3K4/5R2/8/8/3r4 w - - 0 1", t: "Your turn. The black rook keeps checking your king. Build the bridge.", y: "f4d4", t2: "Rd4 stops the checks for good. If the rooks are swapped, the pawn becomes a queen right after." },
    { f: "4k3/7R/r7/3KP3/8/8/8/8 w - - 0 1", t: "Now the defense. Black's king stands in front of the pawn, and the rook guards the sixth row, so White's king can't come closer.", o: "b", m: "e5e6 a6a1 d5d6 a1d1 d6e5 d1e1", t2: "When the pawn went to e6, the rook ran to the far end and gave checks from behind. White's king has nowhere to hide, so it's a draw." },
  ],
  perpetual: [
    { f: "5rk1/q4p2/8/8/8/8/3Q1PPP/6K1 w - - 0 1", t: "White is a rook behind. But two of the pawns in front of Black's king are gone, and White's queen can start checking.", m: "d2g5 g8h7 g5h5 h7g7 h5g5", t2: "The king goes back and forth and the checks never stop. The same position keeps coming up, so the game is a draw." },
    { f: "r4r1k/q4p1p/8/8/7Q/8/5PPP/6K1 w - - 0 1", t: "Your turn. You're two rooks behind. Save the game with checks.", y: "h4f6 h8g8 f6g5", t2: "Qf6+ and Qg5+. The king can only step between g8 and h8, and your queen keeps following it. It's a draw." },
  ],
});
