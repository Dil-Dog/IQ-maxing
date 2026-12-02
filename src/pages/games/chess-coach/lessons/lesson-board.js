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
        let i = 0; const tk = B.tk = {};
        const step = () => { if (!live() || B.tk !== tk) return res(false); if (i >= moves.length) return res(true); lesPlay(B, moves[i++]); ctx.t(step, gap); };
        ctx.t(step, first);
      });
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
          if (mv) { const m = lesPlay(B, ccUci(mv).slice(0, 4) + (mv.flags.includes("p") ? "q" : "")); if (m) B.onMove(m); return; }
        }
        B.sel = p && p.color === B.you && p.color === B.game.turn() ? (B.sel === sq ? null : sq) : null; lesDraw(B);
        if (B.sel) SFX.p("mate.select");
      };
    }
    // is the move just played (already on the board) about as good as the engine's best? Used when it isn't the planned move.
    async function lesSame(fenBefore, game) {
      if (game.in_checkmate()) return true;
      const a = await Eng.run({ op: "think", an: true, fen: fenBefore, ms: 450, depth: 12 });
      const b = await Eng.run({ op: "think", an: true, fen: game.fen(), ms: 450, depth: 12 });
      if (!a || !b) return false;
      const best = ccWin(ccCp(a.score)), mine = ccWin(ccCp(-b.score));
      return best - mine < 4 && (mine >= 60 || best < 60);
    }
