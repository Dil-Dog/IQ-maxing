/* ABOUT THIS FILE
   The chess engine, part 4: facts for the coach (hanging pieces, exchanges, motifs). This file continues the code from the file listed just before it in src/app.html.
*/
  /* ---------- coaching helpers ---------- */
  // attackers of square by color (squares), on the current board
  function attackers(sq, by) {
    const out = [], cb = by << 3;
    const pd = by === WHITE ? [15, 17] : [-15, -17];
    for (const d of pd) { const t = sq + d; if (!(t & 0x88) && board[t] === (P | cb)) out.push(t); }
    for (const d of NDIR) { const t = sq + d; if (!(t & 0x88) && board[t] === (N | cb)) out.push(t); }
    for (const d of KDIR) { const t = sq + d; if (!(t & 0x88) && board[t] === (K | cb)) out.push(t); }
    for (const d of BDIR) { let t = sq + d; while (!(t & 0x88)) { const p = board[t]; if (p) { if (p === (B | cb) || p === (Q | cb)) out.push(t); break; } t += d; } }
    for (const d of RDIR) { let t = sq + d; while (!(t & 0x88)) { const p = board[t]; if (p) { if (p === (R | cb) || p === (Q | cb)) out.push(t); break; } t += d; } }
    return out;
  }
  // static exchange: material the side `by` wins by starting captures on sq (>=0, 0 = not worth it)
  function see(sq, by) {
    const saved = []; let gain = [], d = 0, cur = by;
    let target = typeOf(board[sq]); if (!target) return 0;
    let val = VAL[target] || 2000;
    while (true) {
      const at = attackers(sq, cur); if (!at.length) break;
      at.sort((a, b) => (VAL[typeOf(board[a])] || 2000) - (VAL[typeOf(board[b])] || 2000));
      const from = at[0];
      gain[d] = val - (d ? gain[d - 1] : 0);
      val = VAL[typeOf(board[from])] || 2000;
      saved.push([from, board[from]], [sq, board[sq]]);
      board[sq] = board[from]; board[from] = 0;
      d++; cur ^= 1;
      if (d > 30) break;
    }
    for (let i = saved.length - 1; i >= 0; i--) board[saved[i][0]] = saved[i][1];
    while (--d > 0) gain[d - 1] = -Math.max(-gain[d - 1], gain[d]);
    return d === 0 && gain.length ? Math.max(0, gain[0]) : 0;
  }
  // pieces of color c that the opponent can win material from
  function hanging(c) {
    const out = [];
    for (let s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = board[s]; if (!p || colorOf(p) !== c || typeOf(p) === K) continue;
      const g = see(s, c ^ 1); if (g >= 100) out.push({ sq: sqName(s), piece: " pnbrqk"[typeOf(p)], gain: g });
    }
    return out.sort((a, b) => b.gain - a.gain);
  }
  // facts about a move (uci) in the current position
  function motifs(u) {
    const m = fromUci(u); if (!m) return null;
    const us = side, f = mFrom(m), t = mTo(m), piece = typeOf(board[f]);
    const capPiece = mFlags(m) & 2 ? P : typeOf(board[t]);
    const hangBefore = hanging(us).map(h => h.sq);
    make(m);
    const check = inCheck(), mate = check && !legalMoves().length;
    // threats after the move: what the moved piece attacks
    const attacked = [];
    const mp = board[t];
    // pseudo: captures available for us if it were our turn -> flip side temporarily
    side ^= 1; const caps = gen([], true); side ^= 1;
    for (const c of caps) if (mFrom(c) === t) { const v = typeOf(board[mTo(c)]); if (v) attacked.push({ sq: sqName(mTo(c)), piece: " pnbrqk"[v] }); }
    const valuable = attacked.filter(a => a.piece === "k" || VAL["pnbrqk".indexOf(a.piece) + 1] > VAL[typeOf(mp)] || see(parseSq(a.sq), us) >= 100);
    const fork = valuable.length >= 2 ? valuable.map(a => a.piece + "@" + a.sq) : null;
    const sacGain = see(t, us ^ 1); // what the opponent wins by capturing the moved piece
    const hangAfter = hanging(us);
    const newHang = hangAfter.filter(h => !hangBefore.includes(h.sq));
    const castled = !!(mFlags(m) & 4);
    unmake(m);
    return { piece: " pnbrqk"[piece], captured: capPiece ? " pnbrqk"[capPiece] : null, check, mate, fork, sac: sacGain >= 200 && sacGain > (capPiece ? VAL[capPiece] : 0) ? sacGain : 0, newHang, castled, promo: mPromo(m) ? " pnbrqk"[mPromo(m)] : null, hangBefore };
  }
  function material() { const m = [0, 0]; for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = board[s]; if (p && typeOf(p) !== K) m[colorOf(p)] += VAL[typeOf(p)]; } return m; }

  return { setFen, setHistory, fen, think, perft, legalMoves: () => legalMoves().map(uci), motifs, hanging: c => hanging(c === "w" ? 0 : 1), material, evaluate, inCheck, see: (s, by) => see(parseSq(s), by === "w" ? 0 : 1), clearTT: () => { ttLock.fill(0); } };
}

