/* ABOUT THIS FILE
   Chess engine: searching ahead for the best move. Part of engine.js: it shares that file's variables, so engine.js lists it instead of app.html.
*/
  /* ---------- search ---------- */
  const TTBITS = 20, TTSIZE = 1 << TTBITS, TTMASK = TTSIZE - 1;
  const ttLock = new Int32Array(TTSIZE), ttMove = new Int32Array(TTSIZE), ttScore = new Int16Array(TTSIZE), ttDepth = new Int8Array(TTSIZE), ttFlag = new Int8Array(TTSIZE);
  const MATE = 30000, INF = 32000;
  const killers = new Int32Array(128 * 2), history = new Int32Array(16 * 128);
  let nodes = 0, stopAt = 0, stopped = false, rootExclude = [], noQS = false;
  const timeUp = () => { if ((++nodes & 2047) === 0 && Date.now() > stopAt) stopped = true; return stopped; };
  function isRepeat() {
    for (let i = histLen - 2, n = 0; i >= 0 && n < half; i -= 2, n += 2) if (hLo[i] === hashLo && hHi[i] === hashHi) return true;
    return false;
  }
  function scoreMoves(list, ttm, pl) {
    const sc = new Int32Array(list.length);
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (m === ttm) { sc[i] = 1e9; continue; }
      const fl = mFlags(m);
      if (fl & 1) { const v = fl & 2 ? P : typeOf(board[mTo(m)]); sc[i] = 1e8 + VAL[v] * 10 - VAL[typeOf(board[mFrom(m)])] / 10; }
      else if (mPromo(m)) sc[i] = 9e7 + mPromo(m);
      else if (m === killers[pl * 2]) sc[i] = 8e7; else if (m === killers[pl * 2 + 1]) sc[i] = 7e7;
      else sc[i] = history[board[mFrom(m)] * 128 + mTo(m)];
    }
    return sc;
  }
  function pickNext(list, sc, i) { let b = i; for (let j = i + 1; j < list.length; j++) if (sc[j] > sc[b]) b = j; if (b !== i) { const t = list[i]; list[i] = list[b]; list[b] = t; const u = sc[i]; sc[i] = sc[b]; sc[b] = u; } return list[i]; }
  function qs(alpha, beta, pl) {
    if (timeUp()) return 0;
    const stand = evaluate();
    if (noQS) return stand; // "blind" look for weak bots: the reply captures are not seen
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (pl > 60) return stand;
    const list = gen([], true), sc = scoreMoves(list, 0, pl);
    for (let i = 0; i < list.length; i++) {
      const m = pickNext(list, sc, i);
      const fl = mFlags(m);
      if (!mPromo(m) && (fl & 1) && !(fl & 2)) { const gain = VAL[typeOf(board[mTo(m)])]; if (stand + gain + 200 < alpha) continue; }
      if (!make(m)) continue;
      const s = -qs(-beta, -alpha, pl + 1);
      unmake(m);
      if (stopped) return 0;
      if (s >= beta) return s;
      if (s > alpha) alpha = s;
    }
    return alpha;
  }
  function hasPieces(c) { for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = board[s]; if (p && colorOf(p) === c) { const t = typeOf(p); if (t !== P && t !== K) return true; } } return false; }
  function search(depth, alpha, beta, pl, canNull) {
    if (pl && (half >= 100 || isRepeat() || insufficient())) return 0;
    const check = inCheck();
    if (check) depth++;
    if (depth <= 0) return qs(alpha, beta, pl);
    if (timeUp()) return 0;
    const idx = hashLo & TTMASK; let ttm = 0;
    if (ttLock[idx] === hashHi) {
      ttm = ttMove[idx];
      if (pl && ttDepth[idx] >= depth) {
        let s = ttScore[idx]; if (s > MATE - 500) s -= pl; else if (s < -MATE + 500) s += pl;
        const f = ttFlag[idx];
        if (f === 0 || (f === 1 && s >= beta) || (f === 2 && s <= alpha)) return s;
      }
    }
    const pv = beta - alpha > 1;
    if (!pv && !check && canNull && depth >= 3 && hasPieces(side)) {
      const st = evaluate();
      if (st >= beta) {
        makeNull(); const s = -search(depth - 3, -beta, -beta + 1, pl + 1, false); unmakeNull();
        if (stopped) return 0; if (s >= beta) return beta;
      }
    }
    // reverse futility
    if (!pv && !check && depth <= 2) { const st = evaluate(); if (st - 120 * depth >= beta) return st; }
    const list = gen([], false), sc = scoreMoves(list, ttm, pl);
    let best = -INF, bestM = 0, legal = 0, flag = 2;
    for (let i = 0; i < list.length; i++) {
      const m = pickNext(list, sc, i);
      if (pl === 0 && rootExclude.includes(m)) continue;
      if (!make(m)) continue;
      legal++;
      let s;
      const quiet = !(mFlags(m) & 1) && !mPromo(m);
      if (legal === 1) s = -search(depth - 1, -beta, -alpha, pl + 1, true);
      else {
        let red = 0;
        if (depth >= 3 && quiet && !check && legal > 3 && !inCheck()) red = legal > 8 ? 2 : 1;
        s = -search(depth - 1 - red, -alpha - 1, -alpha, pl + 1, true);
        if (s > alpha && red) s = -search(depth - 1, -alpha - 1, -alpha, pl + 1, true);
        if (s > alpha && s < beta) s = -search(depth - 1, -beta, -alpha, pl + 1, true);
      }
      unmake(m);
      if (stopped) return 0;
      if (s > best) { best = s; bestM = m; }
      if (s > alpha) {
        alpha = s; flag = 0;
        if (s >= beta) {
          flag = 1;
          if (quiet) { if (killers[pl * 2] !== m) { killers[pl * 2 + 1] = killers[pl * 2]; killers[pl * 2] = m; } history[board[mFrom(m)] * 128 + mTo(m)] += depth * depth; }
          break;
        }
      }
    }
    if (!legal) return pl === 0 && rootExclude.length ? -INF : check ? -MATE + pl : 0;
    let ss = best; if (ss > MATE - 500) ss += pl; else if (ss < -MATE + 500) ss -= pl;
    if (!noQS) { ttLock[idx] = hashHi; ttMove[idx] = bestM; ttScore[idx] = ss; ttDepth[idx] = depth; ttFlag[idx] = flag; }
    return best;
  }
  function pvLine(first, max) {
    const out = [], made = [];
    let m = first;
    while (m && out.length < max) {
      const legal = legalMoves(); if (!legal.includes(m)) break;
      out.push(m); make(m); made.push(m);
      const idx = hashLo & TTMASK; m = ttLock[idx] === hashHi ? ttMove[idx] : 0;
      if (isRepeat()) break;
    }
    for (let i = made.length - 1; i >= 0; i--) unmake(made[i]);
    return out;
  }
  const uci = m => sqName(mFrom(m)) + sqName(mTo(m)) + (mPromo(m) ? " nbrq"[mPromo(m) - 1] : "");
  function fromUci(u) { const f = parseSq(u.slice(0, 2)), t = parseSq(u.slice(2, 4)), pr = u[4] ? "nbrq".indexOf(u[4]) + 2 : 0; return legalMoves().find(m => mFrom(m) === f && mTo(m) === t && mPromo(m) === pr) || 0; }
  function setHistory(fens) { // fens: earlier positions of the game for repetition detection (oldest first)
    histLen = 0;
    for (const f of fens) { setFen(f); hLo[histLen] = hashLo; hHi[histLen] = hashHi; histLen++; }
  }
  function age() { killers.fill(0); for (let i = 0; i < history.length; i++) history[i] >>= 3; }

  // iterative deepening; returns { best, score, depth, pv, moves? }
  function think(opts) {
    const { ms = 1000, depth: maxD = 64, all = false, exclude = [] } = opts;
    age(); nodes = 0; stopped = false; stopAt = Date.now() + ms; noQS = !!opts.noqs;
    rootExclude = exclude.map(fromUci).filter(Boolean);
    const legal = legalMoves().filter(m => !rootExclude.includes(m));
    if (!legal.length) return { best: null, score: inCheck() ? -MATE : 0, depth: 0, pv: [], moves: [] };
    let best = legal[0], bestScore = 0, done = 0, moves = null;
    for (let d = 1; d <= maxD; d++) {
      let s;
      if (all) {
        // exact score for every root move
        const res = [];
        for (const m of legal) {
          make(m); const v = -search(d - 1, -INF, INF, 1, true); unmake(m);
          if (stopped) break; res.push([m, v]);
        }
        if (stopped && d > 1) break;
        if (stopped && res.length < legal.length) { // depth 1 interrupted: fill quickly
          for (const m of legal) if (!res.find(r => r[0] === m)) { make(m); const v = -evaluate(); unmake(m); res.push([m, v]); }
        }
        res.sort((a, b) => b[1] - a[1]); moves = res; best = res[0][0]; bestScore = res[0][1]; done = d;
        const idx = hashLo & TTMASK; ttLock[idx] = hashHi; ttMove[idx] = best;
        if (stopped) break;
      } else {
        // aspiration windows
        let a = d >= 4 ? bestScore - 40 : -INF, b = d >= 4 ? bestScore + 40 : INF;
        while (true) {
          s = search(d, a, b, 0, false);
          if (stopped) break;
          if (s <= a) a = -INF; else if (s >= b) b = INF; else break;
        }
        if (stopped) break;
        const idx = hashLo & TTMASK; if (ttLock[idx] === hashHi && ttMove[idx]) best = ttMove[idx];
        bestScore = s; done = d;
        if (Math.abs(s) > MATE - 200 && d > 4) break;
      }
      if (Date.now() > stopAt - ms * 0.45 && d > 1) break; // next depth would not finish
    }
    if (!done && !all) { // ran out of time before depth 1 finished: finish depth 1 so the score is real, not 0
      stopped = false; stopAt = Infinity; bestScore = search(1, -INF, INF, 0, false); done = 1;
      const idx = hashLo & TTMASK; if (ttLock[idx] === hashHi && ttMove[idx]) best = ttMove[idx];
    }
    const pv = pvLine(best, 12).map(uci);
    if (!pv.length || pv[0] !== uci(best)) pv.unshift(uci(best));
    return { best: uci(best), score: bestScore, depth: done, pv, nodes, moves: moves ? moves.map(([m, v]) => ({ uci: uci(m), score: v, cap: !!(mFlags(m) & 1), piece: typeOf(board[mFrom(m)]) })) : null };
  }

