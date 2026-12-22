/* ABOUT THIS FILE
   Chess Coach lessons: Play it out, the fourth part of every lesson. You play a lesson position against a bot:
   find the idea in a real Lichess puzzle and then keep the win for 10 moves (or give mate when the puzzle ends in
   mate), play a hand-made drill (the basic mates, keeping a win, holding a draw), or play 10 moves on from the end
   of an opening line without falling behind. Part of coach.js: it shares that file's variables, so coach.js lists it
   instead of app.html.
*/
    /* ================= LESSONS: Play it out ================= */
    // hand-made drills (a real puzzle doesn't teach these). f = position, you're White; n = moves; t = what the coach says;
    // g = the goal: "mate" (when left out), "keep" (stay clearly winning) or "even" (hold the draw)
    const CC_LES_DRILL = {
      queenmate: { f: "8/8/8/4k3/8/8/8/4K2Q w - - 0 1", n: 20, t: "King and queen against a lone king. Checkmate within 20 moves. Push the king to the edge with your queen a knight's jump away, bring your king up, then mate. Watch out for stalemate." },
      rookmate: { f: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", n: 30, t: "King and rook against a lone king. Checkmate within 30 moves. Use the rook to cut the king off one row at a time, and bring your king up to help." },
      stalemate: { f: "7k/7p/8/8/8/8/8/K5Q1 w - - 0 1", n: 30, t: "You're a whole queen ahead, but the black king is almost out of moves. Checkmate within 30 moves, and never leave Black with nothing to play." },
      trade: { f: "r3k3/pp3ppp/8/8/8/2N5/PP3PPP/R3K3 w - - 0 1", n: 10, g: "keep", t: "You're a knight ahead. Swap the rooks if you can, keep your pawns, and hold on to your advantage for 10 moves." },
      lucena: { f: "3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1", n: 10, g: "keep", t: "Rook and pawn against rook. Build the bridge, make a queen, and be clearly winning after 10 moves." },
      perpetual: { f: "r4r1k/q4p1p/8/8/7Q/8/5PPP/6K1 w - - 0 1", n: 10, g: "even", t: "You're two rooks behind. Keep giving check until the game is a draw." },
    };
    // the bot's strength follows your ranked rating; the coach's final verdict uses full strength
    const lesBotDepth = () => Math.max(1, Math.min(12, Math.round((myElo() - 200) / 150)));
    async function lesPlayOut(id) {
      const l = ccLes(id), O = CC_LES_OPEN[id], r = lesRec(id), D0 = CC_LES_DRILL[id];
      lesMeta(); window.scrollTo(0, 0);
      // the starting position and the goal: "even" (openings, holding a draw), "mate" or "keep" (stay clearly winning)
      let fen0, pre = [], goal, N, intro, you, base = null, won = null, lineN = "", answer = null;
      if (O) {
        const li = Math.floor(Math.random() * O.lines.length), ln = lesOpLine(O, li), g = new Chess();
        ln.u.forEach(u => g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }));
        fen0 = g.fen(); you = O.side; lineN = ln.n; goal = "even"; N = 10;
        intro = `You're at the end of the line. Play 10 more moves against the bot. Pass if you haven't fallen behind by then.`;
      } else if (D0) {
        fen0 = D0.f; you = "w"; goal = D0.g || "mate"; N = D0.n; intro = D0.t;
      } else {
        const p = lesPick(id, 1, lesLevel(id) - 150)[0]; if (!p) { lesHome(id); return; }
        const g = new Chess(p.f); p.m.forEach(u => g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }));
        fen0 = p.f; pre = [p.m[0]]; answer = p.m[1]; you = new Chess(p.f).turn() === "w" ? "b" : "w";
        goal = g.in_checkmate() ? "mate" : "keep"; N = goal === "mate" ? Math.ceil(p.m.length / 2) + 4 : 10;
        intro = `A real position from a Lichess game. Use what you learned in this lesson, then ${goal === "mate" ? `give checkmate within ${N} moves` : "keep your advantage for 10 moves"} against the bot.`;
        won = g;
      }
      // how good the position is once the idea is found (or at a drill's start): the bar for "kept it"
      if (goal === "keep") base = Eng.run({ op: "think", an: true, fen: won ? won.fen() : fen0, ms: 600, depth: 14 }).then(a => a ? ccWin(ccCp(!won || won.turn() === you ? a.score : -a.score)) : 75).catch(() => 75);
      const side = you === "w" ? "White" : "Black";
      stage.innerHTML = `<div class="cc les lesq lesp">${lesTop(l, null, "play")}
        <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">Play it out${lineN ? " · " + esc(lineN) : ""} · You're ${side}</span><p id="lest">${intro}</p></div></div>
        <div class="ccbwrap"><div class="board" id="ccb"></div></div><p class="status" id="less"></p>
        <div class="lesnav"><p class="lescount" id="lesc"></p><div class="row" id="lesb"></div></div></div>`;
      const txt = $("#lest", stage), st = $("#less", stage), cnt = $("#lesc", stage), btns = $("#lesb", stage);
      const B = { bd: $("#ccb", stage), game: new Chess(fen0), flip: you === "b", you, lock: true };
      let k = 0, over = false, prev = null;
      const left = () => { cnt.textContent = goal === "mate" ? `Move ${k} of ${N} · mate to pass` : `Move ${k} of ${N}`; };
      const say = t => { txt.textContent = t; };
      btns.innerHTML = `<button class="btn" data-p="again">Start over</button>`;
      btns.onclick = e => { const a = e.target.closest("[data-p]")?.dataset.p; if (!a) return; SFX.p("mate.select"); if (a === "again") lesPlayOut(id); if (a === "home") lesHome(id); if (a === "test") lesQuiz(id, "test"); };
      stage.onclick = e => { if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); over = true; lesHome(id); } };
      // the end: pass or not, with the coach's reason
      const end = (pass, why) => {
        over = true; B.lock = true; st.className = `status ${pass ? "good" : "bad"}`; st.textContent = pass ? "Passed" : "Not this time";
        say(why); SFX.p(pass ? "mate.mate" : "mate.wrong");
        if (pass) { r.w = (r.w || 0) + 1; Store.commit(); }
        btns.innerHTML = `<button class="btn${pass ? "" : " pri"}" data-p="again">${pass ? "Play another" : "Try again"}</button><button class="btn${pass ? " pri" : ""}" data-p="home">Back to the lesson</button>`;
      };
      const think = (fen, full) => Eng.run(full ? { op: "think", an: true, fen, ms: 700, depth: 14 } : { op: "think", sf: true, fen, ms: 600, sfDepth: lesBotDepth() }).catch(() => null);
      // game over on the board?
      const settled = () => {
        const g = B.game; if (!g.game_over()) return false;
        if (g.in_checkmate()) { g.turn() === you ? end(false, "You got checkmated. Look at every check your opponent has before you move.") : end(true, k <= 1 && answer ? "Checkmate. You found it straight away." : "Checkmate. Well played."); return true; }
        end(goal === "even", g.in_stalemate() ? (goal === "even" ? "Stalemate, a draw. You held your own." : "Stalemate! The king had no legal move but wasn't in check, so it's only a draw. Always leave the king a square until the mate.") : goal === "even" ? "It's a draw. You held your own." : "It's a draw, so the win slipped away.");
        return true;
      };
      // after your 10 moves (or N for mates): ask the engine at full strength how it stands
      const judge = async () => {
        B.lock = true; st.className = "status"; st.textContent = "Checking the position…";
        const a = await think(B.game.fen(), true); if (!live() || over) return;
        const mine = a ? (B.game.turn() === you ? a.score : -a.score) : 0, w = ccWin(ccCp(mine));
        if (goal === "mate") return end(false, `${N} moves are up and there's no checkmate yet. ${D0 ? "Push the king to the edge first, then bring your own king up close." : "Look for checks first, and keep the enemy king boxed in."}`);
        if (goal === "keep") { const bar = Math.max(55, Math.min(75, (await base) - 12)); if (!live() || over) return; return w >= bar ? end(true, "You kept your advantage for 10 moves. That's how you cash in an idea.") : end(false, w >= 55 ? "You're still better, but too much of your advantage slipped away. Once you're ahead, trade pieces and keep everything guarded." : "Your advantage slipped away. Once you're ahead, slow down: guard your pieces and look at every check and capture they have."); }
        if (D0) return w >= 35 ? end(true, "You held the draw. That's half a point saved.") : end(false, "You're losing again. Look for checks the king can't get away from.");
        return w >= 35 ? end(true, w >= 60 ? "You came out of the opening ahead. Nicely played." : "You came out of the opening fine. It's still anyone's game.") : end(false, "You fell behind in these 10 moves. Look back at the lesson's plan: develop, castle, and don't leave pieces loose.");
      };
      // first = your first move, when you start: the bot hasn't thought yet, so the engine looks before and after that move
      const botTurn = async first => {
        B.lock = true; const fen = B.game.fen(), same = first ? await lesSame(first.fen, B.game) : null; if (!live() || over) return;
        const res = await think(fen); if (!live() || over) return;
        const u = res && res.best || (B.game.moves({ verbose: true })[0] || {}).from; if (!u) return settled();
        // the coach speaks up when your last move gave a lot away
        const chk = same && same.a && same.b ? { ...first, a: same.a, b: same.b } : prev && res ? { fen: prev.fen, u: prev.u, a: prev.res, b: res } : null;
        if (chk) { const was = ccWin(ccCp(chk.a.score)), now = ccWin(ccCp(-chk.b.score)); if (was - now >= 20) { const why = lesWhyBad(chk.fen, chk.u, chk); say(`${why || "That move gave a lot away."} Keep going.`); } }
        await new Promise(go => ctx.t(go, 350)); if (!live() || over) return;
        lesPlay(B, u); if (settled()) return;
        prev = res && res.pv && res.pv[1] ? { fen: B.game.fen(), res: { best: res.pv[1], pv: res.pv.slice(1), score: -res.score } } : null;
        if (k >= N) return judge();
        B.lock = false; st.className = "status"; st.textContent = "Your move";
      };
      B.onMove = m => {
        if (over) return; k++; left();
        let first = null; if (k === 1 && !prev && ccUci(m) !== answer) { B.game.undo(); first = { fen: B.game.fen(), u: ccUci(m) }; B.game.move(m); }
        if (prev) prev.u = ccUci(m); // prev.fen is the position before this move
        if (settled()) return;
        if (k >= N && goal !== "mate") { B.lock = true; return judge(); }
        botTurn(first);
      };
      lesInput(B); lesDraw(B); left();
      if (pre.length) { await lesRun(B, pre, 0, 700); if (!live() || over) return; }
      if (B.game.turn() !== you) return botTurn();
      B.lock = false; st.textContent = "Your move";
    }
