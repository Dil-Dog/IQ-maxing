/* ABOUT THIS FILE
   Chess lessons, unit 1 (The basics): the teaching boards for each lesson's Learn part.
   A step is one board: f = position, t = what the coach says, a = arrows ("e2e4 g1f3"), h = squares to
   light up, m = moves that play by themselves, t2/a2 = what shows after them, y = moves you must find
   (yours, then the reply, then yours again...), also = first moves that are just as right as y's,
   free = the engine isn't asked: only y counts. Every position here was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  check: [
    { f: "4k3/8/8/8/8/8/8/4K2R w K - 0 1", t: "A check is an attack on the king. Watch the rook go to h8.", m: "h1h8 e8e7",
      t2: "Rh8+ is check. Black must answer it at once: move the king, block the line, or capture the checking piece. Here the king steps away." },
    { f: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", t: "Checkmate is a check with no way out. The king hides behind its own pawns.", m: "a1a8", h: "f8 h8",
      t2: "Ra8 is checkmate. The rook covers the whole back rank, the pawns block the king, and nothing can capture or block. The game is over." },
    { f: "k7/8/1K6/8/8/7Q/8/8 w - - 0 1", t: "Your turn. Find a checkmate in one move for White.", y: "h3h8",
      t2: "Checkmate. The queen covers the back rank and your king guards a7 and b7, so the black king has nowhere to go." },
  ],
  castle: [
    { f: "r3k2r/pppq1ppp/2npbn2/4p3/4P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1", t: "Castling is the one move where two pieces move together. The king steps two squares toward a rook, and the rook jumps to the king's other side.", m: "e1g1",
      t2: "White castled short, toward the h-rook. That's written O-O. The king is tucked behind pawns, and the rook is ready to come to the center." },
    { f: "4k3/8/8/8/2b5/8/8/R3K2R w KQ - 0 1", t: "Castling has rules. The king and that rook must not have moved, the squares between them must be empty, and the king can't castle out of, through, or into check.", a: "c4f1", h: "f1",
      m: "e1c1", t2: "The bishop on c4 watches f1, so White can't castle short. Castling long is still allowed, because none of the king's squares on that side are attacked. That's written O-O-O." },
    { f: "r3k2r/ppp2ppp/2n5/8/8/2N5/PPP2PPP/R3K2R w KQkq - 0 1", t: "Your turn. Castle short. Drag the king two squares to the right, or tap the king and then the h1 rook.", y: "e1g1", free: 1,
      t2: "Done. The king is safe on g1 and the rook has moved toward the middle." },
    { f: "3k4/ppp3pp/8/8/8/8/1r3PPP/R3K3 w Q - 0 1", t: "Your turn. Castling can attack too. The d-file is open to Black's king, and a rook has wandered to b2. Castle long.", y: "e1c1",
      t2: "Your rook checks the king from d1, and your king attacks the rook on b2. Black must deal with the check, so the rook is lost." },
  ],
  enpassant: [
    { f: "4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1", t: "A pawn may move two squares on its first move. Watch Black's d-pawn.", m: "d7d5",
      t2: "The pawn jumped to d5, landing right beside White's pawn on e5. It skipped the square d6, where White's pawn could have taken it." },
    { f: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", t: "For one move only, White may take it as if it had moved one square. This is en passant, French for 'in passing'.", a: "e5d6", m: "e5d6",
      t2: "The e5 pawn moved to d6 and the d5 pawn was removed. If White waits even one move, the chance is gone." },
    { f: "4k3/8/8/4Pp2/8/8/8/4K3 w - f6 0 1", t: "Your turn. Black's f-pawn just jumped from f7 to f5. Take it en passant.", y: "e5f6", free: 1,
      t2: "That's it: the pawn lands on f6 and the f5 pawn comes off the board." },
  ],
  promote: [
    { f: "8/4P3/8/8/2k5/8/8/4K3 w - - 0 1", t: "A pawn that reaches the far rank turns into a queen, rook, bishop or knight. Almost always you want a queen.", m: "e7e8q",
      t2: "The pawn became a queen. That's why pawns near the end of the board are so dangerous: they're one step from being the strongest piece." },
    { f: "3r2k1/4P3/8/8/8/8/8/6K1 w - - 0 1", t: "A pawn can also promote by capturing, the same diagonal way it always captures.", a: "e7d8", m: "e7d8q",
      t2: "The pawn took the rook on d8 and became a queen in the same move. It's even check." },
    { f: "6k1/1P3ppp/8/8/8/8/5PPP/6K1 w - - 0 1", t: "Your turn. Your pawn is one step from the end. Push it.", y: "b7b8q",
      t2: "A new queen, and look: it's checkmate on the back rank too." },
  ],
  opening: [
    { f: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", t: "Three habits win most openings: put pawns in the center, bring knights and bishops out toward it, and castle early.", h: "d4 e4 d5 e5", m: "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5",
      t2: "Both sides took a share of the center and brought out a knight and a bishop. Every move did one of the three jobs." },
    { f: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", t: "Early on, the f7 pawn is guarded only by the king. Black just played Nf6 and forgot about it. Your turn.", a: "h5f7 c4f7", y: "h5f7",
      t2: "Qxf7 is checkmate on move four. Playing g6 or Qe7 instead of Nf6 would have stopped it. Bringing your queen out early only works when your opponent slips like this." },
    { f: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", t: "Your turn. Both sides have developed two pieces and the center is set. Make your king safe.", y: "e1g1", free: 1,
      t2: "Castled by move four. Your king is out of the center before the fighting starts, and the rook can join soon." },
  ],
});
