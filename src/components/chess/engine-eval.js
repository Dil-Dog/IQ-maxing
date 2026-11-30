/* ABOUT THIS FILE
   The chess engine, part 2: how good a position is. This file continues the code from the file listed just before it in src/app.html.
*/
  /* ---------- evaluation (score from side to move) ---------- */
  const pawnFiles = [new Int8Array(10), new Int8Array(10)];
  function evaluate() {
    let mg = 0, eg = 0, phase = 0, bishops = [0, 0], mat = [0, 0];
    const pf = pawnFiles; pf[0].fill(0); pf[1].fill(0);
    for (let s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = board[s]; if (!p) continue;
      const t = typeOf(p), c = colorOf(p), sg = c === WHITE ? 1 : -1, i = pidx(s, c);
      if (t === K) { mg += sg * T[6][i]; eg += sg * T[7][i]; continue; }
      const v = VAL[t] + T[t][i]; mg += sg * v; eg += sg * v; mat[c] += VAL[t];
      if (t === N || t === B) phase += 1; else if (t === R) phase += 2; else if (t === Q) phase += 4;
      if (t === B) bishops[c]++;
      if (t === P) pf[c][(s & 7) + 1]++;
    }
    // pawn structure + passed pawns + rooks on open files
    for (let s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = board[s]; if (!p) continue;
      const t = typeOf(p), c = colorOf(p), sg = c === WHITE ? 1 : -1, f = (s & 7) + 1;
      if (t === P) {
        if (pf[c][f] > 1) { mg -= sg * 10; eg -= sg * 20; }
        if (!pf[c][f - 1] && !pf[c][f + 1]) { mg -= sg * 12; eg -= sg * 15; }
        // passed?
        const r = s >> 4; let passed = true;
        const dir = c === WHITE ? -16 : 16;
        for (let df = -1; df <= 1 && passed; df++) {
          let q = s + df + dir;
          while (!((q) & 0x88) && q >= 0 && q < 128) { if (board[q] === (P | ((c ^ 1) << 3))) { passed = false; break; } q += dir; }
        }
        if (passed) { const rowFromPromo = c === WHITE ? r : 7 - r; const bonus = PASSED[rowFromPromo]; mg += sg * (bonus >> 1); eg += sg * bonus; }
      } else if (t === R) {
        if (!pf[c][f]) { const open = !pf[c ^ 1][f]; mg += sg * (open ? 25 : 12); eg += sg * (open ? 12 : 6); }
      }
    }
    if (bishops[0] >= 2) { mg += 30; eg += 50; } if (bishops[1] >= 2) { mg -= 30; eg -= 50; }
    // king shield (middlegame)
    for (let c = 0; c < 2; c++) {
      const k = kingSq[c], sg = c === WHITE ? 1 : -1, dir = c === WHITE ? -16 : 16; let sh = 0;
      for (const df of [-1, 0, 1]) { const q = k + dir + df; if (!(q & 0x88) && board[q] === (P | (c << 3))) sh++; else { const q2 = q + dir; if (!(q2 & 0x88) && board[q2] === (P | (c << 3))) sh += 0.5; } }
      mg += sg * (sh * 12 - 18);
    }
    // mop-up: drive the lone king to the edge when far ahead
    const diff = mat[0] - mat[1];
    if (Math.abs(diff) > 300 && phase < 8) {
      const strong = diff > 0 ? 0 : 1, wk = kingSq[strong ^ 1], sk = kingSq[strong];
      const cf = Math.abs((wk & 7) * 2 - 7) + Math.abs((wk >> 4) * 2 - 7);
      const dist = Math.abs((wk & 7) - (sk & 7)) + Math.abs((wk >> 4) - (sk >> 4));
      const m = cf * 6 + (14 - dist) * 4; eg += strong === 0 ? m : -m;
    }
    if (phase > 24) phase = 24;
    let sc = (mg * phase + eg * (24 - phase)) / 24 | 0;
    // drawish: no pawns and small material edge
    if (!pf[0].some(x => x) && !pf[1].some(x => x) && Math.abs(diff) < 400 && mat[0] < 1300 && mat[1] < 1300) sc = sc / 4 | 0;
    sc += 10 * (side === WHITE ? 1 : -1); // tempo
    return side === WHITE ? sc : -sc;
  }
  function insufficient() {
    let minors = 0;
    for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const t = typeOf(board[s]); if (!t || t === K) continue; if (t === P || t === R || t === Q) return false; minors++; }
    return minors <= 1;
  }

