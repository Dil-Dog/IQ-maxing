/* ABOUT THIS FILE
   The app's own chess engine, part 1: the board, moves, making and undoing moves.
*/
/* Lab chess engine: 0x88 board, alpha-beta with PVS, TT, null move, LMR, quiescence.
   Written as one function so it can run inside a Web Worker (built from its source) or on the main thread. */
function LabEngine() {
  "use strict";
  const WHITE = 0, BLACK = 1;
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const board = new Int8Array(128);
  let side = WHITE, castle = 0, ep = -1, half = 0, ply = 0, hashLo = 0, hashHi = 0;
  const kingSq = [0, 0];
  // zobrist
  let seed = 1234567;
  const rnd32 = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const ZL = new Int32Array(16 * 128), ZH = new Int32Array(16 * 128);
  for (let i = 0; i < ZL.length; i++) { ZL[i] = rnd32(); ZH[i] = rnd32(); }
  const ZCL = new Int32Array(16), ZCH = new Int32Array(16); for (let i = 0; i < 16; i++) { ZCL[i] = rnd32(); ZCH[i] = rnd32(); }
  const ZEL = new Int32Array(128), ZEH = new Int32Array(128); for (let i = 0; i < 128; i++) { ZEL[i] = rnd32(); ZEH[i] = rnd32(); }
  const ZSL = rnd32(), ZSH = rnd32();

  const colorOf = p => p >> 3, typeOf = p => p & 7;
  const NDIR = [-33, -31, -18, -14, 14, 18, 31, 33], BDIR = [-17, -15, 15, 17], RDIR = [-16, -1, 1, 16], KDIR = [-17, -16, -15, -1, 1, 15, 16, 17];
  const sqName = s => "abcdefgh"[s & 7] + (8 - (s >> 4));
  const parseSq = t => (8 - +t[1]) * 16 + "abcdefgh".indexOf(t[0]);

  // piece-square tables (white's view, index 0 = a8)
  const T = {
    1: [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
    2: [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
    3: [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
    4: [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
    5: [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
    6: [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
    7: [-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]
  };
  // pst index for 0x88 square & color
  const pidx = (sq, c) => { const f = sq & 7, r = sq >> 4; return c === WHITE ? r * 8 + f : (7 - r) * 8 + f; };
  const PASSED = [0, 120, 80, 50, 30, 15, 10, 0]; // by row index from white's view (row 1 = rank 7)

  function hashPiece(p, sq) { hashLo ^= ZL[p * 128 + sq]; hashHi ^= ZH[p * 128 + sq]; }
  function setFen(fen) {
    board.fill(0);
    const [pos, s, c, e, h] = fen.trim().split(/\s+/);
    let sq = 0;
    for (const ch of pos) {
      if (ch === "/") { sq = (sq & ~15) + 16; continue; }
      if (/\d/.test(ch)) { sq += +ch; continue; }
      const t = "pnbrqk".indexOf(ch.toLowerCase()) + 1, col = ch === ch.toLowerCase() ? BLACK : WHITE;
      board[sq] = t | (col << 3); if (t === K) kingSq[col] = sq; sq++;
    }
    side = s === "b" ? BLACK : WHITE;
    castle = 0; if (c && c !== "-") { if (c.includes("K")) castle |= 1; if (c.includes("Q")) castle |= 2; if (c.includes("k")) castle |= 4; if (c.includes("q")) castle |= 8; }
    ep = e && e !== "-" ? parseSq(e) : -1;
    half = h ? +h : 0; ply = 0;
    computeHash();
  }
  function computeHash() {
    hashLo = 0; hashHi = 0;
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && board[s]) hashPiece(board[s], s);
    hashLo ^= ZCL[castle]; hashHi ^= ZCH[castle];
    if (ep >= 0) { hashLo ^= ZEL[ep]; hashHi ^= ZEH[ep]; }
    if (side) { hashLo ^= ZSL; hashHi ^= ZSH; }
  }
  function fen() {
    let out = "";
    for (let r = 0; r < 8; r++) {
      let e = 0;
      for (let f = 0; f < 8; f++) { const p = board[r * 16 + f]; if (!p) { e++; continue; } if (e) { out += e; e = 0; } const ch = " pnbrqk"[typeOf(p)]; out += colorOf(p) ? ch : ch.toUpperCase(); }
      if (e) out += e; if (r < 7) out += "/";
    }
    let c = (castle & 1 ? "K" : "") + (castle & 2 ? "Q" : "") + (castle & 4 ? "k" : "") + (castle & 8 ? "q" : "");
    return `${out} ${side ? "b" : "w"} ${c || "-"} ${ep >= 0 ? sqName(ep) : "-"} ${half} 1`;
  }

  function attacked(sq, by) {
    // pawns
    if (by === WHITE) { const a = sq + 15, b = sq + 17; if (!(a & 0x88) && board[a] === P) return true; if (!(b & 0x88) && board[b] === P) return true; }
    else { const a = sq - 15, b = sq - 17; if (!(a & 0x88) && board[a] === (P | 8)) return true; if (!(b & 0x88) && board[b] === (P | 8)) return true; }
    const cb = by << 3;
    for (const d of NDIR) { const t = sq + d; if (!(t & 0x88) && board[t] === (N | cb)) return true; }
    for (const d of KDIR) { const t = sq + d; if (!(t & 0x88) && board[t] === (K | cb)) return true; }
    for (const d of BDIR) { let t = sq + d; while (!(t & 0x88)) { const p = board[t]; if (p) { if (p === (B | cb) || p === (Q | cb)) return true; break; } t += d; } }
    for (const d of RDIR) { let t = sq + d; while (!(t & 0x88)) { const p = board[t]; if (p) { if (p === (R | cb) || p === (Q | cb)) return true; break; } t += d; } }
    return false;
  }
  const inCheck = () => attacked(kingSq[side], side ^ 1);

  // move: from | to<<7 | promo<<14 | flags<<17 ; flags: 1 cap, 2 ep, 4 castle, 8 double
  const mv = (f, t, pr, fl) => f | (t << 7) | (pr << 14) | (fl << 17);
  const mFrom = m => m & 127, mTo = m => (m >> 7) & 127, mPromo = m => (m >> 14) & 7, mFlags = m => (m >> 17) & 15;

  function gen(list, capsOnly) {
    const us = side, them = us ^ 1, ub = us << 3;
    for (let s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = board[s]; if (!p || colorOf(p) !== us) continue;
      const t = typeOf(p);
      if (t === P) {
        const dir = us === WHITE ? -16 : 16, startRow = us === WHITE ? 6 : 1, promoRow = us === WHITE ? 1 : 6, row = s >> 4;
        const one = s + dir;
        if (!capsOnly || row === promoRow) {
          if (!(one & 0x88) && !board[one]) {
            if (row === promoRow) { for (const pr of [Q, R, B, N]) list.push(mv(s, one, pr, 0)); }
            else {
              list.push(mv(s, one, 0, 0));
              const two = one + dir; if (row === startRow && !board[two]) list.push(mv(s, two, 0, 8));
            }
          }
        }
        for (const cd of [dir - 1, dir + 1]) {
          const c = s + cd; if (c & 0x88) continue;
          const q = board[c];
          if (q && colorOf(q) === them) { if (row === promoRow) { for (const pr of [Q, R, B, N]) list.push(mv(s, c, pr, 1)); } else list.push(mv(s, c, 0, 1)); }
          else if (c === ep) list.push(mv(s, c, 0, 3));
        }
      } else if (t === N || t === K) {
        for (const d of t === N ? NDIR : KDIR) {
          const c = s + d; if (c & 0x88) continue; const q = board[c];
          if (!q) { if (!capsOnly) list.push(mv(s, c, 0, 0)); } else if (colorOf(q) === them) list.push(mv(s, c, 0, 1));
        }
        if (t === K && !capsOnly) {
          if (us === WHITE && s === 116) {
            if ((castle & 1) && !board[117] && !board[118] && board[119] === R && !attacked(116, them) && !attacked(117, them) && !attacked(118, them)) list.push(mv(116, 118, 0, 4));
            if ((castle & 2) && !board[115] && !board[114] && !board[113] && board[112] === R && !attacked(116, them) && !attacked(115, them) && !attacked(114, them)) list.push(mv(116, 114, 0, 4));
          } else if (us === BLACK && s === 4) {
            if ((castle & 4) && !board[5] && !board[6] && board[7] === (R | 8) && !attacked(4, them) && !attacked(5, them) && !attacked(6, them)) list.push(mv(4, 6, 0, 4));
            if ((castle & 8) && !board[3] && !board[2] && !board[1] && board[0] === (R | 8) && !attacked(4, them) && !attacked(3, them) && !attacked(2, them)) list.push(mv(4, 2, 0, 4));
          }
        }
      } else {
        const dirs = t === B ? BDIR : t === R ? RDIR : KDIR;
        for (const d of dirs) {
          let c = s + d;
          while (!(c & 0x88)) {
            const q = board[c];
            if (!q) { if (!capsOnly) list.push(mv(s, c, 0, 0)); }
            else { if (colorOf(q) === them) list.push(mv(s, c, 0, 1)); break; }
            c += d;
          }
        }
      }
    }
    return list;
  }

  // undo stack
  const MAXU = 1024;
  const uCap = new Int8Array(MAXU), uCastle = new Int8Array(MAXU), uEp = new Int16Array(MAXU), uHalf = new Int16Array(MAXU), uLo = new Int32Array(MAXU), uHi = new Int32Array(MAXU);
  let up = 0;
  // position history for repetition
  const hLo = new Int32Array(2048), hHi = new Int32Array(2048); let histLen = 0;
  const CR = new Int8Array(128).fill(15); CR[116] = 12; CR[119] = 14; CR[112] = 13; CR[4] = 3; CR[7] = 11; CR[0] = 7;

  function make(m) {
    const f = mFrom(m), t = mTo(m), fl = mFlags(m), pr = mPromo(m);
    const p = board[f], us = side;
    uCastle[up] = castle; uEp[up] = ep; uHalf[up] = half; uLo[up] = hashLo; uHi[up] = hashHi;
    hLo[histLen] = hashLo; hHi[histLen] = hashHi; histLen++;
    let cap = 0;
    if (fl & 2) { const cs = us === WHITE ? t + 16 : t - 16; cap = board[cs]; hashPiece(cap, cs); board[cs] = 0; }
    else if (board[t]) { cap = board[t]; hashPiece(cap, t); }
    uCap[up] = cap; up++;
    hashPiece(p, f); board[f] = 0;
    const np = pr ? (pr | (us << 3)) : p;
    board[t] = np; hashPiece(np, t);
    if (typeOf(p) === K) {
      kingSq[us] = t;
      if (fl & 4) {
        let rf, rt; if (t === 118) { rf = 119; rt = 117; } else if (t === 114) { rf = 112; rt = 115; } else if (t === 6) { rf = 7; rt = 5; } else { rf = 0; rt = 3; }
        const rp = board[rf]; hashPiece(rp, rf); board[rf] = 0; board[rt] = rp; hashPiece(rp, rt);
      }
    }
    hashLo ^= ZCL[castle]; hashHi ^= ZCH[castle];
    castle &= CR[f] & CR[t];
    hashLo ^= ZCL[castle]; hashHi ^= ZCH[castle];
    if (ep >= 0) { hashLo ^= ZEL[ep]; hashHi ^= ZEH[ep]; }
    ep = (fl & 8) ? (f + t) >> 1 : -1;
    if (ep >= 0) { hashLo ^= ZEL[ep]; hashHi ^= ZEH[ep]; }
    half = (typeOf(p) === P || cap) ? 0 : half + 1;
    side ^= 1; hashLo ^= ZSL; hashHi ^= ZSH; ply++;
    if (attacked(kingSq[us], side)) { unmake(m); return false; }
    return true;
  }
  function unmake(m) {
    const f = mFrom(m), t = mTo(m), fl = mFlags(m), pr = mPromo(m);
    side ^= 1; ply--; up--; histLen--;
    const us = side;
    let p = board[t]; if (pr) p = P | (us << 3);
    board[f] = p; board[t] = 0;
    const cap = uCap[up];
    if (fl & 2) { const cs = us === WHITE ? t + 16 : t - 16; board[cs] = cap; }
    else board[t] = cap;
    if (typeOf(p) === K) {
      kingSq[us] = f;
      if (fl & 4) {
        let rf, rt; if (t === 118) { rf = 119; rt = 117; } else if (t === 114) { rf = 112; rt = 115; } else if (t === 6) { rf = 7; rt = 5; } else { rf = 0; rt = 3; }
        board[rf] = board[rt]; board[rt] = 0;
      }
    }
    castle = uCastle[up]; ep = uEp[up]; half = uHalf[up]; hashLo = uLo[up]; hashHi = uHi[up];
  }
  function makeNull() {
    uCastle[up] = castle; uEp[up] = ep; uHalf[up] = half; uLo[up] = hashLo; uHi[up] = hashHi; uCap[up] = 0; up++;
    hLo[histLen] = hashLo; hHi[histLen] = hashHi; histLen++;
    if (ep >= 0) { hashLo ^= ZEL[ep]; hashHi ^= ZEH[ep]; } ep = -1;
    side ^= 1; hashLo ^= ZSL; hashHi ^= ZSH; ply++; half++;
  }
  function unmakeNull() { side ^= 1; ply--; up--; histLen--; castle = uCastle[up]; ep = uEp[up]; half = uHalf[up]; hashLo = uLo[up]; hashHi = uHi[up]; }

  function legalMoves() { const l = gen([], false), out = []; for (const m of l) if (make(m)) { unmake(m); out.push(m); } return out; }
  function perft(d) { if (!d) return 1; let n = 0; const l = gen([], false); for (const m of l) if (make(m)) { n += perft(d - 1); unmake(m); } return n; }

