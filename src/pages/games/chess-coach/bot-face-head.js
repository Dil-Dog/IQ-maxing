/* ABOUT THIS FILE
   Bot faces: the head itself. Its shape, and on it the planes that light from above makes: a lit brow and nose, shade in the
   sockets, under the nose, the lip and the cheekbones. Eyes stay simple and dark on purpose. Listed by bot-face.js.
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
  const ear = s => { const near = s === -Math.sign(t) || !t, x = cx + s * (w + (near ? .2 : -.7)); return `<path fill="var(--s1)" d="M${n(x - s * 1.4)} ${n(ey - 2.4)} C${n(x + s * 2.6)} ${n(ey - 4.4)} ${n(x + s * 3)} ${n(ey + 1)} ${n(x + s * 1.2)} ${n(ey + 4.6)} C${n(x + s * .6)} ${n(ey + 5.8)} ${n(x - s * .8)} ${n(ey + 5.4)} ${n(x - s * 1.4)} ${n(ey + 4)}Z"/><path fill="var(--s2)" d="M${n(x - s * .6)} ${n(ey - .8)} C${n(x + s * 1.5)} ${n(ey - 1.8)} ${n(x + s * 1.4)} ${n(ey + 1.6)} ${n(x)} ${n(ey + 3.4)}Z"/>` + (L.red === "stud" && near ? `<circle fill="currentColor" cx="${n(x + s * .7)}" cy="${n(ey + 6)}" r="1.15"/>` : ""); };
  // the shaded sides of the face, cheekbone to chin; the side turned away is wider
  const cheek = s => { const k = 1 + s * t * -.35; return `<path fill="var(--s2)" opacity=".55" d="M${cx + s * (w + 2)} ${n(ey - 4)} L${n(cx + s * (w - 1.2 * k))} ${n(ey - 1)} C${n(cx + s * (w - 2.2 * k))} ${n(ey + 4)} ${n(cx + s * (j - 3.6 * k))} ${n(ey + 7)} ${n(cx + s * (j - 3.2 * k))} ${n(jy + 1)} C${n(cx + s * (j - 4.4 * k))} ${n(jy + 5)} ${cx + s * 3} ${B - 1.4} ${cx} ${B - 1.2} V${B + 2} H${cx + s * (w + 2)}Z"/>`; };
  const under = hair.edge ? `<path fill="var(--s3)" opacity=".34" transform="translate(0 1.7)" d="${hair.edge}"/>` : `<ellipse fill="var(--s0)" opacity=".75" cx="${fx - 1}" cy="${T + 5}" rx="6.4" ry="3"/>`;
  const planes = `<g clip-path="url(#${id}k)">${cheek(1)}${cheek(-1)}${under}</g>`;
  return ear(1) + ear(-1) + `<path fill="url(#${id}s)" d="${G.head}"/>${planes}${ccFaceFeatures(L, G, id)}${hair.front}` + (L.glasses ? ccFaceGlasses(L, G) : "");
}
function ccFaceEye(L, G, s) {
  const n = x => +x.toFixed(2), far = s * G.t > 0 ? .86 : 1, x = n(G.fx + s * (L.eyeGap + .55) * far), y = G.ey, r = (G.y ? 1.95 : 1.75) * far, lash = G.f ? .5 : 0;
  // the socket: shade between brow and lid
  let o = `<path fill="var(--s2)" opacity=".62" d="M${n(x - 3.3 * far)} ${n(y - .2)} C${n(x - 2.8 * far)} ${n(y - 4)} ${n(x + 2.8 * far)} ${n(y - 4)} ${n(x + 3.3 * far)} ${n(y - .2)} C${n(x + 1.6)} ${n(y + 1.6)} ${n(x - 1.6)} ${n(y + 1.6)} ${n(x - 3.3 * far)} ${n(y - .2)}Z"/>`;
  const lid = L.eyes === "calm" ? -.1 : L.eyes === "lid" ? -.85 : -1.7; // how low the lid hangs
  o += `<path fill="var(--eye,#1C1719)" d="M${n(x - r)} ${n(y + lid)} H${n(x + r)} C${n(x + r)} ${n(y + 2.6)} ${n(x - r)} ${n(y + 2.6)} ${n(x - r)} ${n(y + lid)}Z"/>`;
  o += `<path fill="none" stroke="var(--s3)" stroke-width="1" stroke-linecap="round" d="M${n(x - 2.6 * far - (s < 0 ? lash : 0))} ${n(y + .1 + lid * .55)} Q${n(x)} ${n(y + lid * 1.1 - .55)} ${n(x + 2.6 * far + (s > 0 ? lash : 0))} ${n(y + .1 + lid * .55)}"/>`;
  // the brow: thick by the nose, thin at the temple
  const by = y - 4.3 - L.browY * .7, up = L.brow * .3 * -s, k = G.f ? .75 : 1, a = x - s * 2.7 * far, z = x + s * 3.5 * far, c = "var(--h2)";
  return o + `<path fill="${c}" d="M${n(a)} ${n(by + .35 - up * s)} C${n(x)} ${n(by - 1.1)} ${n(x + s * 2)} ${n(by - .9)} ${n(z)} ${n(by + .55 + up * s)} C${n(x + s * 2)} ${n(by + .3)} ${n(x)} ${n(by + .8 * k)} ${n(a)} ${n(by + .5 + 1.2 * k - up * s)}Z"/>`;
}
function ccFaceFeatures(L, G, id) {
  const { cx, w, j, q, B, ey, jy, fx, t } = G, n = x => +x.toFixed(2), ny = ey + 7.2, my = ey + 11.2, nx = n(fx + t * .9);
  let s = ccFaceEye(L, G, -1) + ccFaceEye(L, G, 1);
  // cheekbones catch the light
  s += [-1, 1].map(k => `<ellipse fill="url(#${id}b)" opacity="${L.skin < "#B" ? .5 : .8}" cx="${n(fx + k * 6.6)}" cy="${n(ey + 4.6)}" rx="4" ry="2.4" transform="rotate(${k * -14} ${n(fx + k * 6.6)} ${n(ey + 4.6)})"/>`).join("");
  // the nose: a lit bridge, one shaded side, a dark plane underneath
  s += `<path fill="var(--s2)" opacity=".5" d="M${n(fx - (t < 0 ? -1 : 1) * -1.1)} ${ey - 1} L${n(nx + (t < 0 ? -1 : 1) * 3)} ${n(ny + .2)} H${nx}Z"/>`
    + `<path fill="url(#${id}n)" opacity=".85" d="M${n(fx - .9)} ${n(ey - 2)} C${n(fx - .2)} ${n(ey - 2.6)} ${n(fx + .6)} ${n(ey - 2.4)} ${n(fx + .9)} ${n(ey - 2)} L${n(nx + 1.5)} ${n(ny - 1.3)} C${n(nx + 1.4)} ${n(ny + .4)} ${n(nx - 1.4)} ${n(ny + .4)} ${n(nx - 1.5)} ${n(ny - 1.3)}Z"/>`
    + `<path fill="var(--s3)" opacity=".8" d="M${n(nx - 2.7)} ${n(ny - .5)} C${n(nx - 1.6)} ${n(ny + .3)} ${n(nx + 1.6)} ${n(ny + .3)} ${n(nx + 2.7)} ${n(ny - .5)} C${n(nx + 2.4)} ${n(ny + 1.3)} ${n(nx + .9)} ${n(ny + 1.1)} ${nx} ${n(ny + 1.6)} C${n(nx - .9)} ${n(ny + 1.1)} ${n(nx - 2.4)} ${n(ny + 1.3)} ${n(nx - 2.7)} ${n(ny - .5)}Z"/>`;
  if (L.age === 2) s += [-1, 1].map(k => `<path fill="none" stroke="var(--s3)" stroke-width=".7" stroke-linecap="round" opacity=".5" d="M${n(nx + k * 3.6)} ${n(ny)} Q${n(nx + k * 5)} ${n(ny + 1.8)} ${n(nx + k * 5)} ${n(my - .4)}"/>`).join("");
  if (L.beard) {
    const c = `M${cx - w - .5} ${n(ey - 1)} C${cx - w - .3} ${n(ey + 5)} ${n(cx - j - 1.3)} ${n(jy - 2)} ${n(cx - j - .4)} ${n(jy + 1)} C${n(cx - j + 1)} ${n(jy + 6.4)} ${n(cx - q - 2)} ${B + 3} ${cx} ${B + 3} C${n(cx + q + 2)} ${B + 3} ${n(cx + j - 1)} ${n(jy + 6.4)} ${n(cx + j + .4)} ${n(jy + 1)} C${n(cx + j + 1.3)} ${n(jy - 2)} ${cx + w + .3} ${n(ey + 5)} ${cx + w + .5} ${n(ey - 1)}`;
    s += `<path fill="url(#${id}h)" d="${c} L${cx + w - 1.4} ${n(ey - 1)} C${cx + w - 1.6} ${n(ey + 6)} ${n(fx + 6.2)} ${n(my - 1.6)} ${n(fx + 3.4)} ${n(my - 3)} Q${n(fx)} ${n(my - 4)} ${n(fx - 3.4)} ${n(my - 3)} C${n(fx - 6.2)} ${n(my - 1.6)} ${cx - w + 1.6} ${n(ey + 6)} ${cx - w + 1.4} ${n(ey - 1)}Z"/>`
      + `<path fill="var(--h0)" opacity=".34" d="M${n(fx - 4.8)} ${n(my + 3.4)} Q${n(fx)} ${n(my + 2)} ${n(fx + 4.8)} ${n(my + 3.4)} Q${n(fx)} ${n(my + 6.4)} ${n(fx - 4.8)} ${n(my + 3.4)}Z"/>`;
  }
  const lip = "var(--s2)", wd = L.beard ? 2.8 : L.mouth === "open" ? 2.5 : G.f ? 3 : 3.3;
  const c = L.beard ? [-.5, .8, -.5] : { smile: [-.5, 1.2, -.5], flat: [-.1, .5, -.1], smirk: [.3, .7, -1.1], open: [-.1, .7, -.3] }[L.mouth];
  const lips = `<path fill="${lip}" opacity="${G.f || L.beard ? .95 : .6}" d="M${n(fx - wd * .82)} ${n(my + .2)} Q${n(fx)} ${n(my + (G.f ? 3.7 : 3) + c[1] * .4)} ${n(fx + wd * .82)} ${n(my + .2)}Z"/>` + (G.f ? `<path fill="var(--s3)" opacity=".45" d="M${n(fx - wd * .9)} ${n(my + c[0])} Q${n(fx - 1.2)} ${n(my - 1.5)} ${n(fx)} ${n(my - .9)} Q${n(fx + 1.2)} ${n(my - 1.5)} ${n(fx + wd * .9)} ${n(my + c[2])} Q${n(fx)} ${n(my + c[1])} ${n(fx - wd * .9)} ${n(my + c[0])}Z"/>` : "")
    + `<path fill="none" stroke="var(--s3)" stroke-width="${L.mouth === "open" ? 1.1 : .95}" stroke-linecap="round" d="M${n(fx - wd)} ${n(my + c[0])} Q${n(fx)} ${n(my + c[1] * 1.7)} ${n(fx + wd)} ${n(my + c[2])}"/>`;
  s += lips;
  if (!L.beard) s += `<path fill="var(--s2)" opacity=".55" d="M${n(fx - 2.4)} ${n(my + 2.7)} Q${n(fx)} ${n(my + 2.2)} ${n(fx + 2.4)} ${n(my + 2.7)} Q${n(fx)} ${n(my + 4.5)} ${n(fx - 2.4)} ${n(my + 2.7)}Z"/>`;
  if (L.stache || L.beard) s += `<path fill="${L.beard ? "var(--h1)" : `url(#${id}h)`}" d="M${n(fx)} ${n(my - 2.6)} C${n(fx + 2)} ${n(my - 3.6)} ${n(fx + 4.4)} ${n(my - 1.8)} ${n(fx + 5.2)} ${n(my + .7)} C${n(fx + 3)} ${n(my + .2)} ${n(fx + 1.4)} ${n(my - .3)} ${n(fx)} ${n(my - .7)} C${n(fx - 1.4)} ${n(my - .3)} ${n(fx - 3)} ${n(my + .2)} ${n(fx - 5.2)} ${n(my + .7)} C${n(fx - 4.4)} ${n(my - 1.8)} ${n(fx - 2)} ${n(my - 3.6)} ${n(fx)} ${n(my - 2.6)}Z"/>`;
  return s;
}
// the frames, with their shadow on the cheeks and a hint of glass
function ccFaceGlasses(L, G) {
  const n = x => +x.toFixed(2), g = L.eyeGap + .55, y = G.ey + .2, red = L.red === "glasses";
  const lens = s => { const f = s * G.t > 0 ? .9 : 1, x = n(G.fx + s * g * f); return L.glassSq ? `<rect x="${n(x - 4 * f)}" y="${n(y - 3)}" width="${n(8 * f)}" height="6.4" rx="1.9"/>` : `<ellipse cx="${x}" cy="${y}" rx="${n(3.9 * f)}" ry="3.9"/>`; };
  const inner = g - 3.9, bridge = `<path fill="none" d="M${n(G.fx - inner)} ${n(y - .6)} Q${n(G.fx)} ${n(y - 1.9)} ${n(G.fx + inner)} ${n(y - .6)}"/>`, arm = s => `<path fill="none" d="M${n(G.fx + s * (g + 3.9))} ${n(y - 1)} L${n(G.cx + s * (G.w + .4))} ${n(y - 1.6)}"/>`;
  const all = lens(1) + lens(-1) + bridge + arm(1) + arm(-1);
  return `<g fill="none" stroke="var(--s3)" stroke-width="1.2" opacity=".4" transform="translate(0 1.1)">${all}</g><g fill="#fff" fill-opacity=".13" stroke="${red ? "currentColor" : "#202026"}" stroke-width="1.35">${all}</g><path fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".45" d="${[-1, 1].map(s => `M${n(G.fx + s * g - 2)} ${n(y - (L.glassSq ? 3.2 : 3.6))} h4`).join("")}"/>`;
}
