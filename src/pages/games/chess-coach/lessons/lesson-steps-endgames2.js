/* ABOUT THIS FILE
   Chess lessons, Endgames: the teaching boards for the lessons added in v181. Step fields are explained in
   lesson-steps-basics.js. Every position was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  twobishops: [
    { f: "8/8/4k3/8/8/3BB3/8/4K3 w - - 0 1", t: "Two bishops standing side by side build a wall. One watches the light squares and the other watches the dark ones.", a: "d3a6 d3h7 e3a7 e3h6", t2: "The black king can't walk through that wall. Your own king has to help push it back." },
    { f: "5k2/8/5K2/8/3BB3/8/8/8 w - - 0 1", t: "Now Black's king is on the edge. White wants it in a corner, so the bishops take away the other squares one by one.", m: "e4c6 f8g8 f6g6 g8f8 d4c5 f8g8 c6d5 g8h8 c5d4", t2: "Checkmate. White's king covered g7 and h7, and the two bishops gave check in turn." },
    { f: "7k/8/6K1/3B4/8/8/8/2B5 b - - 0 1", t: "Be careful at the end. It's Black's move, the king isn't in check, and it has no square to go to.", a: "d5g8", t2: "That's stalemate, only a draw. In the corner, make sure your bishop move is a check." },
    { f: "6k1/8/3B2K1/8/8/7B/8/8 w - - 0 1", t: "Your turn. Your bishop on d6 already keeps the king from f8. Give check twice, and the second one is mate.", h: "f8", y: "h3e6 g8h8 d6e5", t2: "Be6+ and Be5 mate. The first check sent the king into the corner, and the second one finished it." },
  ],
  triangulation: [
    { f: "2k5/8/p1P5/P2K4/8/8/8/8 b - - 0 1", t: "It's Black's move here, and that's bad news for Black. Any king move lets White's king come closer.", m: "c8c7 d5c5 c7d8 c5b6 d8c8 b6a6", t2: "White won the a-pawn. But what if it had been White's move at the start? Then White needs a way to give the move to Black." },
    { f: "2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1", t: "This is the same board with White to move. White's king walks in a small triangle, while Black's king steps to the side and back.", a: "d5c4 c4d4 d4d5", m: "d5c4 c8d8 c4d4 d8c8 d4d5", t2: "White took three moves to come back and Black took two. It's the same board as before, but now it's Black's move." },
    { f: "8/8/8/4p1K1/2k1P3/8/8/8 w - - 0 1", t: "Your turn. If you step to f5 now, Black's king attacks your pawn and you must leave it. Take the longer way, so Black gets to d4 first.", h: "f5 d4", y: "g5f6 c4d4 f6f5", t2: "You took two moves to reach f5 instead of one. Now it's Black who has to move and give up the pawn." },
    { f: "5k2/8/5P1p/4K2P/8/8/8/8 w - - 0 1", t: "Your turn. If it were Black's move, you'd win. Start a triangle with your king, so you come back to e5 with Black to move.", h: "e5", y: "e5f4", also: "e5e4", t2: "If Black's king steps to e8 and back, yours goes round by f4 and e4. Then it's Black's move, and White wins." },
  ],
  outsidepasser: [
    { f: "8/8/3k2p1/7p/P2K3P/8/8/8 w - - 0 1", t: "Both sides have two pawns. But White's a-pawn is passed, and it's far from all the others. Black's king has to go and stop it.", h: "a4", m: "a4a5 d6c6 d4e5 c6b5 e5f6 b5a5 f6g6 a5b6 g6h5", t2: "The a-pawn pulled Black's king to one side, and White's king took everything on the other. The pawn was only the bait." },
    { f: "8/6pp/1p1k4/8/PP1K4/8/6PP/8 w - - 0 1", t: "Don't have one yet? You can make one. Where you have more pawns than your opponent, push and trade.", a: "a4a5", m: "a4a5 b6a5 b4a5", t2: "Now White has a passed pawn on the edge of the board, a long way from the pawns on the other side." },
    { f: "8/8/6p1/k3K2p/P6P/8/8/8 w - - 0 1", t: "Your turn. Black's king is about to take your a-pawn. Let it go. Where should your king be heading?", h: "a4", y: "e5f6", also: "e5f4", t2: "Your king goes for the g-pawn and the h-pawn. By the time Black's king has taken on a4, it's too far away to help." },
  ],
  oppbishops: [
    { f: "8/4k3/4P3/3K4/2B5/6b1/8/8 w - - 0 1", t: "White's bishop moves on light squares and Black's on dark ones. White is a pawn ahead, but Black's king sits on a dark square in front of the pawn.", h: "e7", t2: "White's bishop can never chase it away, so this is a draw. If you're behind, block on the color their bishop can't reach." },
    { f: "1k6/8/1P4P1/3K4/4B3/2b5/8/8 w - - 0 1", t: "How do you win one, then? With two passed pawns far apart. Black's king holds one, so the bishop must stop the other alone.", a: "b6b7 g6g8", m: "d5e6 c3d4 e6f7 d4c3 g6g7 c3g7 f7g7", t2: "White's king walked over to help, and Black had to give up the bishop for the pawn." },
    { f: "8/1Pk5/3b2P1/3B4/8/5K2/8/8 w - - 0 1", t: "Your turn. Black's king holds back the b-pawn. Which square can the black bishop never cover?", h: "b8", y: "g6g7", t2: "g7. The pawn becomes a queen on g8, a light square, and Black's bishop only moves on dark ones." },
  ],
  queenvpawn: [
    { f: "8/8/8/8/2Q5/8/3p1k2/7K w - - 0 1", t: "White's king is far away, so the queen must hold this pawn alone. Watch it pin the pawn to the king along the second row.", m: "c4c2 f2e3 c2d1", a2: "h1g2", t2: "Black's king left the line, so the queen went to d1, right in front of the pawn. Now the pawn is stuck, and White's king has time to walk over." },
    { f: "6K1/8/4Q3/8/8/8/2p5/1k6 w - - 0 1", t: "Pawns on the c-file and f-file have a trick. White checks, and Black's king steps into the corner. Watch what happens if the queen takes the pawn.", m: "e6b3 b1a1 b3c2", t2: "Stalemate. With White's king so far away, this is a draw. A pawn on the a-file or h-file can save Black in the corner too." },
    { f: "8/8/8/8/2K5/8/p3Q3/1k6 w - - 0 1", t: "Your turn. Your king is close, and that changes everything. Let the pawn become a queen, and set up mate.", y: "c4b3 a2a1q e2c2", t2: "Kb3 and Qc2 mate. Black got a new queen, but it only blocked the black king's way out." },
  ],
  rookvpawns: [
    { f: "K7/8/6kp/8/8/8/8/R7 w - - 0 1", t: "White's king is far away and Black's king wants to walk up the board with its pawn. White's rook draws a line.", m: "a1a5", a2: "a5h5", t2: "Black's king can't step onto the fifth row. While it waits, White's king has time to come over and help." },
    { f: "8/8/8/8/R4p2/4k3/8/2K5 w - - 0 1", t: "The best helper is your king. Here it hurries to stand in front of the pawn.", m: "c1d1 f4f3 d1e1 f3f2 e1f1 e3f3 a4a3 f3e4 f1f2", t2: "The king blocked the pawn, the rook gave a check, and the pawn was lost. A rook alone often can't do that." },
    { f: "R7/8/8/8/5p2/4k3/8/K7 w - - 0 1", t: "Your turn. Your king is too far away this time, so your rook must get behind the pawn. A check first saves you a move.", h: "f4", y: "a8e8 e3d3 e8f8", t2: "The check pushed Black's king away from its pawn. Now your rook is behind it, and the pawn can't be saved." },
  ],
  activeking: [
    { f: "6k1/pp3ppp/4n3/8/8/4N3/PP3PPP/6K1 w - - 0 1", t: "Early in the game your king hides. Once the queens and most pieces are gone, there's little left that can mate it, so bring it out.", m: "g1f1 g8f8 f1e2 f8e7 e2d3 e7d6", t2: "Both kings walked straight to the center. From there a king can guard its own pawns and attack the other side's." },
    { f: "6k1/1p3ppp/p1p5/P7/3K4/8/5PPP/6N1 w - - 0 1", t: "A king is great at eating pawns. Black's king is still at home, so White's walks right in.", a: "d4c5 c5b6 b6b7", m: "d4c5 g8f8 c5b6 f8e7 b6b7 c6c5 b7a6", t2: "It took two pawns, and Black's king came too late. Now no black pawn can stop White's a-pawn." },
    { f: "n7/8/1K6/2P5/8/8/5k2/8 w - - 0 1", t: "Your turn. Black has only a knight left, and it's in the corner. Use your king to trap it.", h: "a8", y: "b6b7", t2: "Kb7. The knight can only go to c7 or b6, and you can take it on either one. With it gone, your pawn runs home." },
  ],
  zugzwang: [
    { f: "8/8/8/2Kp4/3Pk3/8/8/8 b - - 0 1", t: "You can't skip a move in chess. Black's king guards the pawn on d5 and would love to stay, but it's Black's move.", a: "e4d5", m: "e4e3 c5d5", t2: "The king had to leave, so the pawn fell. That's zugzwang, a German word for being forced to move when every move hurts." },
    { f: "8/3k4/3Pp3/2K1B2n/8/8/8/8 b - - 0 1", t: "It happens to pieces too. The bishop covers every square the knight could go to, and Black's king has to watch the pawn.", h: "f4 g3 f6 g7", m: "d7d8 c5c6 d8e8 d6d7 e8e7 c6c7", t2: "Black's king had to give way, and now the pawn becomes a queen. Moving the knight would only have lost it." },
    { f: "8/8/3k4/p3pK2/4P3/8/P7/8 w - - 0 1", t: "Your turn. Black's king has to guard e5, but Black still has a spare move with the a-pawn. Take that spare move away.", h: "a5 e5", y: "a2a4", t2: "a4 blocks the pawn for good. Now Black has only king moves, and every one of them gives up e5." },
  ],
  breakthrough: [
    { f: "6k1/1p6/1P6/P7/8/8/8/6K1 w - - 0 1", t: "One black pawn holds back two white ones. White gives one away to clear the road for the other.", a: "a5a6", m: "a5a6 b7a6 b6b7", t2: "The black pawn had to leave the b-file, and nothing can stop the b-pawn now. That's a breakthrough." },
    { f: "8/1p6/1P1k4/P7/8/8/8/6K1 w - - 0 1", t: "Always check their king first. These are the same pawns, but Black's king is close.", m: "a5a6 b7a6 b6b7 d6c7", t2: "The king gets to the pawn in time, so White gave a pawn away for nothing. Break through when their king is too far away." },
    { f: "8/1pp5/p7/1PP5/P5k1/8/8/6K1 w - - 0 1", t: "Your turn. It's three pawns against three, and Black's king is far away. Which pawn do you give up to open a road for another?", y: "c5c6 b7c6 b5a6", t2: "c6. If the b-pawn takes, bxa6 and your a-pawn runs. If the a-pawn takes, cxb7 and your b-pawn runs. One of them always gets through." },
  ],
  connected: [
    { f: "8/8/8/2Pk4/3P4/8/8/6K1 b - - 0 1", t: "These two passed pawns stand side by side, and the back one guards the front one. What if Black's king takes the back one?", a: "d4c5", m: "d5d4 c5c6 d4d5 c6c7 d5d6 c7c8q", t2: "The other one ran away. So the pawns keep each other safe, even with White's king far away." },
    { f: "8/7k/2PP4/8/8/8/7K/3r4 w - - 0 1", t: "Two pawns this far up the board can even beat a rook, if the enemy king is far away.", m: "d6d7 h7g6 c6c7 d1d7 c7c8q", t2: "The rook could take only one of them. The other became a queen." },
    { f: "8/8/2PP4/8/6k1/8/7K/2r5 w - - 0 1", t: "Your turn. The rook is behind your c-pawn and wants to take it. Which pawn do you push?", a: "c1c6", y: "d6d7", t2: "d7. If the rook takes on c6, the d-pawn becomes a queen. If it runs to the d-file, the c-pawn goes on." },
  ],
  pawnrace: [
    { f: "6K1/8/8/P7/7p/1k6/8/8 w - - 0 1", t: "Both pawns need three moves to become a queen, and it's White's move. In a race like this, count before you run.", a: "a5a8 h4h1", m: "a5a6 h4h3 a6a7 h3h2 a7a8q", t2: "White got there first. Look at the long diagonal too: the queen on a8 already covers h1, so Black's pawn is stopped." },
    { f: "8/8/8/7P/3k4/p7/7K/8 w - - 0 1", t: "Sometimes both pawns get there. Then look at where the kings stand. Watch the line from h8 to a1.", a: "h8a1", m: "h5h6 a3a2 h6h7 a2a1q h7h8q d4d3 h8a1", t2: "White's new queen gave check, and Black's new queen stood behind the king on the same line. A check at the end can decide the race." },
    { f: "8/8/5k2/8/P5p1/8/8/6K1 w - - 0 1", t: "Your turn. You can run with your pawn or go after Black's. Count the moves, and see who can catch whom.", y: "a4a5", t2: "a5. Black's king is one step too slow to catch your pawn, and your own king is close enough to stop theirs." },
  ],
});
