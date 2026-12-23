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
// two cards: one still face down
HERO_SCENES.pairs = () => {
  const k = heroKit({ yaw: 0, pitch: 62, cx: 146, cy: 110, zoom: 1.1 }), star = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 11 : 25; return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; }).join("L");
  [[76, 22, 2, "g", 14, 0, 0], [-60, -6, 6, "w", -16, 0, 0], [16, -14, 30, "w", 5, 9, 7]].forEach(([x, y, z, m, rz, rx, ry], i) => {
    k.shade(hBox(100, 138, 14), { x: x + 2, y: y - 5 - z * .4, z: i ? 6 : -2, rz }, { lay: i ? 3 : 0, soft: 4 + z / 6, dark: .42 });
    k.block(hBox(96, 134, 13, 6), 5, m, { x, y, z, rz, rx, ry }, { bevel: 1.5, bias: i * 60 });
    const q = heroTurn({ rx, ry, rz })([0, 0, 5.2]), at = { x: x + q[0], y: y + q[1], z: z + q[2], rx, ry, rz };
    if (m === "g") k.mark(`<rect x="-39" y="-58" width="78" height="116" rx="7" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/><circle r="9" fill="var(--hero-acc)"/>`, at, "l", { bias: i * 60 + 40 });
    else k.mark(`<path d="M${star}Z" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>`, at, i === 2 ? "a" : "a", { bias: i * 60 + 40 });
  });
  return k;
};
