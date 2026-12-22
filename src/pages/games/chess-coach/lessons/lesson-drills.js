/* ABOUT THIS FILE
   Chess Coach lessons: the hand-made positions for Play it out (lesson-play.js), for lessons a real puzzle can't
   practice well: the basic mates, stalemate, trading, building a bridge, perpetual check and a few endgames. You are White.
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
      twobishops: { f: "8/8/4k3/8/3BB3/4K3/8/8 w - - 0 1", n: 40, t: "King and two bishops against a lone king. Checkmate within 40 moves. Keep the bishops side by side, use your king to help, and push the black king into a corner.", late: "Keep the bishops side by side, and walk your king up to help them push." },
      queenvpawn: { f: "7K/8/8/8/Q7/8/3pk3/8 w - - 0 1", n: 10, g: "keep", t: "Black's pawn is one step from becoming a queen, and your king is far away. Stop the pawn, bring your king closer, and be clearly winning after 10 moves." },
      rookvpawns: { f: "K7/8/6kp/8/8/8/8/R7 w - - 0 1", n: 10, g: "keep", t: "Your king is far away. Keep the black king back with your rook, bring your own king over, and be clearly winning after 10 moves." },
      connected: { f: "8/8/4k2p/8/2PP4/8/8/6K1 w - - 0 1", n: 10, g: "keep", t: "You have two passed pawns side by side, and Black has a pawn of its own to run with. Keep yours together, use your king, and be clearly winning after 10 moves." },
    };
