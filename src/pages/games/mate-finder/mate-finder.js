/* ABOUT THIS FILE
   Mate Finder: find the checkmate. Rated puzzles and Puzzle Rush.
*/
/* ---------- Mate Finder (chess tactics) ---------- */
@include pages/games/mate-finder/mate-king.js
@include pages/games/mate-finder/mate-moves.js
@include pages/games/mate-finder/mate-reply.js
G({
  id: "mate", name: "Mate Finder", cat: "logic", dir: "hi",
  blurb: "Spot the forced checkmate. Mate in 1, 2 or 3, rated so puzzles get harder as you improve. Or race the clock in Puzzle Rush.",
  how: "Tap a piece, then tap where it goes. The opponent answers after each of your moves. Puzzle Rush: 3 minutes, puzzles get harder, 3 mistakes ends the run.",
  modes: [{ k: "rated", label: "Rated" }, { k: "rush", label: "Puzzle Rush" }],
  fmt: s => String(Math.round(s)), statLabel: "Best rush",
  mount(stage, ctx) {
    if (typeof Chess === "undefined") { stage.innerHTML = `<div class="panel"><p>The chess engine didn't load. Check your connection and reopen the page.</p></div>`; return; }
    const ch = S().chess, rush = ctx.mode === "rush";
    if (ch.pv !== 2) { ch.seen = []; ch.pv = 2; } // puzzle set changed to Lichess puzzles
    const r0 = ch.rating; let peak = r0, tries = 0; // how many puzzles this visit
    let answered = null; // after a move that did not work: the opponent's answer, which stands on the board
    let notes = [], tried = null; // the moves behind the stage's pips, and the move that did not work
    let animLast = null, P, game, sel = null, step = 0, failed = false, hinted = false, decided = false, last = null, flip = false, locked = false, hintSq = null, onLine = true;
    let rSolved = 0, rMiss = 0, rLeft = 180, rSeen = new Set(), over = false;
    stage.innerHTML = (rush ? `<div class="timerbar"><i id="rt" style="width:100%"></i></div><div class="rushbar"><span id="rs"></span><span class="mtscore"><span class="mtsol"><b>0</b> solved</span><span class="lives" id="rl"></span></span></div>` : "") + `<div class="status" id="ms"></div><div class="board" id="bd"></div><div class="row" id="mb"></div>`;
    const bd = $("#bd", stage), ms = $("#ms", stage), mb = $("#mb", stage), cue = makeCue(ms, bd), log = []; const king = mateKing($(".lgline", stage)); cue.rail.append(mb); const plies = rush ? () => {} : mateMoves(cue.rail), shelf = rush && mateRun(cue.rail);  // log: this rush so far, true for every puzzle solved
    // Puzzle Rush: on a phone the clock is the readout line under the name, and the count and the lives lie in the case under the board (on a low phone beside the clock); on a computer they stand above the board
    $$(".gbar>.rushbar").forEach(x => x.remove()); const bar = $(".rushbar", stage), score = $(".mtscore", stage), clockAt = () => { if (!bar) return; const phone = innerWidth < 700, to = phone ? $(".gbar") : stage, home = phone && innerHeight >= 740 ? cue.rail : bar; if (bar.parentNode !== to) phone ? to.append(bar) : ms.before(bar); if (score.parentNode !== home) home.append(score); }; clockAt();
    const best = () => Math.round(Math.max((S().stats.mate || {}).best || 0, peak)); // never below a rating you held on this visit (only shown, not saved)
    const gain = () => Math.round(ch.rating) - Math.round(r0), meta = () => rush ? ctx.meta(`<span class="chip">Best rush <b>${(S().stats["mate.rush"] || {}).best ?? "–"}</b></span>`) : ctx.meta(`<span class="chip">Rating <b>${Math.round(ch.rating)}</b>${tries ? ` <span class="${gain() > 0 ? "up" : gain() < 0 ? "down" : ""}">${gain() < 0 ? "−" : "+"}${Math.abs(gain())}</span>` : ""}</span><span class="chip">Puzzle <b>${tries + (decided ? 0 : 1)}</b></span><span class="chip mtbest">Best ${best()}</span>`);
    const lives = () => { if (rush) { $(".lives", score).innerHTML = [0, 1, 2].map(k => mateLife(k > 2 - rMiss)).join(""); $(".lives", score).setAttribute("aria-label", `${3 - rMiss} of 3 lives left`); }; };
    function choose() {
      if (rush) {
        const target = 800 + rSolved * 70;
        const pool = PUZZLES.map((p, i) => i).filter(i => !rSeen.has(i)).sort((a, b) => Math.abs(PUZZLES[a].r - target) - Math.abs(PUZZLES[b].r - target));
        const i = pick(pool.slice(0, 5)); rSeen.add(i); return i;
      }
      const R = ch.rating, W = R < 1050 ? [65, 35, 0] : R < 1250 ? [40, 50, 10] : R < 1450 ? [20, 55, 25] : R < 1650 ? [10, 45, 45] : [8, 32, 60];
      const x = Math.random() * 100; let len = x < W[0] ? 1 : x < W[0] + W[1] ? 2 : 3;
      if (len === 1 && (ch.run1 || 0) >= 2) len = 2; // never more than two mate-in-1s in a row
      ch.run1 = len === 1 ? (ch.run1 || 0) + 1 : 0;
      const ofLen = i => PUZZLES[i].n === len;
      let pool = PUZZLES.map((p, i) => i).filter(i => ofLen(i) && !ch.seen.includes(i));
      if (pool.length < 5) { ch.seen = ch.seen.filter(i => !ofLen(i)); pool = PUZZLES.map((p, i) => i).filter(ofLen); }
      pool.sort((a, b) => Math.abs(PUZZLES[a].r - R) - Math.abs(PUZZLES[b].r - R));
      return pick(pool.slice(0, 6));
    }
    const sideTxt = (n = P.n) => `${game.turn() === "w" ? "White" : "Black"} to move. Mate in ${n}.`;
    function load(idx) {
      P = PUZZLES[idx]; P.idx = idx; game = new Chess(P.f); flip = game.turn() === "b";
      sel = null; step = 0; failed = false; hinted = false; decided = false; last = null; locked = false; hintSq = null; onLine = true; notes = []; tried = answered = null;
      status(sideTxt());
      buttons(rush ? [] : ["hint"]); draw(); meta(); lives();
      if (rush) { bd.classList.remove("pop"); void bd.offsetWidth; bd.classList.add("pop"); }
    }
    // the moves on the board are taken back and the pieces slide home: all of them, or only your last move and its answer
    function takeBack(plies) {
      const h = game.history({ verbose: true }), back = plies ? h.slice(-plies) : h; answered = null;
      if (!plies) reset(); else { back.forEach(() => game.undo()); notes.length = step; tried = last = null; status(sideTxt(P.n - step)); buttons(["hint"]); draw(); }
      if (back.length) { SFX.p("mate.move"); mateBack(back, sqEl); }
    }
    function reset() { game = new Chess(P.f); answered = null; notes = []; tried = null; sel = null; step = 0; last = null; locked = false; hintSq = null; onLine = true; status(sideTxt()); buttons(["hint"]); draw(); }
    // the line in words, and the stage: who moves and the mate wanted, or what just happened (small, big)
    function status(t, cls = "", small = "", big = "") { ms.textContent = t; ms.className = "status " + cls; big ? cue(small, big, cls) : cue(mover(), `Mate in ${P.n - step}`); if (cls !== "bad") king(game.turn(), game.in_checkmate()); slots(); }
    const mover = (tail = "to move") => `${game.turn() === "w" ? "White" : "Black"} ${tail}`;
    // one pip for each of your moves; a mate in one needs none
    const slots = () => {
      cue.foot("moves", P.n > 1 ? P.n : 0, k => notes[k] ? notes[k].bad ? "bad" : "on" : k === step ? "now" : "");
      ms.nextElementSibling.querySelector(".cfoot").dataset.say = moveOf();
      const at = notes.findIndex(n => n && n.bad); const h = game.history({ verbose: true }), now = at < 0 && !game.game_over() ? h.length : -1;
      if (at >= 0) h[at * 2] = notes[at].m; plies(h, P.n, now, at * 2, flip ? "b" : "w"); // a move that did not work stays written down until you try again
    };
    const moveNow = () => Math.min(P.n, Math.max(step + 1, notes.length)), moveOf = () => `Move ${moveNow()} of ${P.n}`;
    function buttons(list) {
      const B = { hint: `<button class="btn" data-a="hint"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.500 10.900V15h-7v-1.100A6 6 0 0 1 12 3z"/></svg>Hint</button>`, retry: `<button class="btn pri" data-a="retry">Try again</button>`, sol: `<button class="btn" data-a="sol">Show solution</button>`, next: `<button class="btn${list[1] ? "" : " pri"}" data-a="next">Next puzzle</button>` };
      mb.innerHTML = list.map(k => B[k]).join("");
    }
    mb.onclick = e => {
      const a = e.target.closest("[data-a]")?.dataset.a; if (!a) return;
      if (a === "next") load(choose());
      if (a === "retry") takeBack();
      if (a === "hint") { hinted = true; hintSq = onLine ? P.s[step * 2].slice(0, 2) : ((P.n - step === 1 ? mateMove() : game.moves({ verbose: true }).find(m => { game.move(m); const ok = game.in_checkmate() || forcesMate2(); game.undo(); return ok; })) || {}).from || null; SFX.p("mate.hint"); draw(); }
      if (a === "sol") showSolution();
    };
    function decide(win) {
      if (decided || rush) return; decided = true; tries++;
      const score = win ? (hinted ? 0.5 : 1) : 0;
      const exp = 1 / (1 + Math.pow(10, (P.r - ch.rating) / 400));
      ch.rating = Math.max(400, ch.rating + 32 * (score - exp)); peak = Math.max(peak, ch.rating);
      if (win) ch.solved = (ch.solved || 0) + 1;
      if (!ch.seen.includes(P.idx)) ch.seen.push(P.idx);
      record("mate", Math.round(ch.rating), "hi"); meta();
    }
    function draw() {
      const b = game.board(); let html = "";
      const targets = sel ? game.moves({ square: sel, verbose: true }) : [];
      for (let ri = 0; ri < 8; ri++) for (let fi = 0; fi < 8; fi++) {
        const r = flip ? 7 - ri : ri, f = flip ? 7 - fi : fi;
        const sq = "abcdefgh"[f] + (8 - r), p = b[r][f];
        const t = targets.find(m => m.to === sq);
        const cls = ["sq", (r + f) % 2 ? "d" : "l", last && (last.from === sq || last.to === sq) ? "last" : "", sel === sq ? "sel" : "", t ? "tgt" : "", t && p ? "cap" : "", hintSq === sq ? "hint" : "", tried === sq ? "tried" : ""].join(" ");
        const glyph = p ? `<span class="pc ${p.color}"><svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[p.color + p.type]}</svg></span>` : "";
        const cf = ri === 7 ? `<span class="coord f">${"abcdefgh"[f]}</span>` : "", cr = fi === 0 ? `<span class="coord r">${8 - r}</span>` : "";
        html += `<div class="${cls}" data-sq="${sq}" role="button" aria-label="${sq}${p ? " " + (p.color === "w" ? "white " : "black ") + { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" }[p.type] : ""}">${glyph}${cf}${cr}</div>`;
      }
      bd.innerHTML = html; if (answered && answered.from) { mateArrow(bd, answered.from, answered.to, answered.color); if (answered.took) mateGhost(bd, answered); }
      if (last && last !== animLast) { animLast = last; mvFx(last); }
    }
    const sqEl = s => bd.querySelector(`[data-sq="${s}"]`);
    function kingSq() { const b = game.board(), t = game.turn(); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && p.type === "k" && p.color === t) return sqEl("abcdefgh"[f] + (8 - r)); } return null; }
    const CALM = "#34343F"; // a capture and a check are news, not a mistake: no red (red is only for a move that did not work)
    function mvFx(m) {
      const a = sqEl(m.from), b = sqEl(m.to), pc = b && b.querySelector(".pc"); if (!a || !pc) return;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); SFX.p(m.captured ? "mate.capture" : "mate.move");
      FX.a(pc, [{ transform: `translate(${ra.left - rb.left}px,${ra.top - rb.top}px)` }, { transform: "none" }], { duration: 230, easing: "cubic-bezier(.3,.9,.3,1)" });
      if (m.captured) { ctx.t(() => { FX.ring(b, CALM, 1.5, 480); FX.sparks(b, 8, CALM); }, 180); }
      if (game.in_check() && !game.in_checkmate()) { const k = kingSq(); if (k) SFX.p("mate.check"); if (k) ctx.t(() => FX.ring(k, CALM, 1.25, 700), 200); }
    }
    function mateFx() {
      const k = kingSq(); if (!k) return; SFX.p("mate.mate");
      // the losing king tips over and stays down (themes/lab/screens/mate-look.css)
      ctx.t(() => { king(game.turn(), true); k.querySelector(".pc").classList.add("mtip"); ccMateLine(game).forEach(s => sqEl(s) && sqEl(s).classList.add("mline")); FX.wave($$(document.documentElement.dataset.skin === "greek" ? ".sq.mline" : ".sq", bd), k, 20, FX.tint(FX.GOOD, 0.34), { duration: 240 }); }, 150);
    }
    bd.onclick = e => {
      if (over || locked || decided && !failed) return;
      const el = e.target.closest("[data-sq]"); if (!el) return;
      if (answered) takeBack(answered.plies); // a tap on the board takes the move back too
      const sq = el.dataset.sq, p = game.get(sq);
      if (sel) {
        const mv = game.moves({ square: sel, verbose: true }).filter(m => m.to === sq);
        if (mv.length) { play(sel, sq); return; }
      }
      sel = p && p.color === game.turn() ? (sel === sq ? null : sq) : null; if (sel) SFX.p("mate.select"); draw();
    };
    const isMate1 = () => { for (const m of game.moves({ verbose: true })) { game.move(m); const ok = game.in_checkmate(); game.undo(); if (ok) return true; } return false; };
    function mateMove() { for (const m of game.moves({ verbose: true })) { game.move(m); const ok = game.in_checkmate(); game.undo(); if (ok) return m; } return null; }
    // after the player's move, does every reply still allow mate next move?
    function forcesMate2() {
      if (game.game_over()) return false;
      for (const r of game.moves({ verbose: true })) { game.move(r); const ok = isMate1(); game.undo(); if (!ok) return false; }
      return true;
    }
    function play(from, to) {
      const remaining = P.n - step, lineMv = onLine ? P.s[step * 2] : null;
      let promo = "q";
      if (lineMv && lineMv.slice(0, 4) === from + to && lineMv[4]) promo = lineMv[4];
      else if (remaining === 1) { for (const m of game.moves({ verbose: true }).filter(m => m.from === from && m.to === to && m.promotion)) { game.move(m); const ok = game.in_checkmate(); game.undo(); if (ok) { promo = m.promotion; break; } } }
      const m = game.move({ from, to, promotion: promo }); sel = null; hintSq = null; tried = null; last = m; draw();
      const uci = from + to + (m.promotion || "");
      let ok;
      if (game.in_checkmate()) ok = true;
      else if (remaining === 1) ok = false;
      else if (lineMv && uci === lineMv) ok = true;
      else if (remaining === 2) ok = forcesMate2();
      else ok = false;
      if (!ok) {
        locked = true; SFX.p("mate.wrong"); tried = to; sqEl(to).classList.add("tried"); notes[step] = { m, bad: true }; bd.classList.remove("flash-bad"); void bd.offsetWidth; bd.classList.add("flash-bad");
        if (rush) { rMiss++; log.push(false); shelf(log); lives(); status(game.in_check() ? "Check, but not mate." : "Not the winning move.", "bad", m.san, game.in_check() ? "Check, but not mate" : "Not the winning move"); ctx.t(() => { if (rMiss >= 3) endRush("Three mistakes"); else load(choose()); }, 650); return; }
        if (!decided) { failed = true; decide(false); }
        status(`${mateMiss(m, remaining)}.`, "bad", mover("answers"), mateMiss(m, remaining)); refute(m, remaining); return;
      }
      notes[step] = { t: m.san };
      if (game.in_checkmate()) {
        mateFx();
        if (rush) { rSolved++; log.push(true); shelf(log); $("b", score).textContent = rSolved; status("Checkmate!", "good", "Solved", "Checkmate"); locked = true; ctx.t(() => load(choose()), 450); return; }
        if (!failed) decide(true);
        status(failed ? "Checkmate. Now try a fresh one." : hinted ? "Checkmate, with a hint." : "Checkmate! Solved.", "good", failed ? "Now try a fresh one" : hinted ? "Solved with a hint" : "Solved", "Checkmate");
        buttons(["next"]); locked = true; return;
      }
      const lineReply = onLine && lineMv && uci === lineMv ? P.s[step * 2 + 1] : null;
      if (!lineReply) onLine = false;
      step++; locked = true; status("Good. Opponent is replying…", "nice", mover("replies"), "Good");
      [sqEl(to), $$(".mtrow>i", stage)[step * 2 - 2]].forEach(e => e && e.classList.add("mtgood")); // right, but not mate yet: its square and its place in the strip are green until the answer comes
      ctx.t(() => {
        let r;
        if (lineReply) r = game.moves({ verbose: true }).find(x => x.from + x.to + (x.promotion || "") === lineReply);
        if (!r) { const reps = game.moves({ verbose: true }); r = reps.find(x => { game.move(x); const m1 = isMate1(); game.undo(); return !m1; }) || pick(reps); }
        last = game.move(r); draw(); locked = false;
        status(`Now finish it. Mate in ${P.n - step}.`);
      }, 550);
    }
    // the opponent answers a move that did not work: first the arrow and the words, then his piece moves. It stays on the board until you try again
    function refute(m, left) {
      const g0 = game, check = game.in_check(), opp = game.turn(); king(opp);
      ctx.t(() => {
        const r = mateReply(game, m, left), stops = r && !check && mateThreat(game.fen()); if (r) game.move(r);
        const [small, big] = mateSays(m, r, left, check, game, stops); if (r) game.undo();
        ms.textContent = `${small}. ${big}`; cue(big, small, "bad"); // the reason stays large until you try again; what he does stands under it (mate-reply.css) and is seen on the board
        const [el, u, S] = r && mateArrow(bd, r.from, r.to, opp) || []; if (el) FX.a(el, [{ opacity: 0, transform: `translate(${-u[0] * S * .4}px,${-u[1] * S * .4}px)` }, { opacity: 1, transform: "none" }], { duration: 180, easing: "cubic-bezier(.2,.8,.3,1)" });
        ctx.t(() => {
          if (game !== g0) return;
          answered = r ? { from: r.from, to: r.to, color: opp, plies: 2, took: r.captured && !(r.flags || "").includes("e") ? m.color + r.captured : "" } : { plies: 1 }; if (r) { last = game.move(r); } tried = null;
          draw(); locked = false; buttons(["retry", "sol", "next"]); slots();
        }, 320);
      }, 380);
    }
    function showSolution() {
      const g0 = game = new Chess(P.f); king(game.turn()); last = null; step = 0; notes = []; tried = answered = null; draw(); locked = true; buttons(["next"]);
      status("Solution: " + P.s.map((u, i) => (i % 2 ? "…" : "") + u.slice(0, 2) + "-" + u.slice(2, 4)).join("  "), "", "Solution", `Mate in ${P.n}`);
      const gap = FX.ok() ? 1300 : 900;
      P.s.forEach((u, i) => { ctx.t(() => { if (game === g0) mvArrow(u.slice(0, 2), u.slice(2, 4), i % 2 === 0); }, 400 + i * gap); ctx.t(() => { if (game !== g0) return; last = game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); if (i % 2 === 0) { notes[i / 2] = { t: last.san }; } slots(); draw(); if (game.in_checkmate()) mateFx(); }, 400 + i * gap + (FX.ok() ? 600 : 0)); });
    }
    function mvArrow(f, t, mine) {
      if (!FX.ok()) return; const a = sqEl(f), b = sqEl(t); if (!a || !b) return; const R = bd.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const x1 = (ra.left + ra.width / 2 - R.left) / R.width * 100, y1 = (ra.top + ra.height / 2 - R.top) / R.height * 100, x2 = (rb.left + rb.width / 2 - R.left) / R.width * 100, y2 = (rb.top + rb.height / 2 - R.top) / R.height * 100;
      const L = Math.hypot(x2 - x1, y2 - y1), ex = x2 - (x2 - x1) / L * 3.2, ey = y2 - (y2 - y1) / L * 3.2, col = mine ? "var(--red)" : "#6B6B74";
      $$(".mvarrow", bd).forEach(x => x.remove());
      bd.insertAdjacentHTML("beforeend", `<svg class="mvarrow" viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="mah${mine ? 1 : 0}" markerWidth="3" markerHeight="3" refX="1.4" refY="1.5" orient="auto"><path d="M0 0L3 1.5L0 3z" fill="${col}"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="2.4" stroke-linecap="round" marker-end="url(#mah${mine ? 1 : 0})" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`);
      const ln = $(".mvarrow line", bd); FX.a(ln, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, fill: "forwards", easing: "cubic-bezier(.3,0,.2,1)" });
      FX.a(a, FX.tint(mine ? FX.RED : "120,120,130", 0.35), { duration: 600 });
    }
    // the clock may stand outside the stage: the bar takes the time from there, the clock is written here
    function tick() { roundClock(stage, rLeft, 180); const c = $("#rs", bar); c.dataset.clock = fmtTime(Math.max(0, rLeft)); c.classList.toggle("last", rLeft <= 10); }
    function endRush(why) { if (over) return; over = true; locked = true; bar.remove(); ctx.done(rSolved, `${why} · ${rSolved} solved, ${rMiss} mistake${rMiss === 1 ? "" : "s"}`); }
    if (rush) ctx.iv(() => { if (over) return; clockAt(); rLeft--; tick(); if (rLeft <= 0) endRush("Time's up"); }, 1000);
    window.IQ_test = { get P() { return P; }, mate: () => mateMove(), get step() { return step; } };
    if (rush) tick();
    if (rush) shelf(log);
    load(choose());
  }
});

