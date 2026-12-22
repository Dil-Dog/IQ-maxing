/* ABOUT THIS FILE
   How-to examples for the shape games: Rotation, Cube Fold, Matrix, Pairs, Symbol Code. Part of manual.js.
*/
const hxPoly = (cs, cx, cy, s, cls) => { const X = cs.map(c => c[0]), Y = cs.map(c => c[1]), mx = (Math.min(...X) + Math.max(...X) + 1) / 2, my = (Math.min(...Y) + Math.max(...Y) + 1) / 2; return cs.map(([x, y]) => hxR(cx + (x - mx) * s + .6, cy + (y - my) * s + .6, s - 1.2, s - 1.2, cls, 2.5)).join(""); };
Object.assign(HOW_ART, {
  rotate: () => {
    const a = [[1, 0], [1, 1], [0, 1], [0, 2], [0, 3]], r = polyRot(a), m = polyMir(a);
    return hxPoly(a, 160, 72, 28, "hi") + `<path d="M206 40a44 44 0 0 1 18 44" class="hal" stroke-width="5"/><path d="M212 82h23l-14 17z" class="ha"/>`
      + [polyMir(r), r, m].map((c, i) => hxOpt(20 + i * 96, 160, 88, 96, hxPoly(c, 64 + i * 96, 208, 18, "hi"), i === 1)).join("");
  },
  fold: () => {
    const cells = NETS[4], by = id => CG.find(x => x.id === id), gl = ["ring", "plus", "dot", "sq", "x", "conc"].map(by), F = foldNet(cells).F, model = F.map((f, i) => ({ ...f, g: gl[i] })), bad = model.map((f, i) => i === 4 ? { ...f, g: gl[2] } : f);
    return hxPic(netSVG(cells, model), 72, 12, 176, 133) + hxOpt(44, 156, 108, 112, hxPic(cubeSVG(bad, p => p), 48, 160, 100, 104)) + hxOpt(168, 156, 108, 112, hxPic(cubeSVG(model, p => p), 172, 160, 100, 104), true);
  },
  matrix: () => {
    const sh = (k, x, y, r = 15) => shape(k, x, y, r, "#F4F4F6", true), K = ["circle", "square", "triangle"], rows = [[0, 1, 2], [1, 2, 0], [2, 0]].flat();
    return hxGrid(3, 20, 47, 58, 6, (i, x, y) => i < 8 ? hxR(x, y, 58, 58, "hc") + sh(K[rows[i]], x + 29, y + 29) : hxR(x, y, 58, 58, "hc hdash") + hxT(x + 29, y + 29, "?", 24, "hat"))
      + [2, 1, 0].map((k, i) => hxOpt(236, 47 + i * 64, 64, 58, sh(K[k], 268, 76 + i * 64), k === 1)).join("");
  },
  pairs: () => Array.from({ length: 12 }, (_, i) => { const x = 28 + (i % 4) * 68, y = 17 + Math.floor(i / 4) * 84, up = i === 1 || i === 10; return hxR(x, y, 60, 76, up ? "hi" : "hc", 8) + (up ? shape("triangle", x + 30, y + 40, 17, "var(--red)", true) + hxTick(x + 56, y + 4) : `<path d="M${x + 20} ${y + 24}l20 28M${x + 40} ${y + 24}l-20 28" class="hln"/>`); }).join(""),
  coding: () => [0, 1, 2, 3, 4].map(i => hxR(14 + i * 60, 24, 52, 84) + `<g class="hsym">${hxPic(codeSVG(i), 24 + i * 60, 31, 32, 32)}</g>` + hxT(40 + i * 60, 86, i + 1, 22, i === 2 ? "hat" : "hi")).join("")
    + hxR(60, 156, 84, 84, "hc2", 10) + `<g class="hsym">${hxPic(codeSVG(2), 77, 173, 50, 50)}</g>` + hxArrow(154, 198, 182, 198, 4) + hxKey(192, 156, 84, 84, "3", 42, true),
});
