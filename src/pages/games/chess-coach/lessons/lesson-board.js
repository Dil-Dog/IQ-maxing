/* ABOUT THIS FILE
   Chess Coach lessons: the lesson board. Draws a position with arrows and lit squares, plays moves with the
   usual slide and sounds, lets you move by tap or drag, and asks the engine whether a different move is just
   as good. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: the board ================= */
    // B = { bd, game, flip, arrows, hl, last, sel, you, onMove, lock }
    function lesDraw(B) {
      ccBoard(B.bd, B.game, B.flip, B.last, B.arrows || [], null, B.sel);
      (B.hl || []).forEach(s => { const c = B.bd.querySelector(`[data-sq="${s}"]`); if (c) c.classList.add("lh"); });
    }
    const lesArrows = s => (s || "").split(" ").filter(Boolean).map(u => ({ f: u.slice(0, 2), t: u.slice(2, 4), c: "var(--red)" }));
    // play one move (uci) on the board with the slide, capture and check effects
    function lesPlay(B, u) {
      const m = B.game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); if (!m) return null;
      B.last = m; B.sel = null; B.arrows = []; B.hl = []; lesDraw(B); ccMoveFx(B.bd, m, ctx, B.game); return m;
    }
    // play a list of moves one after another; resolves when done (or the screen changed)
    function lesRun(B, moves, gap = 850, first = 450) {
      return new Promise(res => {
        if (B.promo) B.promo.remove(); // "Show me" pressed while the picker is open
        let i = 0; const tk = B.tk = {};
        const step = () => { if (!live() || B.tk !== tk) return res(false); if (i >= moves.length) return res(true); lesPlay(B, moves[i++]); ctx.t(step, gap); };
        ctx.t(step, first);
      });
    }
    // a pawn reached the last row: ask which piece it becomes, then go(piece). A tap beside the pieces takes the move back.
    // It covers the board, so the board needs no lock and "Show me" still works.
    function lesPromo(B, go) {
      const pp = B.promo = document.createElement("div"); pp.className = "ccpromo";
      pp.innerHTML = ["q", "r", "b", "n"].map(t => `<button data-pr="${t}" aria-label="${CC_PN[t]}"><svg viewBox="0 0 45 45">${PSVG[B.you + t]}</svg></button>`).join("");
      pp.onclick = e => { const b = e.target.closest("[data-pr]"); pp.remove(); if (b) go(b.dataset.pr); else { B.sel = null; lesDraw(B); } };
      B.bd.parentElement.appendChild(pp);
    }
    // taps and drags: select one of your pieces, then a square. Calls B.onMove(move) after the move is made.
    function lesInput(B) {
      ccDrag(B.bd, () => B.sel);
      B.bd.onclick = e => {
        if (B.lock) return;
        const el = e.target.closest("[data-sq]"); if (!el) return;
        const sq = ccCastle(B.game, B.sel, el.dataset.sq), p = B.game.get(sq);
        if (B.sel) {
          const mv = B.game.moves({ square: B.sel, verbose: true }).find(m => m.to === sq);
          if (mv) { const go = pr => { const m = lesPlay(B, mv.from + mv.to + pr); if (m) B.onMove(m); }; mv.promotion ? lesPromo(B, go) : go(""); return; }
        }
        B.sel = p && p.color === B.you && p.color === B.game.turn() ? (B.sel === sq ? null : sq) : null; lesDraw(B);
        if (B.sel) SFX.p("mate.select");
      };
    }
    // is the move just played (already on the board) about as good as the engine's best? Used when it isn't the planned move.
    // Returns { ok, a: engine before the move, b: engine after it } so the coach can explain a miss without thinking twice.
    async function lesSame(fenBefore, game) {
      if (game.in_checkmate()) return { ok: true };
      const a = await Eng.run({ op: "think", an: true, fen: fenBefore, ms: 450, depth: 12 });
      const b = await Eng.run({ op: "think", an: true, fen: game.fen(), ms: 450, depth: 12 });
      if (!a || !b) return { ok: false };
      const best = ccWin(ccCp(a.score)), mine = ccWin(ccCp(-b.score));
      return { ok: best - mine < 4 && (mine >= 60 || best < 60), a, b };
    }
    // the coach's line on a wrong move: what it allows or misses. want = the planned line (uci list) from fenBefore.
    function lesWhyBad(fenBefore, u, S, want) {
      if (!S || !S.b) return "";
      const g = new Chess(fenBefore); g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
      if (g.in_stalemate()) return "Stalemate! The king had no legal move but wasn't in check, so it's only a draw. Always leave the king a square until you give checkmate.";
      // a line that ends in mate counts as mate; any other line gets the engine's own score, so a harmless move isn't called a disaster
      const line = want && want.length ? lesLineScore(fenBefore, want) : 0;
      const best = want && want.length ? { u: want[0], pv: want, score: ccMate(line) || !S.a ? line : S.a.score, sure: 1 } : S.a ? { u: S.a.best, pv: S.a.pv, score: S.a.score } : null;
      try { return ccBad(fenBefore, u, { pv: S.b.pv || [], score: S.b.score }, best, {}).t || ""; } catch (e) { return ""; }
    }
    // a score for a known winning line: mate if it ends in mate, else clearly winning
    function lesLineScore(fen, line) {
      const g = new Chess(fen); for (const u of line) if (!g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" })) break;
      return g.in_checkmate() ? 30000 - line.length : 500;
    }
    // the coach's line on a right move: what it does. line = the rest of the solution, starting with this move.
    function lesWhyGood(fen, line) {
      try { return ccGood(fen, line[0], line, lesLineScore(fen, line), { sure: 1 }) || ""; } catch (e) { return ""; }
    }
