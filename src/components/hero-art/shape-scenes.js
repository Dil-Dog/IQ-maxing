/* ABOUT THIS FILE
   Big game pictures about shapes and places (heroArt() in hero-art.js shows them): one function per game, drawn with heroKit (solids.js).
*/
// the net from the game, half way to a cube
HERO_SCENES.fold = () => {
  const s = 80, k = heroKit({ yaw: -26, pitch: 44, cx: 153, cy: 136 }), pan = hBox(s - 2, s - 2, 3).map(([x, y]) => [x, y + s / 2]);
  k.shade(hBox(s * 1.7, s * 1.7, 20), { z: -8 }, { lay: 0, soft: 10, dark: .42 });
  const ring = `<circle r="15" fill="none" stroke="currentColor" stroke-width="7"/>`, plus = `<path d="M-5-17H5V-5H17V5H5V17H-5V5H-17V-5H-5Z"/>`, four = `<path d="M-21-14a7 7 0 1 0 14 0a7 7 0 1 0-14 0M7-14a7 7 0 1 0 14 0a7 7 0 1 0-14 0M-21 14a7 7 0 1 0 14 0a7 7 0 1 0-14 0M7 14a7 7 0 1 0 14 0a7 7 0 1 0-14 0"/>`, dot = `<circle r="16"/>`, target = `<circle r="16" fill="none" stroke="currentColor" stroke-width="6"/><circle r="5.5"/>`, sq = `<rect x="-14" y="-14" width="28" height="28"/>`;
  const flap = (rz, a, sign, bias, next) => {
    const turn = heroTurn({ rx: a, rz }), foot = heroTurn({ rz })([0, s / 2, 0]), put = ([x, y, z], q = [0, 0, 0]) => ({ x: x + q[0], y: y + q[1], z: z + q[2] });
    k.block(pan, 5, "w", { ...put(foot), rx: a, rz }, { bevel: 1.2, bias });
    k.mark(sign, { ...put(foot, turn([0, s / 2, 5.2])), rx: a, rz }, "k", { bias: bias + 40 });
    if (next) { const tip = turn([0, s, 0]).map((c, i) => c + foot[i]), t2 = heroTurn({ rx: a + next[0], rz }); k.block(pan, 5, "w", { x: tip[0], y: tip[1], z: tip[2], rx: a + next[0], rz }, { bevel: 1.2, bias: bias + 1 }); k.mark(next[1], { ...put(tip, t2([0, s / 2, 5.2])), rx: a + next[0], rz }, "k", { bias: bias + 45 }); }
  };
  k.block(hBox(s - 2, s - 2, 3), 5, "a", {}, { bevel: 1.2, bias: -60 });
  k.mark(sq, { z: 5.2 }, "l", { bias: -40 });
  flap(0, 50, ring, -30, [44, four]); flap(-90, 32, plus, -20); flap(90, 32, dot, 10); flap(180, 16, target, 30);
  return k;
};
// one shape of cubes, turned in the air
HERO_SCENES.rotate = () => {
  const s = 56, k = heroKit({ yaw: -40, pitch: 34, cx: 96, cy: 136 });
  k.shade(hBox(s * 3.2, s * 2, 20), { x: s * .9, y: 0, z: -34 }, { lay: 0, soft: 12, dark: .4 });
  [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 0, 1], [0, -1, 0]].forEach(([x, y, z], i) => k.block(hBox(s - .6, s - .6, 4, 3), s - .6, i === 4 ? "a" : "g", { x: x * s, y: y * s, z: z * s }, { bevel: 2.4, top: i === 4 ? 0 : .08 }));
  return k;
};
// solids in rows; the last place is open
HERO_SCENES.matrix = () => {
  const s = 60, k = heroKit({ yaw: -30, pitch: 42, cx: 138, cy: 112 });
  k.shade(hBox(212, 212, 20), { z: -16, y: -4 }, { lay: 0, soft: 8, dark: .45 });
  k.block(hBox(196, 196, 16), 16, "g", { z: -16 }, { lay: 1, bevel: 3 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = (c - 1) * s, y = (1 - r) * s, f = (r + c) % 3;
    if (r === 2 && c === 2) { k.shade(hBox(56, 56, 9), { x, y: y - 2, z: .1 }, { soft: 3, dark: .6 }); k.block(hBox(52, 52, 9, 5), 12, "a", { x, y, z: 6 }, { bevel: 2.2 }); k.mark(hWord("?", 38), { x, y, z: 18.2 }, "l", { bias: 60 }); continue; }
    k.shade(f === 1 ? hBox(42, 42, 4) : hDisc(23), { x: x + 2, y: y - 4, z: .1 }, { soft: 3, dark: .7 });
    if (f === 0) k.ball(21, "w", { x, y, z: 21 });
    if (f === 1) k.block(hBox(36, 36, 3, 3), 36, "w", { x, y }, { bevel: 2 });
    if (f === 2) k.turned([[21, 0], [22, 1.5], [21, 4], [2.4, 42], [1, 43.5], [0, 44]], "w", { x, y });
  }
  return k;
};
// a row of moments, one behind the other: the same place lights up again
HERO_SCENES.nback = () => {
  const k = heroKit({ yaw: 36, pitch: 24, cx: 104, cy: 166, zoom: 1.04 }), s = 40;
  [2, 1, 0].forEach(n => {
    const y = n * 50, lit = n === 1 ? 6 : 2;
    k.shade(hBox(136, 20, 8), { y: y - 2, z: -1 }, { lay: 0, soft: 6, dark: .5 });
    k.block(hBox(136, 136, 14, 5).map(([a, b]) => [a, b + 68]), 9, "g", { y, rx: 90 }, { bevel: 2, bias: -n * 100 });
    for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * (s + 3), z = 68 + (1 - Math.floor(i / 3)) * (s + 3), on = i === lit; k.block(hBox(s, s, 7, 3), on ? 7 : 3, on ? n === 1 ? "w" : "a" : "g", { x, y: y - 9, z, rx: 90 }, { bevel: 1.4, bias: -n * 100 + 60 + i * .01, top: on ? 0 : .1 }); }
  });
  return k;
};
// lamps: the last one lit, the ones before it fading
HERO_SCENES.sequence = () => {
  const k = heroKit({ yaw: 32, pitch: 44, cx: 134, cy: 104 }), s = 62;
  k.shade(hBox(210, 210, 26), { z: -20, y: -4 }, { lay: 0, soft: 8, dark: .45 });
  k.block(hBox(198, 198, 22, 6), 20, "g", { z: -20 }, { lay: 1, bevel: 3 });
  for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * s, y = (1 - Math.floor(i / 3)) * s, e = [7, 4, 5].indexOf(i), on = e === 2;
    k.shade(hBox(58, 58, 12), { x: x + 1, y: y - 3, z: .1 }, { soft: 3, dark: .6 });
    const h = on ? 7 : 15; k.block(hBox(55, 55, 11, 5), h, on ? "a" : "w", { x, y }, { bevel: 2.6 });
    if (e >= 0 && !on) k.mark(`<rect x="-25" y="-25" width="50" height="50" rx="9" fill-opacity="${[.28, .6][e]}"/>`, { x, y, z: h + .1 }, "a", { bias: 40 }); }
  return k;
};
// two lockers of the cabinet: one still shut, one open with a star in it
HERO_SCENES.pairs = () => {
  const k = heroKit({ yaw: -24, pitch: 16, cx: 134, cy: 180, zoom: .9 }), w = 82, h = 142, d = 62, up = (o, x, y, z) => [o, { x, y, z, rx: 90 }];
  const slab = (W, H, t, mat, x, y, z, o) => k.block(hBox(W, H, 2), t, mat, up(0, x, y, z)[1], { bevel: 1.2, ...o }), X = [-w / 2 - 3, w / 2 + 3], mid = h / 2 + 8;
  k.shade(hBox(190, 84, 10), { y: 24, z: -2 }, { lay: 0, soft: 8, dark: .5 });
  k.block(hBox(w * 2 + 14, d + 4, 2), 7, "g", { y: d / 2 }, { lay: 1, bevel: 1.5 });
  // the open box: back wall, floor, right wall
  slab(w, h, 2, "w", X[1], d, mid, { lay: 1, top: .3 });
  k.block(hBox(w, d, 0), 2, "w", { x: X[1], y: d / 2, z: 7 }, { lay: 1, bevel: .5, bias: 20 });
  k.block(hBox(d, h, 0), 3, "w", { x: X[1] + w / 2, y: d / 2, z: mid, rx: 90, rz: -90 }, { lay: 1, bevel: .5, bias: 10, side: -.1 });
  // the star stands in it
  const star = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 34; return [r * Math.cos(a), r * Math.sin(a)]; });
  k.shade(hDisc(22), { x: X[1] + 2, y: 26, z: 9.2 }, { lay: 1, soft: 3, dark: .5 });
  k.block(star, 15, "a", { x: X[1], y: 32, z: 42, rx: 90, rz: 10 }, { bevel: 3, lay: 2, top: .34 });
  // the shut box, with its door, slots and knob
  k.block(hBox(w + 6, d, 2), h + 4, "g", { x: X[0], y: d / 2, z: 6 }, { lay: 2, bevel: 1.5, bias: 60 });
  slab(w - 6, h - 6, 4, "g", X[0], 0, mid, { lay: 3, top: .2 });
  k.mark([0, 1, 2].map(i => `<rect x="-20" y="${-52 + i * 10}" width="40" height="4" rx="2" fill="#000" fill-opacity=".7"/>`).join(""), { x: X[0], y: -4.2, z: mid, rx: 90 }, "l", { lay: 4 });
  k.ball(7.5, "w", { x: X[0] + 26, y: -9, z: mid }, { lay: 5 });
  // roof, right post, and the open door in the accent color
  k.block(hBox(w * 2 + 16, d + 6, 2), 6, "g", { y: d / 2, z: h + 8 }, { lay: 4, bevel: 1.5, top: .1 });
  k.block(hBox(5, 5, 1), h, "g", { x: X[1] + w / 2 + 1, y: 2, z: 7 }, { lay: 4, bevel: 1, top: .1 });
  k.block(hBox(w - 6, h - 6, 2), 4, "a", { x: X[1] + w / 2 + 14, y: -34, z: mid, rx: 90, rz: -68 }, { lay: 5, bevel: 1.2 });
  return k;
};
