/* ABOUT THIS FILE
   Chess lessons, Pawn play: the teaching boards for the lessons added in v181. Step fields are explained in
   lesson-steps-basics.js. Every position was checked with Stockfish 16.
*/
Object.assign(CC_LES_STEPS, {
  doubled: [
    { f: "r4rk1/ppp2ppp/2np1n2/4p3/4P3/2NPbN2/PPP2PPP/R4RK1 w - - 0 1", t: "Doubled pawns stand on the same file, one in front of the other. They aren't always bad. White is about to take back with the f-pawn.", a: "f2e3", m: "f2e3",
      t2: "Now the e-pawns are doubled, but the new one guards d4 and f4. And no white pawn is left on the f-file, so the rook has more room.", a2: "e3d4 e3f4" },
    { f: "4k3/1pp2ppp/p1p5/8/4P3/8/PPP2PPP/4K3 w - - 0 1", t: "Here they hurt. On the right, White has four pawns against three and can make a passed pawn.", h: "c6 c7",
      t2: "On the left, Black also has four against three. But two of them are doubled, so White can stop them. It's almost like being a pawn up." },
    { f: "r4rk1/pp3p1p/2p2n2/3p2q1/8/2PB1P2/PP2QP1P/R4R1K w - - 0 1", t: "Your turn. Your f-pawns are doubled because a g-pawn took on f3. That left the g-file open. Use it.", y: "f1g1",
      t2: "Rg1. The queen can't step off the g-file, because the king is right behind it. Doubled pawns often leave an open file next door for your rook." },
  ],
  isolani: [
    { f: "r1bq1rk1/1p2bppp/p1n1pn2/8/3P4/2NBBN2/PP3PPP/R2QR1K1 w - - 0 1", t: "White has a pawn on d4 and no pawn on the c-file or the e-file. A lone center pawn like this can be a strength. It guards c5 and e5, two fine squares for a knight.", a: "d4c5 d4e5", m: "f3e5",
      t2: "With many pieces on the board, White has space and open lines. The side with the lone pawn should attack." },
    { f: "r2q1rk1/pp2bppp/1n2pn2/8/3P4/2N2N2/PP2QPPP/R1B2RK1 b - - 0 1", t: "The other side wants to stop that pawn. The square right in front of it is perfect for a knight, because no white pawn can chase it away.", h: "d5", m: "b6d5",
      t2: "The pawn is blocked. Now Black would like to trade pieces, because then the lone pawn gets harder to guard." },
    { f: "3r2k1/pp1q1pp1/4p2p/3r4/3P4/P2Q4/1P1R1PPP/3R2K1 b - - 0 1", t: "Many pieces are gone, and the lone pawn is stuck. Black hits it once more, with a pawn.", a: "e6e5", m: "e6e5 d3f3 d5d4",
      t2: "The pawn couldn't take on e5, because White's queen stood behind it on the d-file. So Black won it. Block it, trade pieces, then win it." },
    { f: "r2q1rk1/pp2bppp/2n1b3/8/3P4/2N2N2/PP2BPPP/R2Q1RK1 w - - 0 1", t: "Your turn. Nothing stands in front of your lone pawn. Play the push that everyone with this pawn dreams of.", y: "d4d5",
      t2: "d5 hits the knight and the bishop at once, and your own knight guards the pawn. When the square in front is free, look at this push first." },
  ],
  hangingpawns: [
    { f: "r2q1rk1/pb2bppp/1pn1pn2/8/2PP4/P1N2N2/1B2BPPP/R2Q1RK1 w - - 0 1", t: "White's pawns on c4 and d4 stand side by side, with no pawn on the b-file or the e-file. Players call them hanging pawns.", h: "b5 c5 d5 e5",
      t2: "Side by side they're strong. Together they guard four squares in a row, and either one may push." },
    { f: "2rr2k1/p4ppp/1q3n2/2pp4/8/1P2PN2/P4PPP/2RQ1RK1 b - - 0 1", t: "This time Black has them. No pawn can guard either one, and a push changes everything. Watch the c-pawn go forward.", m: "c5c4 f3d4", h: "c5 d5",
      t2: "Now no black pawn guards d4. White's knight sits there and blocks the d-pawn. So push only when you gain something." },
    { f: "3q1rk1/4rpp1/2nb1n1p/2pp4/8/P1N1BN1P/1P3PP1/2RQR2K w - - 0 1", t: "Your turn. Black's hanging pawns are under fire. Count who attacks d5 and who guards it, then take.", h: "d5", y: "c3d5",
      t2: "Nxd5. Your knight and queen attack the pawn, and only the knight on f6 guards it. Your knight hits the rook on e7 too, and c5 is the next target." },
    { f: "r4rk1/1b2qp2/p2b1npp/2pp4/8/2BBPQN1/PP3PPP/2R2RK1 b - - 0 1", t: "Your turn. Now the hanging pawns are yours, and you're Black. Your bishop on b7 is waiting behind one of them. Which push opens its line?", a: "b7f3", y: "d5d4",
      t2: "d4 hits the bishop on c3, and your own bishop now attacks the queen. That's the power of these pawns. Push at the moment it hurts." },
  ],
  backward: [
    { f: "r2q1rk1/pp2bppp/2np4/2p1p3/4P3/2N1B3/PPP2PPP/R2Q1RK1 w - - 0 1", t: "Black's pawns on c5 and e5 have gone ahead, and the d6 pawn was left behind. It's a backward pawn. If it steps to d5, White's e-pawn or knight can take it.", h: "d6", a: "e4d5 c3d5", m: "c3d5",
      t2: "No black pawn can guard d6, and none can chase the knight from d5. The square in front of a backward pawn is a great home for a piece." },
    { f: "3r2k1/pp1r1pp1/3p1n1p/2p1p3/4P3/2N2P2/PPPR2PP/3R2K1 w - - 0 1", t: "White has no d-pawn, so the rooks can look straight at d6. Two rooks attack it and two guard it. Watch White add one more attacker.", a: "d1d6 c3b5", m: "c3b5 f6e8",
      t2: "The knight had to go home to help. Now three black pieces are tied to one pawn. Pile up, and the guards have no time for anything else." },
    { f: "8/3q2k1/1R1p2p1/r1p1p3/4P1p1/3Q4/5PP1/6K1 w - - 0 1", t: "Your turn. The backward pawn on d6 is hit by your rook and your queen, and only the queen guards it. Collect it the right way.", h: "d6", y: "b6d6",
      t2: "Rxd6. Take with the rook, and it hits the queen as well. If the queen takes your rook, your queen takes back." },
  ],
  chains: [
    { f: "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 1", t: "White's pawns on d4 and e5 make a chain. The one behind guards the one in front. The pawn at the back is the base, and no pawn guards it. Black hits the base.", h: "d4", m: "c7c5",
      t2: "The e5 pawn is only as strong as the pawn behind it. So go for the base first, and the front gets weak by itself." },
    { f: "r3nrk1/pp3ppp/3p4/3Pp3/2P1P3/5N2/PP3PPP/R4RK1 w - - 0 1", t: "Black has a chain too, from d6 to e5, and d6 is the base. Watch what happens to e5 when the base is pulled away.", h: "d6", m: "c4c5 d6c5 f3e5",
      t2: "The pawn that guarded e5 left to take on c5, so nothing guarded it and the knight took it. Hit the base, and the front falls." },
    { f: "7k/3q2p1/3p2Qp/4p3/pP3p2/r4P1P/6P1/3R2K1 w - - 0 1", t: "Your turn. Black's chain runs from d6 to e5 to f4. Find its base and take it with the right piece.", y: "d1d6",
      t2: "Rxd6 takes the base and hits the queen. If the queen takes your rook, your queen takes back. And now no pawn guards e5." },
  ],
  minorityattack: [
    { f: "r4rk1/pp2qppp/2p2n2/3p4/1P1P4/2NQP3/P4PPP/1R3RK1 w - - 0 1", t: "On the left, White has two pawns against three. You'd think White should leave them alone. But White sends the smaller group forward.", h: "a7 b7 c6", a: "b4b5", m: "b4b5 f8c8 b5c6 b7c6",
      t2: "The pawns traded, and Black's c-pawn is left with no pawn to guard it. That's the point of the minority attack: two pawns go in, and one weak pawn stays behind." },
    { f: "r4rk1/pp2qppp/2p2n2/3p4/1P1P4/2NQP3/P4PPP/1R3RK1 w - - 0 1", t: "What if Black takes on b5 instead? Look at the d5 pawn afterward.", a: "b4b5", m: "b4b5 c6b5 c3b5",
      t2: "Now d5 has lost its helper. No black pawn can guard it anymore. Black gets a weak pawn either way." },
    { f: "2rr2k1/pp3ppp/2p5/3p4/1P1P4/4P3/P1R2PPP/2R3K1 w - - 0 1", t: "Your turn. Your rooks are lined up on the c-file, and your two pawns face three. Start the attack.", a: "c2c6", y: "b4b5",
      t2: "b5. The c6 pawn is hit by your pawn and your rooks. If the pawns trade on c6, a weak pawn is left right in front of your rooks." },
    { f: "2r3k1/p2r1ppp/2p2n2/3p4/N2P4/4P3/P1R2PPP/2R3K1 w - - 0 1", t: "Your turn. The b-pawns are gone, and the weak c-pawn is left. Pick the fruit of your attack.", h: "c6", y: "c2c6 c8c6 c1c6",
      t2: "You won the pawn. Two rooks attacked it and only one rook guarded it. That's what the b-pawn worked for." },
  ],
  breaks: [
    { f: "r4rk1/ppp1qppp/3p1n2/3Pp3/2P1P3/2N2P2/PP1Q2PP/R4RK1 w - - 0 1", t: "The center is locked. The pawns stand nose to nose, and no piece gets through.", h: "d5 e4 d6 e5", a: "c4c5 f6e8 f7f5",
      t2: "The way in is a pawn break, a push that bumps into an enemy pawn. White dreams of c5. Black moves the knight and dreams of f5." },
    { f: "r4rk1/pp2bpp1/3p3p/2pPp3/4P3/1P1B4/P4PPP/1R3RK1 w - - 0 1", t: "Get ready before you push. White's rook already stands behind the b-pawn. Now the break makes sense.", a: "b3b4 b1b4", m: "b3b4 c5b4 b1b4",
      t2: "The pawns traded, the b-file opened, and the rook hits b7 at once. Before the push, that rook had nothing to do." },
    { f: "1r4k1/1np3b1/3p3p/1P1Pp3/4Pp2/1R1B1N1P/5KP1/8 w - - 0 1", t: "Your turn. The center is locked again, and your rook waits behind a pawn. Which push opens the way?", y: "b5b6 c7b6 b3b6",
      t2: "The b-file is open and your rook is in. The knight on b7 can't move, or you take the rook behind it. Next, your bishop comes to a6." },
  ],
});
