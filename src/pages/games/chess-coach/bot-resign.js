/* ABOUT THIS FILE
   When a losing bot resigns, measured from real Lichess rapid games.
*/
// Chance per move that a player resigns, by rating and by how lost they are (engine score, centipawns, for the
// side to move). From Lichess rapid games with engine analysis (Oct + Nov 2026, app-src/cal3/resign.py).
// Lower-rated players resign later: a 600 resigns on about 1 move in 40 when completely lost, a 2000 on 1 in 9.
// columns: lost by 20+ pawns or mate, 9-20, 6-9, 4-6, 2.5-4 pawns
const CC_RESIGN = [[600, [.024, .02, .01, .005, .003]], [950, [.038, .032, .016, .006, .003]], [1250, [.06, .053, .023, .008, .004]],
  [1550, [.079, .074, .031, .009, .004]], [1850, [.103, .098, .043, .013, .004]], [2150, [.108, .111, .051, .014, .005]]];
function ccResignChance(r, score) {
  const k = score <= -2000 ? 0 : score <= -900 ? 1 : score <= -600 ? 2 : score <= -400 ? 3 : score <= -250 ? 4 : -1;
  if (k < 0) return 0;
  const T = CC_RESIGN, x = Math.max(T[0][0], Math.min(T[T.length - 1][0], r)); let i = 1; while (i < T.length - 1 && T[i][0] < x) i++;
  const [r0, a] = T[i - 1], [r1, b] = T[i]; return a[k] + (b[k] - a[k]) * (x - r0) / (r1 - r0);
}
