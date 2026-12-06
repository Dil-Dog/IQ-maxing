/* ABOUT THIS FILE
   Runs one human move network (trained on Lichess games of one rating band) on a position: board in, move chances out.
*/
// The network is small (Maia-1 shape: 6 blocks of 64 channels on the 8x8 board, about 0.5 MB as int8). Weights come
// from the hm/ folder (hm-files.js; tools in app-src/hm/). It runs in plain JavaScript, about 28 million multiply-adds per position.
function hmLoad(buf, nb, ch) {
  const dv = new DataView(buf), L = []; let o = 0;
  const shapes = [[ch, 20]].concat(Array.from({ length: nb * 2 }, () => [ch, ch]), [[73, ch]]);
  for (const [co, ci] of shapes) {
    const sc = new Float32Array(co), b = new Float32Array(co), w = new Float32Array(co * ci * 9);
    for (let i = 0; i < co; i++, o += 4) sc[i] = dv.getFloat32(o, true);
    for (let i = 0; i < co; i++, o += 4) b[i] = dv.getFloat32(o, true);
    const q = new Int8Array(buf, o, co * ci * 9); o += co * ci * 9;
    for (let i = 0; i < co; i++) for (let k = 0; k < ci * 9; k++) w[i * ci * 9 + k] = q[i * ci * 9 + k] * sc[i];
    L.push({ co, ci, w, b });
  }
  return { L, nb };
}
// 3x3 convolution with zero padding on 8x8 planes (x is ci*64 values, returns co*64): the input is unfolded once
// into ci*9 shifted copies, then it is a plain matrix product (4x faster than looping over taps)
function hmConv(l, x) {
  const { co, ci, w, b } = l, K = ci * 9, col = new Float32Array(K * 64), y = new Float32Array(co * 64);
  for (let c = 0; c < ci; c++) for (let t = 0; t < 9; t++) {
    const dy = ((t / 3) | 0) - 1, dx = (t % 3) - 1, row = (c * 9 + t) * 64, xc = c * 64;
    for (let r = 0; r < 8; r++) { const rr = r + dy; if (rr < 0 || rr > 7) continue;
      for (let f = 0; f < 8; f++) { const ff = f + dx; if (ff >= 0 && ff < 8) col[row + r * 8 + f] = x[xc + rr * 8 + ff]; } }
  }
  for (let o = 0; o < co; o++) {
    const yo = o * 64, wo = o * K, bo = b[o];
    for (let p = 0; p < 64; p++) y[yo + p] = bo;
    for (let k = 0; k < K; k++) { const wk = w[wo + k]; if (wk === 0) continue; const rk = k * 64; for (let p = 0; p < 64; p++) y[yo + p] += wk * col[rk + p]; }
  }
  return y;
}
const hmRelu = a => { for (let i = 0; i < a.length; i++) if (a[i] < 0) a[i] = 0; return a; };
// x: 20*64 input planes -> 73*64 move scores (plane*64 + from square)
function hmForward(net, x) {
  const L = net.L; let h = hmRelu(hmConv(L[0], x));
  for (let i = 0; i < net.nb; i++) {
    const t = hmRelu(hmConv(L[1 + 2 * i], h)), u = hmConv(L[2 + 2 * i], t);
    for (let j = 0; j < u.length; j++) u[j] += h[j];
    h = hmRelu(u);
  }
  return hmConv(L[L.length - 1], h);
}
