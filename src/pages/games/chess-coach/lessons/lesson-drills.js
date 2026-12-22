/* ABOUT THIS FILE
   Chess Coach lessons: the hand-made positions for Play it out (lesson-play.js), for lessons a real puzzle can't
   practice well: the basic mates, stalemate, trading, building a bridge and perpetual check. You are White.
   f = position, n = moves allowed, t = what the coach says, g = the goal: "mate" (when left out), "keep" (stay
   clearly winning) or "even" (hold the draw), late = advice when a mate takes too long (left out: about the king).
   Part of coach.js, which lists it before lesson-play.js.
*/
    /* ================= LESSONS: drills ================= */
    const CC_LES_DRILL = {
      ladder: { f: "8/8/8/4k3/8/8/8/R3K2R w - - 0 1", n: 15, t: "Two rooks against a lone king. Checkmate within 15 moves. Hold one row, check on the next, and slide a rook away when the king comes close.", late: "Hold one row with one rook, then check on the next row with the other." },
      queenmate: { f: "8/8/8/4k3/8/8/8/4K2Q w - - 0 1", n: 20, t: "King and queen against a lone king. Checkmate within 20 moves. Push the king to the edge with your queen a knight's jump away, bring your king up, then mate. Watch out for stalemate." },
      rookmate: { f: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", n: 30, t: "King and rook against a lone king. Checkmate within 30 moves. Use the rook to cut the king off one row at a time, and bring your king up to help." },
      stalemate: { f: "7k/7p/8/8/8/8/8/K5Q1 w - - 0 1", n: 30, t: "You're far ahead, but the black king is almost out of moves. Checkmate within 30 moves, and watch out for stalemate all the way." },
      trade: { f: "r3k3/pp3ppp/8/8/8/2N5/PP3PPP/R3K3 w - - 0 1", n: 10, g: "keep", t: "You're a knight ahead. Swap the rooks if you can, keep your pawns, and hold on to your advantage for 10 moves." },
      lucena: { f: "3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1", n: 10, g: "keep", t: "Rook and pawn against rook. Build the bridge, make a queen, and be clearly winning after 10 moves." },
      perpetual: { f: "5rk1/q4p2/8/8/8/8/3Q1PPP/6K1 w - - 0 1", n: 10, g: "even", t: "You're a rook behind. Keep giving check until the game is a draw." },
    };
