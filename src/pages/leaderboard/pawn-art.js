/* ABOUT THIS FILE
   A player on the Leaderboard: a solid game pawn with their first letter on its head, drawn with the podium's camera, lamp and materials (components/hero-art/solids.js),
   graphite for the others and the accent for you. It stands on the podium's steps and at the head of every row. Greek has its own flat one (pawn-flat.js). A part of podium.js.
     pawn(letter, me)  the drawing; Settings shows it beside the color dial (window.PawnArt)
*/
@include pages/leaderboard/pawn-flat.js
  window.PawnArt = (letter, me) => pawn(letter, me);
  const PAWNS = {}; // the body is the same for everyone, so each of the two is drawn once
  function pawn(letter, me) {
    const m = (me ? "a" : "g") + (heroFlat ? "s" : ""), mat = m[0];
    if (!PAWNS[m] && heroFlat) PAWNS[m] = pawnFlat(me);
    if (!PAWNS[m]) {
      const k = heroKit({ pitch: 17, slant: .26, cx: 40, cy: 92 });
      k.shade(hDisc(27), { x: 5, y: -3, z: .1 }, { lay: 0, soft: 3, dark: .5 });
      k.turned(hSmooth([[25, 0], [26.5, 2.5], [26.5, 8], [24, 11], [21, 13], [21.5, 16], [19, 21], [13.5, 29], [11, 38], [11, 43], [17, 45], [17.5, 48], [14, 50.500]], 4), mat, {}, { lay: 1 });
      k.ball(22, mat, { z: 65 }, { lay: 2 });
      PAWNS[m] = k.svg("pawn").replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, 'viewBox="4 4 76 98"');
    }
    return PAWNS[m].replace("</svg>", `<g transform="translate(40 30)" fill="#fff">${hWord(letter, 24, 112)}</g></svg>`);
  }
