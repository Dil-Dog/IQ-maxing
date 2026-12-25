/* ABOUT THIS FILE
   Chess Coach: playing a game against a bot, with the live coach. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= PLAY ================= */
    function newGame() {
      const set = C.set, bot = ccBot(set.bot);
      const color = set.color === "r" ? (Math.random() < 0.5 ? "w" : "b") : set.color;
      const clk = CC_CLOCKS.find(c => c.k === set.clock) || CC_CLOCKS[0];
      const botR = bot.id === "mirror" ? myElo() : bot.r;
      curGone(); C.cur = { id: Date.now(), bot: bot.id, botR, color, moves: [], clock: clk.t ? { w: clk.t * 1000, b: clk.t * 1000, inc: clk.inc * 1000, k: clk.k } : null, watch: set.watch, adj: 0, hints: 0, takebacks: 0, saves: 0, t: Date.now() };
      Store.commit(); play(C.cur);
    }
    function play(G0, resignNow) {
      const bot = ccBot(G0.bot), you = G0.color, them = you === "w" ? "b" : "w";
      // left while the coach asked "Hold on": that move is taken back, so the question isn't answered for you
      const held = G0.hold && G0.moves.length; delete G0.hold;
      if (held) { G0.moves.pop(); G0.takebacks++; if (G0.clock && G0.moves.length) G0.clock[you] = Math.max(1000, G0.clock[you] - G0.clock.inc); }
      const game = new Chess(); const fens = [game.fen()];
      for (const u of G0.moves) { game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); fens.push(game.fen()); }
      let sel = null, premove = null, holding = false, last = null, animLast = null, over = false, step = 0, locked = false, hintStage = 0, pre = null, preP = null, lastEval = null, pending = null, arrows = [], drawOffered = -99, resignArm = false, named = [], fell = null, lastTick = Date.now(), clockOn = !!G0.clock, pst = {};
      const flip = you === "b"; window.__ccPlay = G0;
      const params = () => bot.id === "mirror" ? Object.assign(ccRkParams(Math.max(250, G0.botR + (G0.adj || 0))), { style: "" }) : bot;
      stage.innerHTML = `<div class="cc cc-play${G0.ranked ? " rk" : ""}">
        <div class="ccbar them">${avatar(bot, "sm")}<span class="nm"><b>${esc(bot.name)}</b><span class="turn" id="trT"></span><em id="ccbr">${G0.botR}</em></span><span class="capt" id="capT"></span><span class="clk" id="clkT"></span></div>
        <div class="ccbwrap"><div class="ccevbar ${you}" id="ccev" aria-hidden="true"><i></i></div><div class="board" id="ccb"></div><div class="ccpromo" id="ccpromo" hidden></div></div>
        <div class="ccbar me"><span class="ccav sm me" aria-hidden="true"><svg viewBox="0 0 45 45">${PSVG[you + "k"]}</svg></span><span class="nm"><b>You</b><span class="turn" id="trM"></span><em>${G0.ranked ? myElo() : "Practice"}</em></span><span class="capt" id="capM"></span><span class="clk" id="clkM"></span></div>
        <div class="ccpanel"><div class="ccoach">${coachAv}<div class="ctxt"><p id="cctxt"></p><div class="row" id="ccact"></div></div><div class="cclast" id="cclst"></div></div>
          <div class="ccmoves" id="ccmv"></div></div>
        <div class="row ccbtns" id="ccbtns"><button class="ccib" data-a="hint" aria-label="Hint" title="Hint">${CC_IC.hint}<span>Hint</span></button><button class="ccib" data-a="back" aria-label="Take back" title="Take back">${CC_IC.back}<span>Undo</span></button><button class="ccib" data-a="draw" aria-label="Offer a draw" title="Offer a draw">${CC_IC.draw}<span>Draw</span></button><button class="ccib" data-a="resign" aria-label="Resign" title="Resign">${CC_IC.resign}<span>Resign</span></button></div>
      </div>`;
      const bd = $("#ccb", stage), txt = $("#cctxt", stage), act = $("#ccact", stage);
      const say = (h, buttons = "", alert = false) => { txt.innerHTML = ccNamedWords(h); act.innerHTML = buttons; $("#ccbtns", stage).inert = alert; const co = $(".ccoach", stage); co.classList.toggle("alert", alert); hush(!h && !txt.dataset.quiet); co.classList.toggle("short", txt.textContent.length <= 90); $$(".ccring", bd).forEach(x => x.remove()); ccNamedRings(bd, named = ccNamedIn(txt.textContent), true); }; // the squares he names are ringed on the board while his words stand
      // his case always stands there. Nothing to say: his helmet goes dim and the last move stands beside it in plain words (last-move-line.js)
      const hush = on => { const box = $(".ccpanel", stage), was = box.classList.contains("hush"); box.classList.toggle("hush", on); if (was && !on) rise($(".ctxt", box)); lastLine(); };
      const rise = el => FX.a(el, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)" });
      const lastLine = () => { const s = lastMoveLine(game.history({ verbose: true }), you, bot.name, game.in_check(), fens), el = $("#cclst", stage); if (el._s === s) return; el.innerHTML = el._s = s; rise(el); };
      const hist = () => fens.slice(0, -1);
      // the newest move on the board, so its two squares stay marked after coming back to a game or taking a move back (no slide)
      const lastMove = () => animLast = last = game.history({ verbose: true }).pop() || null;
      const save = () => { G0.moves = game.history({ verbose: true }).map(ccUci); const mt = G0.mt || (G0.mt = []); if (mt.length > G0.moves.length) mt.length = G0.moves.length; while (mt.length < G0.moves.length) mt.push(Date.now()); G0.ts = Date.now(); Store.saveLocal(); };
      const turn = () => game.turn();
      const sqEl = s => bd.querySelector(`[data-sq="${s}"]`);
      function kingSq(c) { const b = game.board(); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && p.type === "k" && p.color === c) return "abcdefgh"[f] + (8 - r); } }
      function draw() {
        const b = game.board(); let html = "";
        // on the bot's turn a selected piece shows its pre-move squares instead
        const targets = !sel ? [] : turn() === you ? game.moves({ square: sel, verbose: true }) : ccPreDests(game, sel).map(to => ({ to }));
        const chk = game.in_check() ? kingSq(turn()) : null;
        // the king who lost lies down: mated, resigned or out of time (fell: his color)
        let mated = null, mDelay = null;
        if (fell || chk && game.in_checkmate()) { mated = fell ? kingSq(fell) : chk; const fen = game.fen(); if (bd.dataset.mated !== fen) { bd.dataset.mated = fen; bd.dataset.matedAt = Date.now(); } const el = Date.now() - +bd.dataset.matedAt; if (el < 940) mDelay = 240 - el; }
        for (let ri = 0; ri < 8; ri++) for (let fi = 0; fi < 8; fi++) {
          const r = flip ? 7 - ri : ri, f = flip ? 7 - fi : fi, sq = "abcdefgh"[f] + (8 - r), p = b[r][f];
          const t = targets.find(m => m.to === sq);
          const cls = ["sq", (r + f) % 2 ? "d" : "l", last && (last.from === sq || last.to === sq) ? "last" : "", sel === sq ? "sel" : "", t ? "tgt" : "", t && p ? "cap" : "", hintStage && pre && pre.best.slice(0, 2) === sq ? "hint" : "", chk === sq ? "chk" : "", holding && arrows[0] && arrows[0].t === sq ? "dngr" : "", premove && (premove.from === sq || premove.to === sq) ? "pre" : ""].join(" ");
          const glyph = p ? `<span class="pc ${p.color}${mated === sq && p.type === "k" ? (mDelay != null ? ` mated anim" style="animation-delay:${mDelay}ms` : " mated") : ""}"><svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[p.color + p.type]}</svg></span>` : "";
          const cf = ri === 7 ? `<span class="coord f">${"abcdefgh"[f]}</span>` : "", cr = fi === 0 ? `<span class="coord r">${8 - r}</span>` : "";
          html += `<div class="${cls}" data-sq="${sq}" role="button" aria-label="${sq}${p ? " " + (p.color === "w" ? "white " : "black ") + CC_PN[p.type] : ""}">${glyph}${cf}${cr}</div>`;
        }
        bd.innerHTML = html; ccArrows(bd, arrows.length ? arrows : ccCheckArrows(game, turn() !== you), flip); ccNamedRings(bd, named); caps();
        if (last && last !== animLast) { animLast = last; ccMoveFx(bd, last, ctx, game, last.color === you); }
        moveList(); lastLine(); clocks(); turnTag();
      }
      function caps() {
        const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, have = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
        for (const row of game.board()) for (const p of row) if (p && p.type !== "k") have[p.color][p.type]++;
        const lostBy = (c, kinds) => [...kinds].flatMap(t => Array(Math.max(0, start[t] - have[c][t])).fill(t));
        const m = ccMat(game), diff = m.w - m.b;
        const show = (c, el) => { // the pieces this player took, in one row, closer together the more they are. None yet: which side this is
          const o = c === "w" ? "b" : "w", d = c === "w" ? diff : -diff, took = lostBy(o, "qrbnp"), rows = took.length ? [took] : [];
          $(el, stage).innerHTML = (rows.length ? `<span class="cprows">${rows.map(r => `<span class="cprow">${r.map((t, i) => `<i data-p="${o + t}"${i && r[i - 1] !== t ? ` class="nk"` : ""}><svg viewBox="0 0 45 45">${PSVG[o + t]}</svg></i>`).join("")}</span>`).join("")}</span>` : "") + (d > 0 ? `<em>+${d}</em>` : "") || (clockOn ? "" : `<b class="cpside ${c}">${c === "w" ? "White" : "Black"}<svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[c + "p"]}</svg></b>`);
        };
        show(you, "#capM"); show(them, "#capT");
      }
      function moveList() {
        const h = game.history(); let s = "";
        for (let i = 0; i < h.length; i += 2) s += `<span><em>${i / 2 + 1}.</em>${[h[i], h[i + 1]].map((m, k) => m ? `<i${i + k === h.length - 1 ? ` class="now"` : ""}>${m}</i>` : "").join(" ")}</span>`;
        const el = $("#ccmv", stage); el.innerHTML = s; el.classList.toggle("none", !h.length); lastMoves(el);
      }
      // whose move it is, said beside that player (with a clock, the running clock says it)
      function turnTag() { const t = over || clockOn || holding ? "" : turn(); $("#trM", stage).textContent = t === you ? game.in_check() ? "You're in check" : "Your move" : ""; $("#trM", stage).classList.toggle("chk", t === you && game.in_check()); $("#trT", stage).textContent = t === them ? "Thinking" : ""; }
      function clocks() {
        if (!live() || !$("#clkT", stage) || window.__ccPlay !== G0) return;
        if (!clockOn) { $("#clkT", stage).hidden = $("#clkM", stage).hidden = true; return; }
        const f = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return s < 20 ? (ms / 1000).toFixed(1) : fmtTime(s); };
        const T = $("#clkT", stage), M = $("#clkM", stage);
        T.textContent = f(G0.clock[them]); M.textContent = f(G0.clock[you]);
        T.classList.toggle("on", turn() === them && !over); M.classList.toggle("on", turn() === you && !over);
        M.classList.toggle("low", G0.clock[you] < 20000);
      }
      // run the clock up to now. The bot's clock only counts time the app was awake: a phone that slept on its turn
      // shouldn't make it run out (v175). Yours counts all of it, as the resume note says.
      function tick() {
        if (!clockOn || window.__ccPlay !== G0 || !live() || !$("#clkT", stage)) return;
        const now = Date.now(), gap = now - lastTick, dt = turn() === them ? Math.min(gap, 2000) : gap; lastTick = now;
        if (over || pending || !G0.moves.length && turn() === "w" && you === "w") { clocks(); return; } // clock starts after White's first move
        G0.clock[turn()] -= dt; G0.ts = now; clocks(); // ts: resuming a ranked game only charges time not counted yet (v178)
        if (G0.clock[turn()] <= 0) flagged(turn());
      }
      if (clockOn) ctx.iv(tick, 100);
      function evbar(scoreYou) { // scoreYou: centipawns from your side
        const p = ccWin(ccCp(scoreYou)), w = p + "%", i = $("#ccev i", stage); i.style.height = game.history().length ? w : "50%"; // nobody has moved: even
      }

      // ---------- coach: analyse your position in the background ----------
      function analyseMine() {
        const fen = game.fen(), q = { op: "think", an: true, fen, hist: hist(), ms: 700, depth: 14 };
        pre = null; hintStage = 0;
        // r.fen says which position r is about: after a quick move it is still right for the move just played, but not for the board now
        preP = Eng.run(q, 1).then(r => { if (!r) return null; r.fen = fen; if (game.fen() === fen) { pre = r; evbar(r.score); } return r; }).catch(() => null);
        return preP;
      }
      // the score of the position on the board now, from your side, or null when there's none. If a move is made meanwhile, it looks again.
      async function scoreNow() {
        for (let i = 0; i < 3 && live() && !over; i++) {
          const fen = game.fen(), mine = turn() === you; let r = mine ? await preP : null;
          if (!r || r.fen !== fen) r = await Eng.run({ op: "think", an: true, fen, hist: hist(), ms: 450, depth: 12 }, 1).catch(() => null);
          if (game.fen() === fen) return r ? (mine ? r.score : -r.score) : null;
        }
        return null;
      }
      async function nudge() {
        if (!G0.watch) return;
        const r = await preP; if (!r || !live() || over || r.fen !== game.fen()) return;
        if (lastEval != null && ccWin(ccCp(r.score)) - ccWin(ccCp(lastEval)) >= 22 && !ccMate(-r.score)) {
          const ch0 = ccChance(r.fen, r, ccLastCap(game)), ch = ch0 && ch0.k === "back" ? null : ch0, B = esc(bot.name), f = r.fen;
          G0.nudged = r.fen;
          say(!ch ? cxPick(f, [`${B}'s last move was a mistake. Something good is there for you. Look at checks, captures and threats.`, `That was a slip by ${B}. Take your time and find the punishment.`])
            : ch.k === "mate" ? (ch.n <= 1 ? `${B} just allowed checkmate in one. Look at every check.` : `You can force checkmate. Start with the checks.`)
            : ch.k === "fork" ? cxPick(f, [`${B}'s last move lets one of your pieces attack two things at once.`, `There's a double attack here. Look for a square where one piece attacks two things.`])
            : ch.k === "pin" ? `${B}'s pieces are lined up. One of them can be trapped in front of a bigger one.`
            : ch.k === "skewer" ? `Two of ${B}'s pieces sit on one line. Attack the front one and win the one behind.`
            : ch.k === "disc" ? `Move one of your pieces out of the way and the piece behind it attacks. Look for it.`
            : ch.k === "loose" ? cxPick(f, [`${B} left a ${CC_PN[ch.p]} without enough protection.`, `${B}'s ${CC_PN[ch.p]} isn't guarded. Can you take it safely?`])
            : `${B}'s last move was a mistake. You can win material here. Look at checks, captures and threats.`);
        }
      }
      // ---------- your move ----------
      ccDrag(bd, () => sel);
      bd.onclick = e => {
        if (over) return;
        const el = e.target.closest("[data-sq]"); if (!el) return;
        if (turn() !== you) { if (holding) ccPlayOut(bd, arrows[0].f, arrows[0].t); else preTap(el.dataset.sq); return; }
        if (locked) return;
        const sq = ccCastle(game, sel, el.dataset.sq), p = game.get(sq);
        if (sel) {
          const mv = game.moves({ square: sel, verbose: true }).filter(m => m.to === sq);
          if (mv.length) { if (mv[0].promotion) promo(sel, sq); else userMove(sel, sq); return; }
        }
        sel = p && p.color === you ? (sel === sq ? null : sq) : null; if (sel) SFX.p("mate.select"); draw();
      };
      // pre-move: pick a piece and a square while the bot thinks; it plays the moment the bot has moved, if it's still legal
      function preTap(sq) {
        const p = game.get(sq);
        if (sel && sel !== sq && ccPreDests(game, sel).includes(sq)) { premove = { from: sel, to: sq }; sel = null; SFX.p("mate.select"); draw(); return; }
        premove = null; sel = p && p.color === you && sel !== sq ? sq : null; if (sel) SFX.p("mate.select"); draw();
      }
      function playPremove() {
        const pm = premove; premove = null; if (!pm) return false;
        const mv = game.moves({ square: pm.from, verbose: true }).find(m => m.to === pm.to);
        if (!mv) { draw(); return false; }
        sel = null; userMove(pm.from, pm.to, mv.promotion ? "q" : undefined); return true;
      }
      function promo(from, to) {
        const pp = $("#ccpromo", stage); pp.hidden = false;
        pp.innerHTML = ["q", "r", "b", "n"].map(t => `<button data-pr="${t}" aria-label="${CC_PN[t]}"><svg viewBox="0 0 45 45">${PSVG[you + t]}</svg></button>`).join("");
        pp.onclick = e => { const b = e.target.closest("[data-pr]"); pp.hidden = true; if (b) userMove(from, to, b.dataset.pr); else { sel = null; draw(); } };
      }
      async function userMove(from, to, pr) {
        const before = game.fen(), m = game.move({ from, to, promotion: pr || "q" }); if (!m) return;
        sel = null; last = m; arrows = []; hintStage = 0; fens.push(game.fen()); let praise = ""; say(""); // what he said was about the move before
        if (clockOn && G0.moves.length) G0.clock[you] += G0.clock.inc; save(); draw();
        if (checkEnd()) return;
        locked = true; const my = ++step, moved = () => !live() || over || step !== my; // moved: this move was taken back meanwhile
        if (G0.watch) {
          const p0 = await Promise.race([preP, new Promise(r => setTimeout(() => r(null), SFE.ok ? 1500 : 5000))]); // the engine needs longer the first time
          if (moved()) return;
          const u = ccUci(m); lastEval = null;
          if (p0 && p0.fen === before && u !== p0.best) {
            pending = true;
            let r2 = null; try { r2 = await Eng.run({ op: "think", an: true, fen: game.fen(), hist: hist(), ms: 450, depth: 12 }, 1); } catch (e) {}
            if (moved()) return;
            pending = false; lastTick = Date.now();
            if (r2) {
              const after = -r2.score, drop = ccWin(ccCp(p0.score)) - ccWin(ccCp(after));
              lastEval = after; evbar(after);
              if (drop >= 18 && ccWin(ccCp(after)) < 62 && !ccMate(p0.score) || (ccMate(r2.score) && r2.score > 0 && !(ccMate(p0.score) && p0.score < 0))) {
                const why = await ccWhy(before, u, r2, p0, bot.name, ccLastCap(game, 1));
                if (moved()) return;
                pending = true; holding = true; G0.saves = (G0.saves || 0) + 1; G0.hold = true; Store.saveLocal();
                arrows = [{ f: r2.pv[0].slice(0, 2), t: r2.pv[0].slice(2, 4), c: "var(--bad)" }]; draw();
                say(`<b>Hold on.</b> ${why} Want to take it back?`, `<button class="btn pri" data-c="undo">Take it back</button><button class="btn" data-c="keep">Play it anyway</button>`, true); ccPlayOut(bd, arrows[0].f, arrows[0].t);
                act.onclick = e => {
                  const c = e.target.closest("[data-c]")?.dataset.c; if (!c) return;
                  pending = false; holding = false; delete G0.hold; lastTick = Date.now(); arrows = [];
                  if (c === "undo") { G0.takebacks = (G0.takebacks || 0) + 1; premove = null; undo1(); lastMove(); save(); locked = false; draw(); say(`Good call. Find something safer.`); pre = p0; preP = Promise.resolve(p0); return; }
                  say(""); save(); draw(); botTurn();
                };
                return;
              }
            }
          } else if (p0 && p0.fen === before) {
            lastEval = p0.score;
            const L = cxLine(before, p0.pv && p0.pv[0] === u ? p0.pv : [u], 6), mt = ccMate(p0.score) && p0.score > 0;
            if (G0.nudged === before || L.net >= 3 || mt) { const gd = ccGood(before, u, p0.pv, p0.score, { prev: ccLastCap(game, 1) }); praise = `${cxPick(before, ["You found it.", "That's the one.", "Well spotted.", "Exactly right."])} ${gd}`; }
          }
        }
        say(praise); botTurn();
      }
      // ---------- bot ----------
      async function botTurn() {
        locked = true; const P = params(); const fen = game.fen();
        const t0 = Date.now();
        $("#ccbr", stage).textContent = bot.id === "mirror" ? Math.round(P.r) : G0.botR;
        let u = null, res = null;
        const bm = ccBookMap(), nx = bm.next.get(ccKey(fen));
        if (nx && Math.random() < P.book) u = P.k ? ccRkBook(P.k, fen, nx) : pick(nx);
        if (!u) {
          const cl = clockOn ? G0.clock[them] : 1e9, ms = Math.min(P.ms, cl / 25);
          if (P.hm != null && !hmReady()) await Promise.race([hmPreload(), new Promise(r => setTimeout(r, 1500))]); // human move network (human-net/)
          const useSF = (P.sf || P.r >= CC_SF_BOTS) && await Promise.race([SFE.init(), new Promise(r => setTimeout(() => r(false), 3000))]);
          if (!live() || over || game.fen() !== fen) return;
          const ask = P.hm != null && hmReady() ? hmAsk(game, P.r, clockOn ? G0.clock : null, clockOn ? (CC_CLOCKS.find(c => c.k === G0.clock.k) || { t: 600 }).t * 1000 : 0) : null; // runs beside the engine
          const H = game.history({ verbose: true }).map(ccUci), k = Math.min(16, H.length, fens.length - 1);
          try { res = await Eng.run(useSF ? { op: "think", sf: true, fen, root: fens[fens.length - 1 - k], moves: H.slice(H.length - k), ms: Math.max(150, Math.min(ms, 2500)), sfDepth: P.sfDepth || Math.max(10, Math.min(14, Math.round(11 + (P.r - 1900) / 100))), multi: P.noise > 0 || P.k ? 4 : 1 } : ccBotQuery(P, fen, hist(), ms), 0); } catch (e) { res = null; }
          P.hmLp = ask && await Promise.race([ask, new Promise(r => setTimeout(r, 6000))]); if (!P.hmLp) P.hmNet = false;
          if (!live() || over || game.fen() !== fen) return;
          u = res ? ccChoose(res, P, game) : ccUci(pick(game.moves({ verbose: true })));
          const sc0 = res && (res.moves && res.moves.length ? res.moves[0].score : res.score); // lost bots resign like real players (bot-resign.js)
          if (sc0 != null && game.history().length >= 20 && Math.random() < ccResignChance(P.r, sc0 / (P.sf ? .65 : 1))) { finish("win", `${bot.name} resigned`); return; }
          if (res && bot.id === "mirror") { const s = res.moves ? res.moves[0].score : res.score; if (s > 350) G0.adj = Math.max((G0.adj || 0) - 80, -350); else if (s < -350) G0.adj = Math.min((G0.adj || 0) + 80, 350); }
        }
        let wait = 450 + Math.random() * 500;
        if (G0.ranked && G0.pace !== "fast" && clockOn && bot.rk) try { wait = ccRkPace(bot, { game, u, res, rem: G0.clock[them] + (Date.now() - t0), last, st: pst }); } catch (e) {}
        wait = Math.max(0, wait - (Date.now() - t0));
        ctx.t(() => {
          if (over || game.fen() !== fen) return;
          tick(); if (over) return; // settle the bot's own time before the turn changes
          const m = game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); if (!m) return;
          last = m; fens.push(game.fen());
          if (clockOn) G0.clock[them] += G0.clock.inc;
          save(); draw(); locked = false;
          if (checkEnd()) return;
          analyseMine(); if (!playPremove()) nudge();
        }, wait);
      }
      // ---------- buttons ----------
      // take one move back, and the bonus seconds it earned with it
      function undo1() { const m = game.undo(); fens.pop(); if (clockOn && m && (m.color === them || game.history().length)) G0.clock[m.color] = Math.max(1000, G0.clock[m.color] - G0.clock.inc); }
      function disarm() { resignArm = false; const b = $("[data-a=resign]", stage); if (b && b.classList.contains("arm")) { b.classList.remove("arm"); b.innerHTML = CC_IC.resign + "<span>Resign</span>"; b.setAttribute("aria-label", "Resign"); } }
      $("#ccbtns", stage).onclick = async e => {
        const a = e.target.closest("[data-a]")?.dataset.a; if (!a || over) return;
        if (a !== "resign") disarm();
        if ((a === "hint" || a === "back") && G0.ranked) return;
        if (a === "hint") {
          if (turn() !== you || locked) return;
          const r = await preP; if (!r || !live() || over || r.fen !== game.fen()) return;
          if (!hintStage) { hintStage = 1; G0.hints++; draw(); const ch = ccChance(game.fen(), r, ccLastCap(game)), sq0 = r.best.slice(0, 2), pn = CC_PN[game.get(sq0).type];
            say(`Look at your ${pn} on ${sq0}. ${!ch ? "Find its best square." : ch.k === "mate" ? "There's a checkmate." : ch.k === "fork" ? "It can attack two things at once." : ch.k === "pin" ? "It can trap a piece in front of a bigger one." : ch.k === "skewer" ? "It can attack a big piece with another one behind it." : ch.k === "disc" ? "Moving it opens a line for the piece behind it." : ch.k === "danger" ? "It's under attack." : ch.k === "back" ? "It can take back what was just captured." : ch.k === "loose" ? `It can win a loose ${CC_PN[ch.p]}.` : "It can win material."}`); SFX.p("mate.hint"); }
          else { hintStage = 2; arrows = [{ f: r.best.slice(0, 2), t: r.best.slice(2, 4), c: "var(--good)" }]; draw(); say(`Try <b>${ccSan(game.fen(), r.best)}</b>. ${await ccWhyGood(game.fen(), r, ccLastCap(game))}`); }
        }
        if (a === "back") {
          if (locked && !pending) return;
          const h = game.history().length; if (!h) return;
          const n = turn() === you ? 2 : 1; if (h < n) return;
          step++; for (let i = 0; i < n; i++) undo1();
          G0.takebacks++; delete G0.hold; lastMove(); arrows = []; premove = null; sel = null; holding = false; pending = false; locked = false; save(); draw(); say("Move taken back."); analyseMine();
        }
        if (a === "draw") {
          if (holding) return; // the coach is waiting for an answer first
          if (game.history().length - drawOffered < 10) { say(`${bot.name} just turned down a draw. Play on a bit first.`); return; }
          const sc = await scoreNow(); if (!live() || over || holding) return;
          drawOffered = game.history().length;
          if (sc != null && game.history().length >= 30 && sc >= -30 && sc < 120) finish("draw", "Draw agreed");
          else say(sc != null && sc < -30 ? `${bot.name} declines. ${bot.name} thinks they're better.` : `${bot.name} declines and wants to play on.`);
        }
        if (a === "resign") {
          if (!resignArm) { resignArm = true; const b = $("[data-a=resign]", stage); b.classList.add("arm"); b.innerHTML = CC_IC.resign + "<span>Resign?</span>"; b.setAttribute("aria-label", "Tap again to resign"); ctx.t(disarm, 3000); return; }
          finish("loss", "You resigned");
        }
      };
@include pages/games/chess-coach/play-end.js
      // start
      if (G0.ranked && G0.ts && G0.moves.length && turn() === you && G0.clock) { G0.clock[you] -= Math.max(0, Date.now() - G0.ts); G0.ts = Date.now(); }
      lastMove(); draw(); evbar(0);
      if (resignNow) { finish("loss", "You resigned"); return; }
      say(held ? "Welcome back. I took back your last move, it was a mistake. Your move." : G0.moves.length ? (game.in_check() ? "" : turn() === you ? "Welcome back. Your move." : "Welcome back.") : you === "w" ? `You're White against ${esc(bot.name)}. ${(() => { const f = focus(); return f ? tipFor(f.k) : "Good luck."; })()}` : `You're Black. ${esc(bot.name)} moves first.`);
      if (G0.ranked) say(G0.moves.length ? "Ranked game resumed. Your clock kept running while you were away." : `Ranked, 10 minutes, against ${esc(bot.name)}. No takebacks or hints. I'll watch quietly and review it with you after.`);
      if (params().hm != null) hmPreload();
      if (turn() === you) analyseMine(); else botTurn();
    }

