/* ABOUT THIS FILE
   How-to pictures for the shape games: Rotation, Cube Fold, Matrix, Pairs, Symbol Code. Part of manual.js.
*/
// a shape of blocks, its middle at cx, cy
const hxPoly = (cs, cx, cy, s, k = "w") => { const X = cs.map(c => c[0]), Y = cs.map(c => c[1]), mx = (Math.min(...X) + Math.max(...X) + 1) / 2, my = (Math.min(...Y) + Math.max(...Y) + 1) / 2; return `<g class="hsh">${cs.map(([x, y]) => hxR((cx + (x - mx) * s + .7).toFixed(1), (cy + (y - my) * s + .7).toFixed(1), s - 1.4, s - 1.4, "hf-" + k, s * .12)).join("")}</g>`; };
Object.assign(HOW_ART, {
  // the metal turntable, a green arc for the quarter turn, and three keys
  rotate: () => {
    const a = [[1, 0], [1, 1], [0, 1], [0, 2], [0, 3]], r = polyRot(a), m = polyMir(a), at = (deg, R) => { const t = (deg - 90) * Math.PI / 180; return (160 + R * Math.cos(t)).toFixed(1) + " " + (93 + R * Math.sin(t)).toFixed(1); };
    return `<circle cx="160" cy="100" r="88" class="hs-w"/><circle cx="160" cy="93" r="88" class="hf-w"/><circle cx="160" cy="93" r="71" class="hdisc"/><g class="hring" transform="translate(160 93) scale(1.42)">${TURN_RING}</g>`
      + `<path d="M${at(4, 80)}A80 80 0 0 1 ${at(80, 80)}" class="harc"/><path d="M${at(94, 80)}L${at(79, 69)}L${at(79, 91)}Z" class="hgo2"/>` + `<g class="hturn">${hxPoly(a, 160, 93, 29, "d")}</g>`
      + [polyMir(r), r, m].map((c, i) => { const x = 12 + i * 102; return hxB(x, 202, 92, 92, "", 0, { k: i === 1 ? "o" : "w", r: 10 }) + hxPoly(c, x + 46, 248, 19, i === 1 ? "w" : "d") + (i === 1 ? hxTick(x + 90, 204) : ""); }).join("");
  },
  // the net, then one cube it can't make and the one it makes
  fold: () => {
    const cells = NETS[4], by = id => CG.find(x => x.id === id), gl = ["ring", "plus", "dot", "sq", "four", "conc"].map(by), F = foldNet(cells).F, model = F.map((f, i) => ({ ...f, g: gl[i] })), bad = model.map((f, i) => i === 4 ? { ...f, g: gl[2] } : f);
    const key = (x, m, ok) => hxB(x, 160, 144, 134, "", 0, { k: ok ? "o" : "w", r: 10 }) + hxR(x + 7, 167, 130, 120, "htray", 7) + hxPic(cubeSVG(m, p => p), x + 14, 171, 116, 112) + (ok ? hxTick(x + 142, 162) : hxCross(x + 142, 162));
    return `<g class="hnet">${hxPic(netSVG(cells, model), 70, 4, 180, 140)}</g>` + key(12, bad) + key(164, model, true);
  },
  matrix: () => {
    const K = ["circle", "square", "triangle"], rows = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], sh = (k, r, x, y, R = 17) => shape(K[k], x, y, R, COLORS[r], true), S = 60;
    return hxR(4, 196, 208, 72, "hf-o", 10) + rows.map((row, r) => row.map((k, c) => { const x = 10 + c * 67, y = 46 + r * 78; return hxB(x, y, S + 2, S, "", 0, { d: 0, r: 8 }) + sh(k, r, x + 31, y + 30); }).join("")).join("") + hxR(145, 203, S, S - 2, "hwon", 7)
      + [2, 1, 0].map((k, i) => { const y = 40 + i * 78; return hxB(236, y, 72, 66, "", 0, { k: k === 1 ? "o" : "w" }) + (k === 1 ? hxR(242, y + 6, 60, 54, "hf-w", 6) : "") + sh(k, 2, 272, y + 33) + (k === 1 ? hxTick(306, y + 2) : ""); }).join("");
  },
  // twelve doors, two of them open (the colors get names of their own: the objects of the hidden game below would take them away)
  pairs: () => Array.from({ length: 12 }, (_, i) => {
    const x = 12 + (i % 4) * 75, y = 8 + Math.floor(i / 4) * 100, up = i === 1 || i === 10;
    return hxB(x, y, 68, 90, "", 0, { k: up ? "w" : "d", d: 3, r: 5 }) + (up ? `<path class="prhd now" d="M${x} ${y}l-7 -4v98l7 -4Z"/>` + hxPic(cardFace("star", 0).replace(/\bha(?=\d)|(?<=url\(#)ha/g, "hm"), x + 5, y + 14, 58, 62) + hxTick(x + 64, y + 4) : hxR(x, y, 68, 90, "prhd", 5) + `<path d="M${x + 20} ${y + 16}h28m-28 8h28m-28 8h28" stroke="#000" stroke-opacity=".6" stroke-width="3" class="prhv"/><circle cx="${x + 54}" cy="${y + 45}" r="6.5" class="hw"/>`);
  }).join(""),
  // the key: a symbol and its digit on each card; the belt with the symbol you are on; the pad
  coding: () => [0, 1, 2, 3, 4].map(i => hxB(9 + i * 61, 6, 57, 84, "", 0, { k: i === 2 ? "o" : "w", d: 4 }) + `<g class="hsym${i === 2 ? " hy" : ""}">${hxPic(codeSVG(i), 20 + i * 61, 13, 35, 35)}</g>` + hxT(37.5 + i * 61, 71, i + 1, 25, i === 2 ? "hw" : "hd")).join("")
    + `<rect x="-6.5" y="142" width="333" height="56" class="hf-d"/>` + hxB(121, 122, 78, 78, "", 0, { d: 6, r: 11 }) + `<rect x="121" y="122" width="78" height="78" rx="11" class="hon"/><g class="hsym">${hxPic(codeSVG(2), 134, 135, 52, 52)}</g>`
    + [[0, 214, 44], [4, 264, 34]].map(([k, x, s]) => hxB(x, 168 - s / 2, s, s, "", 0, { d: 4, r: 8 }) + `<g class="hsym">${hxPic(codeSVG(k), x + s * .1, 168 - s * .4, s * .8, s * .8)}</g>`).join("")
    + hxB(66, 137, 44, 62, "", 0, { d: 4, r: 8 }) + hxR(66, 175, 44, 24, "hf-o", 6) + `<g class="hsym">${hxPic(codeSVG(1), 71, 139, 34, 34)}</g>` + hxT(88, 187, 2, 19, "hw") + [2, 3, 4].map((n, i) => (n === 3 ? hxOk : hxB)(12 + i * 102, 234, 92, 62, n, 34, { r: 10 })).join(""),
});
