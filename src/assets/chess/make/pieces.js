/* ABOUT THIS FILE
   The shapes of the chess pieces: outlines turned on a lathe, and the knight's head. Used by render.js; not part of the page.
   To make the pictures again (from this folder):
     node render.js /tmp/pieces 540        draws them large, about a minute
     python3 pack.py /tmp/pieces 540 180   makes the small .webp files there; copy those to src/assets/chess/
   The large kings of Mate Finder (wk-large, bk-large): render.js at 1000, pack.py 1000 500 k with EDGE widths .16 and .15, then cut to the drawing.
   One piece only: add its letter to both (node render.js /tmp/pieces 540 q). The helmet and the mirror: props.py.
*/
// The shapes, in the 45-unit box of the boards. y = height above the square, r = radius. Knight = a carved flat head on a turned foot.
const S = (ps, n = 6) => { const out = [], at = i => ps[Math.max(0, Math.min(ps.length - 1, i))];
  for (let i = 0; i < ps.length - 1; i++) { if (ps[i][2] || 0) { out.push(ps[i]); if (ps[i][2] === 2) continue; }
    for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [-1, 0, 1, 2].map(k => at(i + k)); out.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); } }
  out.push(ps[ps.length - 1]); return out; };
const foot = R => [[0, 0, 2], [R - .4, 0, 2], [R, .6], [R + .1, 2], [R - .3, 3.3], [R - 1.5, 4.1], [R - 2.1, 4.5], [R - 1.6, 5.3], [R - 2.2, 6.6], [R - 3.9, 7.9]];
module.exports = { S, foot,
  p: { prof: S([...foot(12.2), [6.2, 10.4], [5.1, 13.2], [4.8, 15.2], [5.6, 16.1], [8, 16.7], [8.1, 17.9], [5.8, 18.6], [5, 19.2]]).concat([[0, 19.2]]), ball: [[0, 24.2, 7.4]] },
  r: { prof: S([...foot(13.4), [9, 9.6], [8.3, 12.5], [8.1, 16.6], [8.4, 19], [9.9, 20.1], [11.5, 21], [11.7, 22]]).concat([[11.7, 31.4], [0, 31.4]]), slots: { y: 26.8, w: 1.6, x: 4.6 } },
  b: { prof: S([...foot(13.2), [6.7, 9.9], [5.2, 12.2], [4.9, 13.9], [5.8, 14.9], [8.9, 15.6], [9, 16.8], [6.4, 17.6], [6.2, 18.4], [8.3, 20.6], [9.3, 23.8], [8.8, 27.2], [6.4, 31.2], [3.1, 34.4], [1.6, 35.6]]).concat([[0, 35.6]]), ball: [[0, 37, 2.7]], slit: { x: 3.9, y: 29.2, a: 38, w: 1.05, depth: 6.4 } },
  q: { prof: S([...foot(13.6), [7.2, 9.7], [6, 11.8], [5.8, 13.2], [6.7, 14.1], [9.7, 14.8], [9.8, 16], [7.4, 16.8], [7.4, 18], [8.9, 21.2], [11.4, 27], [13.2, 33.4], [13.7, 38]]).concat([[12.6, 38], [10.8, 30.6], [7.5, 30.2], [3, 30.6], [0, 30.8]]), crown: { y: 34.8, dip: 6, R: 13.2, b: 2.1, back: 5, up: 4.6 } },
  k: { prof: S([...foot(13.6), [7.4, 9.7], [6.2, 11.8], [6, 13.2], [6.9, 14.1], [9.9, 14.8], [10, 16], [7.6, 16.8], [7.8, 18.2], [9.4, 22], [11.6, 26.4], [12.8, 28.8], [12.6, 30], [10.6, 31.2], [6.8, 32], [3.6, 32.5], [3.2, 32.9]]).concat([[0, 32.8]]), cross: { y: 32.2 } },
  n: { prof: S([...foot(13.4), [9.8, 8.5], [9.4, 9.2]]).concat([[0, 9.2]]),
    // seen from the side, looking left; x from the middle
    head: S([[-8.6, 8.2], [-7.8, 11], [-5.2, 13.8], [-2.4, 16.4], [-1.6, 18.6], [-3.2, 19.8], [-5.6, 19.4], [-7.8, 18.2], [-9.8, 16.7], [-11.9, 16.5], [-13.5, 18.1], [-13.8, 20.4], [-12.3, 23], [-10, 26.4], [-8.1, 29.8], [-6, 32.4], [-3.8, 34.2], [-3.1, 36], [-1.8, 38.6], [-.2, 37.2], [1, 34.8], [4.7, 33.4], [8.2, 30.2], [10.6, 25.4], [11.4, 19.8], [10.8, 13.6], [9.6, 8.2]], 8) } };
