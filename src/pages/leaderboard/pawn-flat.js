/* ABOUT THIS FILE
   Greek: a player's pawn on the Leaderboard, drawn like Sisyphus's boulder and the columns on Progress: one plain tone, a lit edge on the left and a hard shade on the right,
   slate for the others, the accent for you. Same size and place as Lab's turned pawn. A part of pawn-art.js.
     pawnFlat(me)  the drawing without its letter
*/
  function pawnFlat(me) {
    const P = hSmooth([[25, 0], [26.5, 2.5], [26.5, 8], [23, 11], [20.5, 15], [17, 21], [12.5, 29], [10.5, 38], [10.5, 42.5], [17, 44.500], [17.5, 48], [13, 51]], 4), r1 = v => +v.toFixed(1), y = z => 92 - z * .956;
    const mix = (c, n) => me ? `color-mix(in srgb,var(--hero-acc),${c} ${n}%)` : null, base = me ? "var(--hero-acc)" : "#4F6275", lit = mix("#fff", 38) || "#8094A8", shade = mix("#000", 34) || "#33424F", deep = mix("#000", 52) || "#24303B";
    // the strip of the body between two shares of its width (-1 the left edge, 1 the right one); its foot is round
    const strip = (a, b, fill, from = 0, to = 99) => { const q = P.filter(([, z]) => z >= from && z <= to), foot = (r, s) => y(q[0][1]) + r * .29 * Math.sqrt(1 - s * s), line = (s, l) => l.map(([r, z]) => `${r1(40 + r * s)} ${r1(z === q[0][1] ? foot(r, s) : y(z))}`), r = q[0][0];
      return `<path fill="${fill}" d="M${line(a, q).join("L")}L${line(b, [...q].reverse()).join("L")}A${r} ${r1(r * .29)} 0 0 1 ${r1(40 + r * a)} ${r1(foot(r, a))}Z"/>`; };
    const ring = (r, z, t) => `<path fill="${deep}" d="M${40 - r} ${r1(y(z))}A${r} ${r1(r * .29)} 0 0 0 ${40 + r} ${r1(y(z))}V${r1(y(z) - t)}A${r} ${r1(r * .29)} 0 0 1 ${40 - r} ${r1(y(z) - t)}Z"/>`;
    return `<svg class="hart pawn" viewBox="4 4 76 98" aria-hidden="true"><path fill="#1F2A36" fill-opacity=".26" d="M22 95L58 84C72 82 78 87 74 92C70 98 48 101 34 99Z"/>${strip(-1, 1, base)}${strip(-1, -.62, lit)}${strip(.3, 1, shade)}${ring(20.5, 14, 1.6)}${ring(10.5, 40.5, 2.4)}<circle cx="40" cy="30" r="22" fill="${base}"/><path fill="${shade}" d="M51 11A22 22 0 1 1 22.500 43A24 24 0 0 0 51 11Z"/><path fill="${lit}" d="M19 36.500A22 22 0 0 1 42 8.100A26 26 0 0 0 19 36.500Z"/></svg>`;
  }
