/* ABOUT THIS FILE
   Runs the one human move network that covers every rating (v173): board, both ratings and both clocks in, move scores out.
   hmBrain holds everything it needs, because hm-one.js copies its source into a background worker.
*/
// 10 blocks of 128 channels on the 8x8 board, about 3.7 MB, 205 million multiply-adds per position. The ratings and clocks
// go through a small network that scales and shifts every block's channels ("FiLM"). File layout: app-src/hm2/export2.py.
// The heavy part, one matrix product, is a 300-byte WebAssembly function (app-src/hm2/mkwasm.py); plain JavaScript if a phone can't run it.
function hmBrain(noWasm) {
  const WASM = "AGFzbQEAAAABCgFgBn9/f39/fwACCAEBbQFtAgABAwIBAAcFAQFmAAAKgQIB/gECBH8FewNAQQAhBgNAIAL9CQIAIQogCiELIAohDCAKIQ0gCiEOIAMgBmohByABIQggASAEaiEJA0AgCP0JAgAhCiALIAogB/0ABAD95gH95AEhCyAMIAogB/0ABBD95gH95AEhDCANIAogB/0ABCD95gH95AEhDSAOIAogB/0ABDD95gH95AEhDiAIQQRqIQggB0GAAmohByAIIAlJDQALIAAgBmogC/0LBAAgACAGaiAM/QsEECAAIAZqIA39CwQgIAAgBmogDv0LBDAgBkHAAGohBiAGQYACSQ0ACyAAQYACaiEAIAEgBGohASACQQRqIQIgBUEBayIFDQALCw==";
  let N = null, F = null, top = 0, mm = null;
  const take = n => { const a = top; top += Math.ceil(n / 4) * 4; return a; }; // room for n numbers in F (positions, not bytes)
  function load(buf) {
    const dv = new DataView(buf); let o = 20;
    if (dv.getInt32(0, true) !== 0x484D3202) throw new Error("not a human move network");
    const [nb, ch, h, nc] = [4, 8, 12, 16].map(i => dv.getInt32(i, true)), bytes = buf.byteLength * 4 + 2e6;
    mm = null; top = 4;
    try {
      const mem = new WebAssembly.Memory({ initial: Math.ceil(bytes / 65536) });
      if (!noWasm) { mm = new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(WASM), c => c.charCodeAt(0))), { m: { m: mem } }).exports.f; F = new Float32Array(mem.buffer); }
    } catch (e) { mm = null; }
    if (!mm) F = new Float32Array(Math.ceil(bytes / 4));
    const f32 = n => { const a = take(n); for (let i = 0; i < n; i++, o += 4) F[a + i] = dv.getFloat32(o, true); return a; };
    const rows = (no, ni, wide) => { // whole-number rows (1 byte each, 2 if wide), each row with its own scale
      const sc = f32(no), b = f32(no), w = take(no * ni);
      for (let i = 0; i < no; i++) for (let k = 0; k < ni; k++, o += wide ? 2 : 1) F[w + i * ni + k] = (wide ? dv.getInt16(o, true) : dv.getInt8(o)) * F[sc + i];
      return { no, ni, w, b };
    };
    const cond = [[nc, h], [h, h]].map(([ni, no]) => ({ no, ni, w: f32(no * ni), b: f32(no) }));
    const film = Array.from({ length: nb + 1 }, () => rows(2 * ch, h)), conv = [rows(ch, 20 * 9, true)];
    for (let i = 0; i < 2 * nb; i++) conv.push(rows(ch, ch * 9));
    conv.push(rows(ch, ch * 9, true), rows(73, ch * 9, true));
    N = { nb, ch, cond, film, conv, col: take(ch * 9 * 64), x: take(20 * 64), h: take(ch * 64), t: take(ch * 64), u: take(ch * 64), out: take(73 * 64) };
  }
  const linear = (l, x) => { const y = new Float32Array(l.no); for (let i = 0; i < l.no; i++) { let s = F[l.b + i]; for (let k = 0; k < l.ni; k++) s += F[l.w + i * l.ni + k] * x[k]; y[i] = s; } return y; };
  const relu = y => { for (let i = y; i < y + N.ch * 64; i++) if (F[i] < 0) F[i] = 0; };
  // 3x3 convolution with zero padding from x to y: unfold the planes into 9 shifted copies, then a matrix product
  function conv(l, x, y) {
    const K = l.ni, col = N.col;
    F.fill(0, col, col + K * 64);
    for (let c = 0; c < K / 9; c++) for (let t = 0; t < 9; t++) {
      const dy = ((t / 3) | 0) - 1, dx = (t % 3) - 1, to = col + (c * 9 + t) * 64, from = x + c * 64 + dy * 8 + dx;
      for (let r = Math.max(0, -dy); r < Math.min(8, 8 - dy); r++) for (let f = Math.max(0, -dx); f < Math.min(8, 8 - dx); f++) F[to + r * 8 + f] = F[from + r * 8 + f];
    }
    if (mm) { mm(y * 4, l.w * 4, l.b * 4, col * 4, K * 4, l.no); return; }
    for (let o = 0; o < l.no; o++) {
      const yo = y + o * 64, wo = l.w + o * K; F.fill(F[l.b + o], yo, yo + 64);
      for (let k = 0; k < K; k += 4) { // four rows at a time (K is always a multiple of 4)
        const a = F[wo + k], b = F[wo + k + 1], c = F[wo + k + 2], d = F[wo + k + 3], A = col + k * 64;
        for (let p = 0; p < 64; p++) F[yo + p] += a * F[A + p] + b * F[A + 64 + p] + c * F[A + 128 + p] + d * F[A + 192 + p];
      }
    }
  }
  // a block's scale and shift for these ratings and clocks
  function shift(l, z, y) {
    const g = linear(l, z), ch = N.ch;
    for (let c = 0; c < ch; c++) { const s = 1 + g[c], b = g[ch + c]; for (let p = y + c * 64; p < y + c * 64 + 64; p++) F[p] = F[p] * s + b; }
  }
  // x: 20*64 input planes, cv: the 10 numbers of hmCond -> 73*64 move scores (plane*64 + from square)
  function forward(x, cv) {
    const L = N.conv, pos = a => a.map(v => Math.max(0, v)), z = pos(linear(N.cond[1], pos(linear(N.cond[0], cv)))), { h, t, u } = N;
    F.set(x, N.x); conv(L[0], N.x, h); shift(N.film[0], z, h); relu(h);
    for (let i = 0; i < N.nb; i++) {
      conv(L[1 + 2 * i], h, t); relu(t); conv(L[2 + 2 * i], t, u); shift(N.film[i + 1], z, u);
      for (let j = 0; j < N.ch * 64; j++) F[h + j] += F[u + j];
      relu(h);
    }
    conv(L[L.length - 2], h, t); relu(t); conv(L[L.length - 1], t, N.out);
    return F.slice(N.out, N.out + 73 * 64);
  }
  return { load, forward, fast: () => !!mm };
}