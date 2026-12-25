/* ABOUT THIS FILE
   Big game pictures about numbers and letters (heroArt() in hero-art.js shows them): one function per game, drawn with heroKit (solids.js).
*/
const HERO_SCENES = {};
// the padlock: the series on its body, the answer still to come on the roller, steel shackle shut
HERO_SCENES.series = () => {
  const k = heroKit({ yaw: -24, pitch: 52, cx: 132, cy: 130, zoom: .96 }), W = 148, D = 118, H = 34;
  // a round bar along a line of points, each with the direction that points sideways from it
  const bar = (r, pts, n = 18) => pts.slice(1).flatMap((q, i) => Array.from({ length: n }, (_, j) => { const at = ([x, y, u, v], t) => [x + u * r * Math.cos(t), y + v * r * Math.cos(t), r * Math.sin(t)], [a, b] = [j, j + 1].map(v => v * 2 * Math.PI / n); return [at(pts[i], b), at(pts[i], a), at(q, a), at(q, b)]; }));
  const R = 47, bend = Array.from({ length: 25 }, (_, i) => { const t = Math.PI * (1 - i / 24), c = Math.cos(t), v = Math.sin(t); return [c * R, 98 + v * R * .86, c, v]; });
  k.shade(hBox(W + 10, D + 10, 24), { x: 4, y: -8 }, { lay: 0, soft: 8, dark: .5 });
  k.shade(hBox(R * 2 + 30, 74, 34), { x: 5, y: 102 }, { lay: 0, soft: 7, dark: .14 });
  k.sheet(bar(11.5, [[-R, 52, -1, 0], ...bend, [R, 52, 1, 0]]), "w", { z: H / 2 + 2 }, { solid: true, lay: 1, side: -.2 });
  k.block(hBox(W, D, 20), H, "g", {}, { bevel: 3.5, top: .04 });
  ["2", "4", "8"].forEach((t, i) => k.mark(hWord(t, 42, 120), { x: (i - 1) * 44, y: 27, z: H + .2 }, "l", { bias: 60 }));
  // the roller: the upper part of a drum in its slot
  k.block(hBox(W - 16, 52, 8), .6, "g", { y: -26, z: H }, { bevel: .2, top: -.3, bias: 70 });
  const r = 27, n = 22, a0 = .32, arc = (x0, x1) => Array.from({ length: n }, (_, i) => { const [a, b] = [i, i + 1].map(v => a0 + v * (Math.PI - 2 * a0) / n), q = (x, t) => [x, -r * Math.cos(t), r * Math.sin(t) - r * Math.sin(a0)]; return [q(x0, a), q(x1, a), q(x1, b), q(x0, b)]; });
  [[-W / 2 + 12, -W / 2 + 22, "w"], [W / 2 - 22, W / 2 - 12, "w"], [-W / 2 + 25, W / 2 - 25, "a"]].forEach(([x0, x1, m], i) => k.sheet(arc(x0, x1), m, { y: -26, z: H + .6 }, { solid: true, bias: 90 + i }));
  k.mark(hWord("?", 44), { y: -29, z: H + 17, rx: 6 }, "l", { bias: 140 });
  return k;
};
// four keys of a calculator
HERO_SCENES.math = () => {
  const k = heroKit({ yaw: -30, pitch: 46, cx: 146, cy: 100, zoom: 1.06 });
  k.shade(hBox(196, 196, 24), { x: 2, y: -6, z: -22 }, { lay: 0, soft: 8, dark: .45 });
  k.block(hBox(182, 182, 20), 20, "g", { z: -20 }, { lay: 1, bevel: 3 });
  const bar = (w, h, y = 0, r = 0) => `<rect x="${-w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1.5"${r ? ` transform="rotate(${r})"` : ""}/>`;
  [[-1, 1, bar(36, 10) + bar(10, 36)], [1, 1, bar(36, 10)], [-1, -1, bar(40, 10, 0, 45) + bar(40, 10, 0, -45)], [1, -1, bar(36, 10, -9) + bar(36, 10, 9)]].forEach(([a, b, sign], i) => {
    const x = a * 41, y = b * 41, eq = i === 3, h = eq ? 26 : 18;
    k.shade(hBox(80, 80, 14), { x: x + 1, y: y - 3, z: .1 }, { soft: 3, dark: .6 });
    k.block(hBox(74, 74, 13, 6), h, eq ? "a" : "w", { x, y }, { bevel: 3 });
    k.mark(sign, { x, y, z: h + .2 }, eq ? "l" : "k", { bias: 60 });
  });
  return k;
};
// a counter of number drums; the last one is still to come
HERO_SCENES.span = () => {
  const k = heroKit({ yaw: 24, pitch: 14, cx: 122, cy: 121, zoom: .92 }), R = 78, W = 56, n = 120;
  const arc = (r, x0, x1) => Array.from({ length: n }, (_, i) => { const [a, b] = [i, i + 1].map(v => v * 2 * Math.PI / n), q = (x, t) => [x, -r * Math.cos(t), r * Math.sin(t)]; return [q(x0, a), q(x1, a), q(x1, b), q(x0, b)]; });
  k.shade(hBox(300, 90, 30), { x: 20, z: -R - 8 }, { lay: 0, soft: 10, dark: .4 });
  ["7", "3", "9", "4"].forEach((d, i) => {
    const x = (i - 1.2) * (W + 8), m = i === 2 ? "a" : "w", o = { solid: true, bias: i * 200 };
    k.sheet(arc(R - 7, x - W / 2 - 8, x - W / 2), "g", {}, o);
    k.block(hDisc(R, n), 5, m, { x: x + W / 2 - 5, ry: 90 }, { bevel: 2, bias: i * 200 + 1 });
    k.sheet(arc(R, x - W / 2, x + W / 2 - 2), m, {}, { ...o, bias: i * 200 + 2 });
    [-1, 0, 1].forEach(j => { const t = 8 + j * 46, a = t * Math.PI / 180; k.mark(`<g opacity="${j ? .4 : 1}">${hWord((+d + 10 - j) % 10, 54, 110)}</g>`, { x: x - 1, y: -R * Math.cos(a), z: R * Math.sin(a), rx: 90 - t }, m === "a" ? "l" : "k", { bias: i * 200 + 100 }); });
  });
  return k;
};
// a field of numbers: the found ones are pressed in, the next one is up
HERO_SCENES.schulte = () => {
  const k = heroKit({ yaw: 28, pitch: 50, cx: 150, cy: 88, zoom: 1.04 }), s = 44;
  const N = [[12, 6, 15, 9, 2], [1, 14, 5, 11, 7], [8, 3, 4, 16, 13], [10, 17, 21, 19, 18]];
  k.shade(hBox(236, 192, 16), { z: -14, y: -4 }, { lay: 0, soft: 8, dark: .45 });
  k.block(hBox(226, 182, 14), 14, "g", { z: -14 }, { lay: 1, bevel: 3, top: -.12 });
  N.forEach((row, r) => row.forEach((v, c) => {
    const x = (c - 2) * s, y = (1.5 - r) * s, on = v === 4, was = v < 4 , h = on ? 30 : was ? 2 : 13;
    k.shade(hBox(s, s, 8), { x: x + 1, y: y - 2, z: .1 }, { soft: 2, dark: .55 });
    k.block(hBox(s - 5, s - 5, 6, 3), h, on ? "a" : was ? "g" : "w", { x, y }, { bevel: 1.8 });
    k.mark(`<g opacity="${was ? .55 : 1}">${hWord(v, 20, 110)}</g>`, { x, y, z: h + .2 }, on || was ? "l" : "k", { bias: 30 });
  }));
  return k;
};
// one box of the puzzle in graphite, its missing number dropping in
HERO_SCENES.sudoku = () => {
  const k = heroKit({ yaw: -34, pitch: 42, cx: 142, cy: 108 }), s = 54;
  k.shade(hBox(196, 196, 14), { z: -16, y: -4 }, { lay: 0, soft: 8, dark: .45 });
  k.block(hBox(184, 184, 10), 16, "w", { z: -16 }, { lay: 1, bevel: 2.5 });
  [[5, 3, 1], [7, 0, 6], [2, 8, 4]].forEach((row, r) => row.forEach((v, c) => {
    const x = (c - 1) * (s + 5), y = (1 - r) * (s + 5);
    k.shade(hBox(s + 3, s + 3, 5), { x: x + 1, y: y - 2, z: .1 }, { soft: 2, dark: v ? .5 : .75 });
    if (v) { k.block(hBox(s, s, 5, 3), 16, "g", { x, y }, { bevel: 2 }); k.mark(hWord(v, 32), { x, y, z: 16.2 }, "l", { bias: 40 }); }
    else { k.block(hBox(s, s, 5, 3), 16, "a", { x, y, z: 30, rx: 6, ry: -5 }, { bevel: 2, bias: 90 }); k.mark(hWord("9", 32), { x: x - 1.4, y: y - 1.7, z: 46.2, rx: 6, ry: -5 }, "l", { bias: 150 }); }
  }));
  return k;
};
// loose letter tiles
HERO_SCENES.anagram = () => {
  const k = heroKit({ yaw: 0, pitch: 58, cx: 132, cy: 102, zoom: 1.1 });
  [["D", -62, -26, 8, "w", -14, 5, -4], ["E", 14, -34, 26, "a", 11, 8, 6], ["I", -14, 46, 4, "w", 17, -4, 3], ["A", 74, 36, 14, "w", -12, 4, -6]].forEach(([t, x, y, z, m, rz, rx, ry], i) => {
    k.shade(hBox(74, 80, 12), { x: x + z * .1, y: y - 4 - z * .3, z: -3, rz }, { lay: 0, soft: 4 + (z >> 3), dark: .5 - z * .005 });
    k.block(hBox(70, 76, 11, 6), 15, m, { x, y, z, rz, rx, ry }, { bevel: 3 });
    const q = heroTurn({ rx, ry, rz })([0, 0, 15.3]);
    k.mark(hWord(t, 50, 115), { x: x + q[0], y: y + q[1], z: z + q[2], rz, rx, ry }, m === "a" ? "l" : "k", { bias: 60 });
  });
  return k;
};
// A is to B as C is to ?
HERO_SCENES.verbal = () => {
  const k = heroKit({ yaw: -28, pitch: 48, cx: 132, cy: 104, zoom: .98 });
  [["PEN", "WRITE"], ["KNIFE", "?"]].forEach(([a, b], r) => {
    const y = 40 - r * 78;
    k.block(hBox(40, 12, 3), 8, "g", { y, z: 2 }, { bevel: 2, bias: -30 });
    [[a, -60], [b, 60]].forEach(([t, x]) => {
      const q = t === "?", h = q ? 26 : 15; k.shade(hBox(114, 66, 12), { x: x + 2, y: y - 4 }, { lay: 0, soft: 5, dark: .45 });
      k.block(hBox(108, 60, 10, 5), h, q ? "a" : r ? "w" : "g", { x, y }, { bevel: 2.5 });
      k.mark(hWord(t, q ? 40 : 25, 118), { x, y, z: h + .2 }, q || !r ? "l" : "k", { bias: 60 });
    });
  });
  return k;
};
// each sign has its number
HERO_SCENES.coding = () => {
  const k = heroKit({ yaw: 26, pitch: 44, cx: 138, cy: 110, zoom: 1.02 }), ln = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
  [[ln("M0-15 15 11H-15Z"), 3], [`<circle r="15" fill="none" stroke="currentColor" stroke-width="6"/><circle r="4"/>`, 8], [ln("M-13-14H13L-13 14H13Z"), 5], [ln("M-14 0H14M0-14V14"), 1]].forEach(([sign, d], i) => {
    const x = (i - 1.4) * 68, on = i === 1, z = on ? 22 : 0;
    k.shade(hBox(64, 140, 14), { x: x + 1, y: -5, z: -2 }, { lay: 0, soft: on ? 8 : 5, dark: .45 });
    k.block(hBox(60, 66, 11, 5), 15, "g", { x, y: 34, z }, { bevel: 2.5 });
    k.block(hBox(60, 66, 11, 5), 15, on ? "a" : "w", { x, y: -34, z }, { bevel: 2.5 });
    k.mark(sign, { x, y: 34, z: z + 15.2 }, "l", { bias: 60 });
    k.mark(hWord(d, 42), { x, y: -34, z: z + 15.2 }, on ? "l" : "k", { bias: 60 });
  });
  return k;
};
