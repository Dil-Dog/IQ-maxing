/* ABOUT THIS FILE
   Bot faces: the head itself. Its shape, and on it light that turns softly into shade: it comes from above
   and a little from the left, so the right side, the sockets and everything under an edge is one connected shade (--s2), with a few lit places (--s0) and a thin rim of light on the right edge. Eyes stay simple and dark on purpose. Listed by bot-face.js.
*/
// w: half the width at the temples, j: at the jaw, q: of the chin; T and B: top and bottom; ey: the eye line
function ccFaceShape(L) {
  const f = L.lean === "f", y = L.age === 0, cx = 32;
  let [w, j, q, h] = { oval: [13.2, 10.2, 4, 32], round: [14, 11.6, 5, 30.5], long: [12.4, 9.6, 4, 34], square: [13.4, 12.2, 6.4, 32] }[L.shape];
  if (f) { j -= .9; q -= .7; } if (y) { h -= 1.5; j += .3; }
  const T = 43.5 - h, B = 43.5, ey = T + h * .515 + (y ? .8 : 0), jy = B - 7.5;
  const side = s => `C${cx + s * (w + .3)} ${ey + 5} ${cx + s * (j + 1.5)} ${jy - 3.8} ${cx + s * j} ${jy} C${cx + s * (j - 1.6)} ${jy + 4.4} ${cx + s * (q + 2.2)} ${B} ${cx + s * q * .55} ${B}`;
  const back = s => `C${cx + s * (q + 2.2)} ${B} ${cx + s * (j - 1.6)} ${jy + 4.4} ${cx + s * j} ${jy} C${cx + s * (j + 1.5)} ${jy - 3.8} ${cx + s * (w + .3)} ${ey + 5} ${cx + s * w} ${ey - 2}`;
  const head = `M${cx} ${T} C${cx + w * .64} ${T} ${cx + w} ${T + h * .2} ${cx + w} ${ey - 2} ${side(1)} L${cx - q * .55} ${B} ${back(-1)} C${cx - w} ${T + h * .2} ${cx - w * .64} ${T} ${cx} ${T}Z`;
  const t = L.look / 1.6; // -1 .. 1: which way the head is turned
  return { cx, w, j, q, h, T, B, ey, jy, head, t, fx: cx + t * 2.3, hy: T + h * .235 - L.fringe * 1.6, f, y };
}
function ccFaceHead(L, G, id, hair) {
  const { cx, w, j, B, T, ey, jy, fx, t } = G, n = x => +x.toFixed(2);
  const ear = s => { const near = s === -Math.sign(t) || !t, x = cx + s * (w + (near ? .2 : -.7)); return `<path fill="var(--s${s > 0 ? 2 : 1})" d="M${n(x - s * 1.4)} ${n(ey - 2.4)} C${n(x + s * 2.6)} ${n(ey - 4.4)} ${n(x + s * 3)} ${n(ey + 1)} ${n(x + s * 1.2)} ${n(ey + 4.6)} C${n(x + s * .6)} ${n(ey + 5.8)} ${n(x - s * .8)} ${n(ey + 5.4)} ${n(x - s * 1.4)} ${n(ey + 4)}Z"/><path fill="var(--s${s > 0 ? 3 : 2})" d="M${n(x - s * .6)} ${n(ey - .8)} C${n(x + s * 1.5)} ${n(ey - 1.8)} ${n(x + s * 1.4)} ${n(ey + 1.6)} ${n(x)} ${n(ey + 3.4)}Z"/>` + (L.red === "stud" && near ? `<circle fill="currentColor" cx="${n(x + s * .7)}" cy="${n(ey + 6)}" r="1.15"/>` : ""); };
  // the shade: down the temple, in at the socket, out at the cheekbone, in again to the mouth, and along under the jaw
  const v = t * 1.1, my = ey + 11.2, e = w * .66 + v;
  const shade = `<path fill="var(--s2)" d="M${cx + w + 4} ${n(T - 4)} H${n(cx + w * .5 + v)} C${n(cx + e)} ${n(T + 4)} ${n(cx + e + .8)} ${n(ey - 6)} ${n(cx + e - .6)} ${n(ey - 1.5)} L${n(cx + w * .84 + v)} ${n(ey + 3.6)} C${n(cx + w * .74 + v)} ${n(ey + 6.4)} ${n(cx + j * .62 + v)} ${n(ey + 7.6)} ${n(cx + j * .54 + v)} ${n(my + 1)} C${n(cx + j * .5 + v)} ${n(jy + 5)} ${n(cx + 3.4)} ${n(B - 2.2)} ${n(cx - 1)} ${n(B - 1.9)} C${n(cx - j * .5)} ${n(B - 1.9)} ${n(cx - j * .8)} ${n(jy + 3.4)} ${n(cx - j - 2)} ${n(jy - 1)} V${B + 3} H${cx + w + 4}Z"/>`;
  const under = hair.edge ? `<path fill="var(--s2)" transform="translate(.5 1.9)" d="${hair.edge}"/>` : `<path fill="var(--s0)" d="${ccFaceLens(cx - w * .72, T + 8, cx - w * .42, T + 1.4, cx + w * .3, T + 3, 1.7)}"/>`;
  const brow = hair.edge ? `<path fill="var(--s0)" d="M${n(cx - w * .62)} ${n(ey - 5)} C${n(cx - w * .6)} ${n(G.hy + 4.4)} ${n(cx - w * .34)} ${n(G.hy + 2)} ${n(cx + 1)} ${n(G.hy + 2.3)} C${n(cx - w * .2)} ${n(G.hy + 4)} ${n(cx - w * .44)} ${n(G.hy + 5)} ${n(cx - w * .62)} ${n(ey - 5)}Z"/>` : "";
  const S = k => ccFaceSoft(id, k), planes = `<g clip-path="url(#${id}k)"><g transform="translate(-.8 .35)"><path fill="var(--s1)" d="${G.head}"/><g ${S(2)}>${brow}${shade}</g><g ${S(hair.edge ? 1 : 2)}>${under}</g></g></g>`;
  return ear(1) + ear(-1) + `<path fill="var(--s0)" d="${G.head}"/><path fill="#fff" fill-opacity=".22" d="${G.head}"/>${planes}${ccFaceFeatures(L, G, id)}${hair.front}` + (L.glasses ? ccFaceGlasses(L, G) : "");
}
function ccFaceEye(L, G, s, id) {
  const n = x => +x.toFixed(2), far = s * G.t > 0 ? .86 : 1, x = n(G.fx + s * (L.eyeGap + .55) * far), y = G.ey, r = (G.y ? 1.95 : 1.75) * far, lash = G.f ? .5 : 0;
  // the socket: shade between brow and lid
  let o = `<path fill="var(--s2)" ${ccFaceSoft(id, 1)} d="M${n(x - 3.3 * far)} ${n(y - .2)} C${n(x - 2.8 * far)} ${n(y - 4)} ${n(x + 2.8 * far)} ${n(y - 4)} ${n(x + 3.3 * far)} ${n(y - .2)} C${n(x + 1.6)} ${n(y + 1.6)} ${n(x - 1.6)} ${n(y + 1.6)} ${n(x - 3.3 * far)} ${n(y - .2)}Z"/>`;
  const lid = L.eyes === "calm" ? -.1 : L.eyes === "lid" ? -.85 : -1.7; // how low the lid hangs
  o += `<path fill="var(--eye,#1C1719)" d="M${n(x - r)} ${n(y + lid)} H${n(x + r)} C${n(x + r)} ${n(y + 2.6)} ${n(x - r)} ${n(y + 2.6)} ${n(x - r)} ${n(y + lid)}Z"/><circle fill="#fff" fill-opacity=".9" cx="${n(x - .65)}" cy="${n(y + Math.max(lid + .75, -.5))}" r=".5"/>`;
  o += `<path fill="none" stroke="var(--s3)" stroke-width="1" stroke-linecap="round" d="M${n(x - 2.6 * far - (s < 0 ? lash : 0))} ${n(y + .1 + lid * .55)} Q${n(x)} ${n(y + lid * 1.1 - .55)} ${n(x + 2.6 * far + (s > 0 ? lash : 0))} ${n(y + .1 + lid * .55)}"/>`;
  // the brow: thick by the nose, thin at the temple
  const by = y - 4.3 - L.browY * .7, up = L.brow * .3 * -s, k = G.f ? .75 : 1, a = x - s * 2.7 * far, z = x + s * 3.5 * far, c = "var(--h2)";
  return o + `<path fill="${c}" d="M${n(a)} ${n(by + .35 - up * s)} C${n(x)} ${n(by - 1.1)} ${n(x + s * 2)} ${n(by - .9)} ${n(z)} ${n(by + .55 + up * s)} C${n(x + s * 2)} ${n(by + .3)} ${n(x)} ${n(by + .8 * k)} ${n(a)} ${n(by + .5 + 1.2 * k - up * s)}Z"/>`;
}
function ccFaceFeatures(L, G, id) {
  const { cx, w, j, q, B, ey, jy, fx, t } = G, n = x => +x.toFixed(2), ny = ey + 7.2, my = ey + 11.2, nx = n(fx + t * .9);
  let s = ccFaceEye(L, G, -1, id) + ccFaceEye(L, G, 1, id);
  // the lit cheekbone
  s += `<path fill="var(--s0)" opacity=".8" clip-path="url(#${id}k)" ${ccFaceSoft(id, 2)} d="M${n(fx - 9.8)} ${n(ey + 4.1)} Q${n(fx - 6.4)} ${n(ey + 5.4)} ${n(fx - 3.6)} ${n(ey + 4.7)} Q${n(fx - 4.6)} ${n(ey + 8)} ${n(fx - 7.4)} ${n(ey + 8.2)} Q${n(fx - 9.2)} ${n(ey + 6.8)} ${n(fx - 9.8)} ${n(ey + 4.1)}Z"/>`;
  // the nose: its right side and underside are one shade that starts at the brow, its ridge is lit
  s += `<g ${ccFaceSoft(id, 1)}><path fill="var(--s2)" d="M${n(fx + 1)} ${n(ey - 3.4)} L${n(fx + 3.2)} ${n(ey - 2)} C${n(fx + 1.4)} ${n(ey + .6)} ${n(nx + 1.8)} ${n(ey + 3.4)} ${n(nx + 3.5)} ${n(ny - .7)} C${n(nx + 3.3)} ${n(ny + 1.4)} ${n(nx + 1.2)} ${n(ny + 1.2)} ${nx} ${n(ny + 2)} C${n(nx - 1.2)} ${n(ny + 1.2)} ${n(nx - 2.8)} ${n(ny + 1.2)} ${n(nx - 3)} ${n(ny - .5)} C${n(nx - 1.4)} ${n(ny + .4)} ${n(nx + .4)} ${n(ny + .2)} ${n(nx + 1.1)} ${n(ny - .8)}Z"/>`
    + `<path fill="var(--s0)" d="M${n(fx - .5)} ${n(ey - 2.2)} L${n(fx + .9)} ${n(ey - 2.4)} L${n(nx + 1.2)} ${n(ny - 1)} Q${n(nx + .2)} ${n(ny)} ${n(nx - 1)} ${n(ny - .8)}Z"/></g>`
    + `<path fill="var(--s3)" d="M${n(nx - 1.9)} ${n(ny + .5)} Q${nx} ${n(ny + 1.1)} ${n(nx + 1.9)} ${n(ny + .5)} Q${n(nx + 1)} ${n(ny + 1.5)} ${nx} ${n(ny + 1.9)} Q${n(nx - 1)} ${n(ny + 1.5)} ${n(nx - 1.9)} ${n(ny + .5)}Z"/>`;
  if (L.age === 2) s += [-1, 1].map(k => `<path fill="none" stroke="var(--s3)" stroke-width=".7" stroke-linecap="round" opacity=".5" d="M${n(nx + k * 3.6)} ${n(ny)} Q${n(nx + k * 5)} ${n(ny + 1.8)} ${n(nx + k * 5)} ${n(my - .4)}"/>`).join("");
  if (L.beard) {
    const c = `M${cx - w - .5} ${n(ey - 1)} C${cx - w - .3} ${n(ey + 5)} ${n(cx - j - 1.3)} ${n(jy - 2)} ${n(cx - j - .4)} ${n(jy + 1)} C${n(cx - j + 1)} ${n(jy + 6.4)} ${n(cx - q - 2)} ${B + 3} ${cx} ${B + 3} C${n(cx + q + 2)} ${B + 3} ${n(cx + j - 1)} ${n(jy + 6.4)} ${n(cx + j + .4)} ${n(jy + 1)} C${n(cx + j + 1.3)} ${n(jy - 2)} ${cx + w + .3} ${n(ey + 5)} ${cx + w + .5} ${n(ey - 1)}`;
    s += ccFaceCut(id, "r", `${c} L${cx + w - 1.4} ${n(ey - 1)} C${cx + w - 1.6} ${n(ey + 6)} ${n(fx + 6.2)} ${n(my - 1.6)} ${n(fx + 3.4)} ${n(my - 3)} Q${n(fx)} ${n(my - 4)} ${n(fx - 3.4)} ${n(my - 3)} C${n(fx - 6.2)} ${n(my - 1.6)} ${cx - w + 1.6} ${n(ey + 6)} ${cx - w + 1.4} ${n(ey - 1)}Z`, "h", -7, 0, 33)
      + `<path fill="var(--h0)" d="M${n(fx - 4.4)} ${n(my + 3.6)} Q${n(fx)} ${n(my + 2.4)} ${n(fx + 3)} ${n(my + 3.4)} Q${n(fx - .4)} ${n(my + 4.7)} ${n(fx - 4.4)} ${n(my + 3.6)}Z"/>`;
  }
  const lip = "var(--s2)", wd = L.beard ? 2.3 : L.mouth === "open" ? 2.5 : G.f ? 3 : 3.3;
  const c = L.beard ? [-.5, .8, -.5] : { smile: [-.5, 1.2, -.5], flat: [-.1, .5, -.1], smirk: [.3, .7, -1.1], open: [-.1, .7, -.3] }[L.mouth];
  const lips = `<path fill="${lip}" opacity="${G.f || L.beard ? .95 : .6}" d="M${n(fx - wd * .82)} ${n(my + .2)} Q${n(fx)} ${n(my + (G.f ? 3.7 : 3) + c[1] * .4)} ${n(fx + wd * .82)} ${n(my + .2)}Z"/>` + (G.f ? `<path fill="var(--s3)" opacity=".45" d="M${n(fx - wd * .9)} ${n(my + c[0])} Q${n(fx - 1.2)} ${n(my - 1.5)} ${n(fx)} ${n(my - .9)} Q${n(fx + 1.2)} ${n(my - 1.5)} ${n(fx + wd * .9)} ${n(my + c[2])} Q${n(fx)} ${n(my + c[1])} ${n(fx - wd * .9)} ${n(my + c[0])}Z"/>` : "")
    + `<path fill="none" stroke="var(--s3)" stroke-width="${L.mouth === "open" ? 1.1 : .95}" stroke-linecap="round" d="M${n(fx - wd)} ${n(my + c[0])} Q${n(fx)} ${n(my + c[1] * 1.7)} ${n(fx + wd)} ${n(my + c[2])}"/>`;
  s += lips;
  if (!L.beard) s += `<path fill="var(--s2)" d="M${n(fx - 2.4)} ${n(my + 2.7)} Q${n(fx)} ${n(my + 2.2)} ${n(fx + 2.4)} ${n(my + 2.7)} Q${n(fx)} ${n(my + 4.5)} ${n(fx - 2.4)} ${n(my + 2.7)}Z"/>`;
  if (L.stache || L.beard) { // two wings from under the nose, with their own hard shade below
    const wing = `M${n(fx)} ${n(my - 2.5)} C${n(fx + 2.4)} ${n(my - 3.7)} ${n(fx + 5)} ${n(my - 1.6)} ${n(fx + 6.4)} ${n(my + 1.5)} C${n(fx + 4)} ${n(my + 1.3)} ${n(fx + 1.6)} ${n(my + .7)} ${n(fx)} ${n(my - .4)} C${n(fx - 1.6)} ${n(my + .7)} ${n(fx - 4)} ${n(my + 1.3)} ${n(fx - 6.4)} ${n(my + 1.5)} C${n(fx - 5)} ${n(my - 1.6)} ${n(fx - 2.4)} ${n(my - 3.7)} ${n(fx)} ${n(my - 2.5)}Z`;
    s += `<path fill="var(--h2)" transform="translate(.3 .9)" d="${wing}"/><path fill="var(--h1)" d="${wing}"/>` + `<path fill="var(--h0)" d="${ccFaceLens(fx - 5.4, my + .5, fx - 3.6, my - 2.6, fx - .8, my - 2.2, .5)}"/>`;
  }
  return s;
}
// the frames, with their shadow on the cheeks and a hint of glass
function ccFaceGlasses(L, G) {
  const n = x => +x.toFixed(2), g = L.eyeGap + .55, y = G.ey + .2, red = L.red === "glasses";
  const lens = s => { const f = s * G.t > 0 ? .9 : 1, x = n(G.fx + s * g * f); return L.glassSq ? `<rect x="${n(x - 4 * f)}" y="${n(y - 3)}" width="${n(8 * f)}" height="6.4" rx="1.9"/>` : `<ellipse cx="${x}" cy="${y}" rx="${n(3.9 * f)}" ry="3.9"/>`; };
  const inner = g - 3.9, bridge = `<path fill="none" d="M${n(G.fx - inner)} ${n(y - .6)} Q${n(G.fx)} ${n(y - 1.9)} ${n(G.fx + inner)} ${n(y - .6)}"/>`, arm = s => `<path fill="none" d="M${n(G.fx + s * (g + 3.9))} ${n(y - 1)} L${n(G.cx + s * (G.w + .4))} ${n(y - 1.6)}"/>`;
  const all = lens(1) + lens(-1) + bridge + arm(1) + arm(-1);
  return `<g fill="none" stroke="var(--s2)" stroke-width="1.3" transform="translate(.4 1.2)">${all}</g><g fill="#fff" fill-opacity=".13" stroke="${red ? "currentColor" : "#202026"}" stroke-width="1.35">${all}</g><path fill="#fff" fill-opacity=".5" d="${[-1, 1].map(s => `M${n(G.fx + s * g - .2)} ${n(y - 2.2)} h1.5 l-2.6 4.4 h-1.5z`).join("")}"/>`;
}
