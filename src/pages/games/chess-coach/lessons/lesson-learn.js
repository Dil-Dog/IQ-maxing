/* ABOUT THIS FILE
   Chess Coach lessons: the Learn part. Steps through a lesson's teaching boards: the coach explains, moves play
   by themselves, and "Your turn" boards wait for you to find the move. Part of coach.js: it shares that file's
   variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: Learn ================= */
    function lesLearn(id, i) {
      if (CC_LES_OPEN[id]) return lesOpen(id, "learn", 0); // opening lessons have their own walk-through
      const l = ccLes(id), steps = CC_LES_STEPS[id] || [], s = steps[i];
      if (!s) { lesRec(id).s = 1; Store.commit(); lesQuiz(id, "try"); return; }
      lesMeta(); window.scrollTo(0, 0);
      const game = new Chess(s.f), flip = (s.o || (s.y ? game.turn() : "w")) === "b";
      const pips = steps.map((x, k) => `<i class="${k < i ? "on" : k === i ? "at" : ""}"></i>`).join("");
      stage.innerHTML = `<div class="cc les lesl">${lesTop(l, null, "learn")}
        <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">Learn · ${i + 1} of ${steps.length}${s.y ? " · Your turn" : ""}</span><p id="lest"></p></div></div>
        <div class="ccbwrap"><div class="board" id="ccb"></div></div><p class="status" id="less"></p>
        <div class="lesnav"><div class="lespips" aria-hidden="true">${pips}</div><div class="row" id="lesb"></div></div></div>`;
      const txt = $("#lest", stage), st = $("#less", stage), btns = $("#lesb", stage);
      const B = { bd: $("#ccb", stage), game, flip, arrows: lesArrows(s.a), hl: (s.h || "").split(" ").filter(Boolean), you: game.turn() };
      const say = t => { txt.innerHTML = esc(t).replace(/\bYour turn\b/, "<b>Your turn</b>"); };
      const nav = (extra = "") => { btns.innerHTML = `${i ? `<button class="btn" data-n="prev">Back</button>` : ""}${extra}<button class="btn pri" data-n="next">${i === steps.length - 1 ? "Try it" : "Next"}</button>`; };
      const after = () => { B.arrows = lesArrows(s.a2); B.hl = []; lesDraw(B); if (s.t2) say(s.t2); };
      lesDraw(B); say(s.t);
      if (s.m) {
        // a demonstration: the moves play by themselves, then the coach explains what happened
        const show = async () => { B.game.load(s.f); B.last = null; B.arrows = lesArrows(s.a); B.hl = (s.h || "").split(" ").filter(Boolean); lesDraw(B); say(s.t); nav(); if (await lesRun(B, s.m.split(" "), 850, 1100)) after(); nav(`<button class="btn" data-n="again">Replay</button>`); };
        show(); btns.onclick = e => { const n = e.target.closest("[data-n]")?.dataset.n; if (n === "again") { SFX.p("mate.select"); show(); } else go(n); };
      } else if (s.y) {
        // your turn: find the planned line; the replies play by themselves
        const line = s.y.split(" "), mateNow = ccMate(lesLineScore(s.f, line)); let k = 0, miss = 0, off = false; // off: the coach's box is about a move you took back
        const done = other => { B.lock = true; st.className = "status good"; st.textContent = "Well found"; SFX.p("mate.mate"); after(); if (other) say(other); nav(); };
        btns.innerHTML = `${i ? `<button class="btn" data-n="prev">Back</button>` : ""}<button class="btn" data-n="show">Show me</button>`;
        B.onMove = async m => {
          B.game.undo(); const fen0 = B.game.fen(); B.game.move(m);
          const also = !k && (s.also || "").split(" ").includes(ccUci(m)), exact = also || ccUci(m) === line[k] || (k === line.length - 1 && B.game.in_checkmate());
          if (exact) {
            // a different mate than the lesson's is right too, but the lesson's words are about its own move
            const other = ccUci(m) !== line[k] && !also ? lesWhyGood(fen0, [ccUci(m)]) : "";
            k++; if (k >= line.length) return done(other);
            B.lock = true; st.className = "status good"; st.textContent = "Good, keep going"; if (off) { off = false; say(ccVary("Keep going.")); }
            await lesRun(B, [line[k]], 0, 500); k++; B.lock = false; if (!live()) return;
            if (k >= line.length) return done(); return;
          }
          off = true; B.lock = true; st.className = "status"; st.textContent = "Checking…";
          const S = s.free ? { ok: false } : await lesSame(fen0, B.game); if (!live()) return;
          // the lesson's words are about its own move, so another good move is told so; on a mate board only mate counts
          if (S.ok && !mateNow) { st.className = "status"; st.textContent = "That works too"; say(`That works too, but try this lesson's idea. ${l.look}`); }
          else {
            // the coach says what the move allows or misses, then points back to the lesson's idea
            miss++; SFX.p("mate.wrong"); st.className = "status bad"; st.textContent = "Not quite";
            const why = S.ok ? "" : lesWhyBad(fen0, ccUci(m), S, line.slice(k));
            say(`${why ? why + " " : ""}${miss > 1 ? `${l.look} Start with the piece that's lit up.` : l.look}`);
          }
          ctx.t(() => { B.game.undo(); B.last = null; B.hl = miss > 1 ? [line[k].slice(0, 2)] : []; lesDraw(B); B.lock = false; }, 700);
        };
        lesInput(B);
        btns.onclick = async e => {
          const n = e.target.closest("[data-n]")?.dataset.n; if (n !== "show") return go(n);
          B.lock = true; btns.innerHTML = ""; await lesRun(B, line.slice(k), 900, 200); if (!live()) return;
          st.className = "status"; st.textContent = ""; after(); nav();
        };
      } else { if (s.t2) say(`${s.t} ${s.t2}`); nav(); btns.onclick = e => go(e.target.closest("[data-n]")?.dataset.n); }
      function go(n) { if (!n) return; SFX.p("mate.select"); if (n === "next") lesLearn(id, i + 1); if (n === "prev") lesLearn(id, i - 1); }
      stage.onclick = e => { if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); } };
    }
