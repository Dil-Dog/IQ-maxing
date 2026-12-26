/* ABOUT THIS FILE
   Chess Coach lessons: Learn and Try for the opening lessons (Openings and Counter-openings units).
   Learn walks each line one move at a time with the coach's reason for every move. Try has you play the
   lines from memory while the other side answers by itself, once your own move's note has been read. Test is the usual one in lesson-quiz.js.
   Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: openings ================= */
    // a line's moves as uci, worked out once from its plain chess notation
    function lesOpLine(O, li) {
      const ln = O.lines[li]; if (ln.u) return ln;
      const g = new Chess(); ln.u = ln.m.map(([san]) => { const m = g.move(san); return m ? m.from + m.to + (m.promotion || "") : ""; });
      return ln;
    }
    // "1. e4 e5 2. Nf3": the moves so far, the newest one marked
    const lesOpMoves = (ln, k) => ln.m.slice(0, k).map(([san], i) => `${i % 2 ? "" : `<span class="mn">${i / 2 + 1}.</span>`}<span class="${i === k - 1 ? "at" : ""}">${esc(san)}</span>`).join(" ");
    const lesOpWho = (O, i) => (i % 2 === 0) === (O.side === "w") ? "You" : "They";
    // the coach's words for one move: "You play Nf3. Hit e5." or "They castle."
    const lesOpNote = (O, ln, i) => { const [san, why] = ln.m[i], c = san.startsWith("O-O-O") ? "castle long" : san.startsWith("O-O") ? "castle" : `play ${esc(san)}`; return `<b>${lesOpWho(O, i)} ${c}.</b> ${esc(why)}`.trim(); };
    // Try: your own move's note stays up long enough to read, and to hear when the voice is on. A tap on the board moves on at once.
    function lesOpRead(B, txt, st) {
      return new Promise(res => {
        const t0 = Date.now(), read = Math.min(4500, 400 + txt.textContent.length * 32); let tap = false;
        const onTap = () => { tap = true; };
        const talking = () => Voice.on() && Sound.ac && Sound.ac.state === "running" && (VoicePlayer.loading || VoicePlayer.wait || VoicePlayer.busy());
        const look = () => {
          if (!live()) return res(false);
          const ms = Date.now() - t0;
          if (tap || (ms >= read && !talking()) || ms > 9000) { B.bd.removeEventListener("pointerdown", onTap); st.textContent = ""; return res(true); }
          if (ms > 1200) st.textContent = "Tap the board to move on";
          ctx.t(look, 90);
        };
        B.bd.addEventListener("pointerdown", onTap); ctx.t(look, 90);
      });
    }
    function lesOpen(id, mode, li = 0) {
      const l = ccLes(id), O = CC_LES_OPEN[id], ln = lesOpLine(O, li), r = lesRec(id), learn = mode === "learn";
      lesMeta(); window.scrollTo(0, 0);
      const pips = O.lines.map((x, k) => `<i class="${k < li ? "on" : k === li ? "at" : ""}"></i>`).join("");
      stage.innerHTML = `<div class="cc les lesl lesop">${lesTop(l, null, mode)}
        <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">${learn ? "Learn" : "Try"} · Line ${li + 1} of ${O.lines.length} · ${esc(ln.n)}</span><p id="lest"></p></div></div>
        <div class="ccbwrap"><div class="board" id="ccb"></div></div><p class="lesmv" id="lesm"></p><p class="status" id="less"></p>
        <div class="lesnav"><div class="lespips" aria-hidden="true">${pips}</div><div class="row" id="lesb"></div></div></div>`;
      const txt = $("#lest", stage), mv = $("#lesm", stage), st = $("#less", stage), btns = $("#lesb", stage);
      const B = { bd: $("#ccb", stage), game: new Chess(), flip: O.side === "b", you: O.side };
      const say = h => { txt.innerHTML = h; }, note = i => lesOpNote(O, ln, i);
      const last = li === O.lines.length - 1, nextLbl = last ? (learn ? "Try it" : "Take the test") : "Next line";
      const nextLine = () => { if (!last) return lesOpen(id, mode, li + 1); if (learn) { r.s = 1; Store.commit(); lesOpen(id, "try", 0); } else { r.t = 1; Store.commit(); lesQuiz(id, "test"); } };
      stage.onclick = e => { if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); } };
      lesDraw(B);
      if (learn) {
        // the walk-through: Next plays one move and the coach says why; Back steps back
        let k = 0;
        const paint = () => {
          mv.innerHTML = lesOpMoves(ln, k);
          if (!k) say(li ? `Now ${li === 1 ? "a second" : "another"} way it goes: <b>${esc(ln.n)}</b>. Tap Next move.` : `${esc(l.d)} ${O.lines.length} lines, ${O.side === "w" ? "you play White" : "you play Black"}. Tap Next move and I'll explain each one.`);
          else say(note(k - 1));
          btns.innerHTML = `${k ? `<button class="btn" data-o="back">Back</button>` : ""}${k < ln.m.length ? `<button class="btn pri" data-o="next">Next move</button>` : `<button class="btn" data-o="again">Replay</button><button class="btn pri" data-o="line">${nextLbl}</button>`}`;
        };
        const jump = n => { B.game.reset(); ln.u.slice(0, n).forEach(u => B.game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })); k = n; B.last = null; B.arrows = []; lesDraw(B); paint(); };
        paint();
        btns.onclick = e => {
          const o = e.target.closest("[data-o]")?.dataset.o; if (!o) return; SFX.p("mate.select");
          if (o === "next") { lesPlay(B, ln.u[k]); k++; paint(); }
          if (o === "back") jump(k - 1); if (o === "again") jump(0); if (o === "line") nextLine();
        };
        return;
      }
      // Try: play your side from memory; the other side answers, and the coach explains both
      let k = 0, miss = 0, misses = 0;
      const yours = i => lesOpWho(O, i) === "You";
      const prompt = () => { st.className = "status"; st.textContent = ""; B.hl = []; B.arrows = []; };
      const finish = () => {
        B.lock = true; st.className = "status good"; st.textContent = misses ? `Line done · ${misses} slip${misses > 1 ? "s" : ""}` : "Line done, no slips";
        SFX.p("mate.mate"); btns.innerHTML = `<button class="btn" data-o="redo">Play it again</button><button class="btn pri" data-o="line">${nextLbl}</button>`;
      };
      // the other side's turn: play their move from the line, then hand over
      const theirs = async () => {
        if (k >= ln.m.length) return finish();
        B.lock = true;
        if (!(await lesOpRead(B, txt, st)) || !(await lesRun(B, [ln.u[k]], 0, 80))) return; k++; mv.innerHTML = lesOpMoves(ln, k);
        say(`${note(k - 1)}${k < ln.m.length ? ` <em>Your move.</em>` : ""}`);
        if (k >= ln.m.length) return finish(); B.lock = false;
      };
      B.onMove = async m => {
        const u = ccUci(m); B.game.undo(); const f0 = B.game.fen(); B.game.move({ from: m.from, to: m.to, promotion: m.promotion });
        if (u === ln.u[k]) { k++; miss = 0; prompt(); mv.innerHTML = lesOpMoves(ln, k); say(note(k - 1)); return theirs(); }
        // not the line's move: say whether it's still a fine move, and why the line's move is better or more useful
        B.lock = true; misses++; miss++; st.className = "status"; st.textContent = "Checking…";
        const S = await lesSame(f0, B.game); if (!live()) return;
        // a small slip in the opening is only "not this line"; a real mistake gets the coach's reason
        const drop = S.a && S.b ? ccWin(ccCp(S.a.score)) - ccWin(ccCp(-S.b.score)) : 0;
        const why = S.ok || drop < 12 ? ccVary("That's playable, but it isn't the move in this line.") : lesWhyBad(f0, u, S) || ccVary("That's not the move in this line.");
        SFX.p("mate.wrong"); st.className = "status bad"; st.textContent = "Not this line's move";
        say(`${esc(why)} ${miss === 1 ? `Hint: ${/^O-O/.test(ln.m[k][0]) ? "Get your king to safety." : esc(ln.m[k][1])}` : "Here's the arrow."}`);
        ctx.t(() => { if (!live()) return; B.game.undo(); B.last = null; B.hl = [ln.u[k].slice(0, 2)]; B.arrows = miss >= 2 ? lesArrows(ln.u[k]) : []; lesDraw(B); B.lock = false; }, 700);
      };
      lesInput(B);
      const start = () => {
        B.game.reset(); B.last = null; k = 0; miss = 0; misses = 0; prompt(); lesDraw(B); mv.innerHTML = "";
        btns.innerHTML = `<button class="btn" data-o="show">Show me</button>`;
        say(`Play this line from memory: <b>${esc(ln.n)}</b>. ${O.side === "w" ? "You start" : "You're Black, so White starts"}.${li ? "" : " I'll explain each move as it happens."}`);
        if (!yours(0)) theirs(); else B.lock = false;
      };
      btns.onclick = async e => {
        const o = e.target.closest("[data-o]")?.dataset.o; if (!o) return; SFX.p("mate.select");
        if (o === "redo") start(); if (o === "line") nextLine();
        if (o === "show" && !B.lock && k < ln.m.length) { misses++; B.lock = true; prompt(); if (!(await lesRun(B, [ln.u[k]], 0, 200))) return; k++; mv.innerHTML = lesOpMoves(ln, k); say(note(k - 1)); theirs(); }
      };
      start();
    }
