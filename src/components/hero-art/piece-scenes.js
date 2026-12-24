/* ABOUT THIS FILE
   Big game pictures with pieces: chess, crowns, the trail, the ink bottle and the die (heroArt() in hero-art.js shows them), drawn with heroKit (solids.js).
*/
// a smooth line through a few points
const hSmooth = (ps, n = 4, loop) => {
  const at = i => loop ? ps[(i + ps.length) % ps.length] : ps[Math.max(0, Math.min(ps.length - 1, i))], out = [];
  for (let i = 0; i < ps.length - (loop ? 0 : 1); i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [-1, 0, 1, 2].map(k => at(i + k)); out.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); }
  if (!loop) out.push(ps[ps.length - 1]); return out;
};
const hFloor = (k, s) => { // a small chessboard, four squares and whole; the piece stands on the front one, in the accent
  k.shade(hBox(s * 2, s * 2, 4), { x: -s / 2, y: s / 2, z: -24 }, { lay: 0, soft: 8, dark: .4 });
  for (let r = 1; r >= 0; r--) for (let c = -1; c <= 0; c++) k.block(hBox(s, s, 1), 20, !r && !c ? "a" : (r + c) & 1 ? "w" : "g", { x: c * s, y: r * s, z: -20 }, { lay: 1, bevel: 1.2 });
};
HERO_SCENES.mate = alone => {
  const k = heroKit({ yaw: 40, pitch: 19, cx: 134, cy: 162, zoom: .92 }), s = 84;
  if (alone) { k.shade(hBox(s, s, 4), { x: 4, y: -5, z: -24 }, { lay: 0, soft: 7, dark: .5 }); k.block(hBox(s, s, 2), 20, "a", { z: -20 }, { lay: 1, bevel: 1.6 }); } else hFloor(k, s);
  k.shade(hDisc(38), { x: 6, y: -4, z: .1 }, { soft: 5, dark: .6 });
  k.turned(hSmooth([[31, 0], [33, 3], [33, 9], [30, 12], [27, 14], [28.5, 18], [27, 23], [21, 28], [15.5, 36], [12.5, 48], [11, 62], [11, 74], [12.5, 84], [15, 88], [20, 90], [20.5, 93.5], [18, 96.5], [14, 98], [17, 100.5], [17, 104], [13, 106], [14, 112], [18.5, 126], [22, 137], [22, 140], [19, 143], [11, 147], [5, 150], [6.5, 153], [5, 156], [0, 157]], 5), "g");
  k.block([[-3, 0], [3, 0], [3, 8], [10, 8], [10, 14], [3, 14], [3, 22], [-3, 22], [-3, 14], [-10, 14], [-10, 8], [-3, 8]], 6, "g", { z: 155, y: 3, rx: 90, rz: 0 }, { bevel: 1.2, bias: 300, top: .15 });
  return k;
};
// the king on one square, for a small tile (pages/today/tile-art.js)
HERO_SCENES.king = () => HERO_SCENES.mate(true);
HERO_SCENES.coach = () => {
  const k = heroKit({ yaw: 36, pitch: 19, cx: 126, cy: 164, zoom: .94 });
  hFloor(k, 88);
  k.shade(hDisc(42), { x: 6, y: -4, z: .1 }, { soft: 5, dark: .6 });
  k.turned(hSmooth([[35, 0], [37, 3], [37, 10], [33, 13], [30, 15], [31, 19], [29, 24], [25, 27], [0, 28]], 3), "g");
  const head = hSmooth([[-24, 26], [24, 26], [27, 48], [30, 74], [27, 100], [15, 122], [4, 132], [1, 146], [-6, 134], [-14, 128], [-24, 116], [-34, 100], [-44, 88], [-47, 79], [-41, 72], [-31, 75], [-22, 81], [-12, 80], [-7, 76], [-14, 62], [-23, 44]], 7, true);
  k.block(head, 26, "g", { y: 13, rx: 90 }, { bevel: 5, bias: 200 });
  k.mark(`<circle cx="-15" cy="-109" r="3.6"/>`, { y: -13.2, rx: 90 }, "l", { bias: 260 });
  return k;
};
// one crown of radius R
const hCrown = (k, x, y, z, R, m, u) => {
  k.shade(hDisc(R * 1.1), { x: x + 3, y: y - 4, z: z + .1 }, { soft: 4, dark: .6 });
  const n = 60, H = i => { const t = (i % 12) / 6; return (24 + 34 * Math.pow(Math.abs(t - 1), 1.25)) * u; }, P = (i, h, r) => { const a = (i + 2) * 2 * Math.PI / n, q = r * (1 + .28 * h / (58 * u)); return [q * Math.cos(a), q * Math.sin(a), h]; }, quads = [];
  for (let i = 0; i < n; i++) { const a = H(i), b = H(i + 1), r = R - 3 * u; quads.push([P(i, 0, R), P(i + 1, 0, R), P(i + 1, b, R), P(i, a, R)], [P(i, 0, r), P(i + 1, 0, r), P(i + 1, b, r), P(i, a, r)], [P(i, a, R), P(i + 1, b, R), P(i + 1, b, r), P(i, a, r)]); }
  k.sheet(quads, m, { x, y, z }, { bias: 20 });
  k.turned([[R, 0], [R + 3 * u, 1], [R + 3.5 * u, 5 * u], [R + 3 * u, 10 * u], [R + .5, 11 * u]], m, { x, y, z }, { bias: 10 });
  for (let i = 0; i < 5; i++) { const p = P(i * 12, 60 * u, R); k.ball(6.2 * u, m, { x: x + p[0], y: y + p[1], z: z + p[2] + 3 * u }, { bias: p[1] < 0 ? 60 : -20 }); }
};
// a crown on its own region
HERO_SCENES.crowns = () => {
  const k = heroKit({ yaw: -30, pitch: 34, cx: 134, cy: 122 }), s = 66, T = ["gww", "gaw", "gaw"];
  k.shade(hBox(s * 3.1, s * 3.1, 8), { z: -18, y: -4 }, { lay: 0, soft: 9, dark: .45 });
  T.forEach((row, r) => [...row].forEach((m, c) => k.block(hBox(s - 1.5, s - 1.5, 4, 3), 18, m, { x: (c - 1) * s, y: (1 - r) * s, z: -18 }, { lay: 1, bevel: 1.8 })));
  hCrown(k, 0, 0, 0, 38, "w", 1.15);
  return k;
};
// numbers joined by one line
HERO_SCENES.trail = () => {
  const s = 58, k = heroKit({ yaw: 30, pitch: 46, cx: 150, cy: 101 });
  k.shade(hBox(s * 4 + 12, s * 3 + 12, 14), { z: -14, y: -4 }, { lay: 0, soft: 8, dark: .45 });
  k.block(hBox(s * 4 + 2, s * 3 + 2, 10), 14, "w", { z: -14 }, { lay: 1, bevel: 2.5 });
  for (let i = -1; i < 2; i++) k.mark(`<path d="M${i * s} ${-s * 1.5}V${s * 1.5}" stroke="#C9C9D2" stroke-width="1.4"/>`, { z: .1 }, "k", { lay: 1, bias: 900 });
  for (let i = -.5; i < 1; i++) k.mark(`<path d="M${-2 * s} ${i * s}H${2 * s}" stroke="#C9C9D2" stroke-width="1.4"/>`, { z: .1 }, "k", { lay: 1, bias: 900 });
  const P = [[-1.5, -1], [-1.5, 0], [-.5, 0], [-.5, 1], [.5, 1], [.5, 0], [.5, -1], [1.5, -1], [1.5, 0]].map(p => p.map(v => v * s));
  // the line as one flat ribbon
  const w = 11, L = [], Rr = []; P.forEach((p, i) => { const a = P[i - 1] || p, b = P[i + 1] || p, u = hv.norm([p[0] - a[0], p[1] - a[1], 0]), v = hv.norm([b[0] - p[0], b[1] - p[1], 0]), d = !P[i - 1] ? v : !P[i + 1] ? u : [u[0] + v[0], u[1] + v[1], 0], end = !P[i + 1] ? w : 0; { const f = 1 / (1 + (P[i - 1] && P[i + 1] ? hv.dot(u, v) : 0)); d[0] *= f; d[1] *= f; } L.push([p[0] - d[1] * w + u[0] * end, p[1] + d[0] * w + u[1] * end]); Rr.push([p[0] + d[1] * w + u[0] * end, p[1] - d[0] * w + u[1] * end]); });
  const rib = [...Rr, ...L.reverse()];
  k.shade(rib, { x: 1, y: -3, z: .1 }, { soft: 2.5, dark: .4 });
  k.block(rib, 9, "a", {}, { bevel: 2, lay: 2.5 });
  [[0, 1], [3, 2], [6, 3], [8, 4]].forEach(([i, t]) => { const [x, y] = P[i], h = 22;
    k.turned(hSmooth([[20, 0], [23, 3], [24, 9], [24, 15], [22, 20], [18, 22], [0, 22]], 3), "g", { x, y }); k.mark(hWord(t, 26), { x, y, z: h + .3 }, "l", { bias: 60 }); });
  return k;
};
// an ink bottle whose label says one color and is printed in another
HERO_SCENES.stroop = () => {
  const k = heroKit({ yaw: 0, pitch: 24, cx: 142, cy: 160 }), R = 74;
  k.shade(hDisc(92), { x: 4, y: -6, z: -1 }, { lay: 0, soft: 9, dark: .55 });
  k.turned(hSmooth([[66, 0], [72, 3], [R, 9], [R, 20], [R, 74], [72, 84], [62, 94], [44, 101], [33, 104], [30, 108], [30, 118]], 8), "g");
  k.turned(hSmooth([[35, 116], [37, 118], [37, 122], [37, 142], [36, 146], [32, 148], [0, 149]], 3), "w", {}, { bias: 200 });
  const at = (a, z, r = R + .8) => { const t = a * Math.PI / 180; return [r * Math.sin(t), -r * Math.cos(t), z]; }, q = [];
  for (let a = -58; a < 58; a += 4) q.push([at(a, 22), at(a + 4, 22), at(a + 4, 72), at(a, 72)]);
  k.sheet(q, "w", {}, { bias: 150, side: .16 });
  [..."YELLOW"].forEach((c, i) => { const a = [-41, -24.5, -9.5, 4, 20.5, 41][i], [x, y, z] = at(a, 47, R + 1); k.mark(hWord(c, 27, 100), { x, y, z, rx: 90, rz: a }, "a", { bias: 300 }); });
  return k;
};
// the die of the Random key on Today (pages/today/today-parts.js): one, two and three spots in sight
HERO_SCENES.die = () => {
  const k = heroKit({ yaw: 36, pitch: 30, cx: 120, cy: 158, zoom: 1.02 }), s = 112, e = s / 2 + .3, u = 30, spot = (x, y, r = 12) => `<circle cx="${x * u}" cy="${y * u}" r="${r}"/>`;
  k.shade(hBox(s, s, 20), { x: 4, y: -8 }, { lay: 0, soft: 8, dark: .5 });
  k.block(hBox(s, s, 17), s, "w", {}, { bevel: 11 });
  k.mark(spot(0, 0, 20), { y: -e, z: s / 2, rx: 90 }, "a", { bias: 400 });
  k.mark([-1, 1].flatMap(x => [-1, 0, 1].map(y => spot(x, y))).join(""), { x: e, z: s / 2, rx: 90, rz: 90 }, "k", { bias: 400 });
  k.mark([-1, 0, 1].map(i => spot(i, i)).join(""), { z: s + .3 }, "k", { bias: 400 });
  return k;
};
