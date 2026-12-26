/* ABOUT THIS FILE
   Chess Coach lessons: Try and Test. Try gives 3 real Lichess puzzles a little below your level, with hints;
   Test gives 5 near your level with no help, and 4 right passes the lesson. Part of coach.js: it shares that
   file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: Try and Test ================= */
    // pick n puzzles near a rating, easiest first: new ones within 250 points, then the ones seen longest ago, then further away.
    // The last 5 seen come back only when nothing else is left.
    function lesPick(id, n, target) {
      const r = lesRec(id), used = r.u || [], just = used.slice(-5);
      const rank = p => { const off = Math.abs(p.r - target), ago = used.lastIndexOf(p.i); return just.includes(p.i) ? 3e6 + off : off > 250 ? 1e6 + off : ago < 0 ? off : 1e5 + ago; };
      const got = ccLesPz(id).slice().sort((a, b) => rank(a) - rank(b)).slice(0, n).sort((a, b) => a.r - b.r);
      r.u = used.filter(i => !got.some(p => p.i === i)).concat(got.map(p => p.i)).slice(-40); Store.saveLocal(); return got;
    }
    function lesQuiz(id, mode) {
      if (mode !== "test" && CC_LES_OPEN[id]) return lesOpen(id, "try", 0); // opening lessons: Try means playing the lines
      const l = ccLes(id), test = mode === "test", n = test ? 5 : 3, lvl = lesLevel(id);
      const set = lesPick(id, n, test ? lvl : lvl - 300), marks = [];
      if (!set.length) { lesHome(id); return; }
      const intro = () => {
        lesMeta(); window.scrollTo(0, 0);
        stage.innerHTML = `<div class="cc les lesq">${lesTop(l, null, mode)}
          <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">${test ? "Test" : "Try"} · ${n} puzzles${test ? ` · about ${set[2] ? set[2].r : lvl}` : ""}</span><p>${test ? `${CC_LES_OPEN[id] ? `Five real puzzles from the first ${CC_LES_OPEN[id].upto || 12} moves of games with this opening.` : "Five real puzzles near your level."} No hints this time, and one try each. Get 4 right to pass.` : `Three real puzzles from games, easiest first. Each one uses the idea from this lesson. Miss and I'll point you the right way.`}</p></div></div>
          <button class="btnC ccgo" data-q="go"><span>${test ? "Start the test" : "Start"}</span><i>→</i></button></div>`;
        stage.onclick = e => { if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); return; } if (e.target.closest("[data-q=go]")) { SFX.p("mate.select"); puzzle(0); } };
      };
      const dots = at => `<div class="lespips big" aria-label="${marks.filter(Boolean).length} right">${set.map((p, k) => `<i class="${k < marks.length ? (marks[k] ? "ok" : "no") : k === at ? "at" : ""}"></i>`).join("")}</div>`;
      function puzzle(k) {
        const p = set[k]; if (!p) return finish();
        window.scrollTo(0, 0);
        const game = new Chess(p.f), you = game.turn() === "w" ? "b" : "w", side = you === "w" ? "White" : "Black";
        stage.innerHTML = `<div class="cc les lesq">${lesTop(l, null, mode)}
          <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">${test ? "Test" : "Try"} · ${k + 1} of ${n} · Rated ${p.r}</span><p id="lest">Your opponent moves first.</p></div></div>
          <div class="ccbwrap"><div class="board" id="ccb"></div></div><p class="status" id="less"></p>
          <div class="lesnav">${dots(k)}<div class="row" id="lesb"></div></div></div>`;
        const txt = $("#lest", stage), st = $("#less", stage), btns = $("#lesb", stage);
        const B = { bd: $("#ccb", stage), game, flip: you === "b", you, lock: true };
        let at = 1, miss = 0, over = false;
        const end = ok => {
          over = true; B.lock = true; marks[k] = ok;
          $(".lespips", stage).outerHTML = dots(-1);
          btns.innerHTML = `<button class="btn pri" data-q="next">${k === n - 1 ? (test ? "See result" : "Take the test") : "Next puzzle"}</button>`;
        };
        // play the rest of the answer, with the coach saying what the key move does
        const show = async (why, keep) => {
          over = true; B.lock = true; btns.innerHTML = ""; st.className = "status"; st.textContent = why || "";
          if (!keep) { const f = game.fen(), g = lesWhyGood(f, p.m.slice(at)); txt.textContent = `${ccSan(f, p.m[at])}. ${g}`.trim(); }
          await lesRun(B, p.m.slice(at), 800, 300); if (!live()) return; if (l.end) txt.textContent = l.end; at = p.m.length; end(false);
        };
        B.onMove = async m => {
          if (over) return;
          game.undo(); const f0 = game.fen(); game.move({ from: m.from, to: m.to, promotion: m.promotion });
          if (ccUci(m) === p.m[at] || (at === p.m.length - 1 && game.in_checkmate())) {
            // right: the coach says what the move does
            const why = lesWhyGood(f0, [ccUci(m)].concat(p.m.slice(at + 1)));
            at++; if (at >= p.m.length) { SFX.p("mate.mate"); st.className = "status good"; st.textContent = miss ? "Solved" : "Correct"; txt.textContent = `${l.end || why} ${k === n - 1 ? ccVary("That's the last one.") : "On to the next."}`.trim(); return end(!test || !miss); }
            B.lock = true; st.className = "status good"; st.textContent = "Good, keep going"; txt.textContent = why || ccVary("Keep going.");
            await lesRun(B, [p.m[at]], 0, 450); at++; if (!live()) return; B.lock = false; return;
          }
          // wrong (or a different good move): ask the engine, then the coach says what it allows or misses
          B.lock = true; st.className = "status"; st.textContent = "Checking…";
          const S = await lesSame(f0, game); if (!live() || over) return;
          if (S.ok) {
            st.className = "status"; st.textContent = "Good, but there's something stronger"; txt.textContent = "That move is fine, but this puzzle has a sharper answer. Look again.";
            ctx.t(() => { if (over) return; game.undo(); B.last = null; lesDraw(B); B.lock = false; }, 900); return;
          }
          let why = lesWhyBad(f0, ccUci(m), S, p.m.slice(at));
          if (!test && why.includes(ccSan(f0, p.m[at]))) why = ""; // in Try the hints come first, so don't name the answer
          SFX.p("mate.wrong"); miss++;
          if (test) {
            const ans = ccSan(f0, p.m[at]), g = lesWhyGood(f0, p.m.slice(at));
            st.className = "status bad"; st.textContent = "Not this one"; txt.textContent = (why.includes(ans) ? `The answer was ${ans}. ${g}` : `${why} The answer was ${ans}. ${g}`).trim();
            ctx.t(() => { game.undo(); B.last = null; lesDraw(B); show("", true); }, 650); return;
          }
          st.className = "status bad"; st.textContent = "Not quite";
          txt.textContent = `${why ? why + " " : ""}${miss === 1 ? l.look : miss === 2 ? `${l.look} The piece to move is lit up.` : "Here's the arrow. Play it."}`;
          ctx.t(() => { if (over) return; game.undo(); B.last = null; B.hl = miss >= 2 ? [p.m[at].slice(0, 2)] : []; B.arrows = miss >= 3 ? lesArrows(p.m[at].slice(0, 4)) : []; lesDraw(B); B.lock = false; }, 650);
        };
        lesInput(B);
        if (!test) btns.innerHTML = `<button class="btn" data-q="show">Show me</button>`;
        btns.onclick = e => { const q = e.target.closest("[data-q]")?.dataset.q; if (q === "show" && !B.lock) { SFX.p("mate.select"); show("Here's how it goes"); } if (q === "next") { SFX.p("mate.select"); puzzle(k + 1); } };
        stage.onclick = e => { if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); } };
        lesDraw(B);
        lesRun(B, [p.m[0]], 0, 700).then(ok => { if (!ok) return; B.lock = false; const o = `Your opponent played ${B.last ? B.last.san : "first"}.`; const ask = ccVary(`Find the best move for ${side}.`); txt.textContent = `${o} ${ask} ${test ? "One try." : l.look}`; });
      }
      function finish() {
        const r = lesRec(id), right = marks.filter(Boolean).length;
        if (!test) { r.t = 1; Store.commit(); lesQuiz(id, "test"); return; }
        const pass = right >= 4, first = pass && !r.p;
        r.n = (r.n || 0) + 1; r.b = Math.max(r.b || 0, right); if (pass) r.p = 1; lesSched(id, pass); Store.commit(); lesMeta();
        const nx = lesAfter(id); // the next lesson on this level's path
        const L = 2 * Math.PI * 44, f = right / 5;
        stage.innerHTML = `<div class="cc les lesq">${lesTop(l, null, "test")}
          <div class="ccard lesres"><span class="eyebrow">Test · ${esc(l.n)}</span>
            <div class="lesring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="trk"/><circle cx="50" cy="50" r="44" class="arc${pass ? "" : " low"}" stroke-dasharray="0 ${L.toFixed(1)}" data-d="${(f * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><b>${right}<em>/5</em></b></div>
            <div class="ccbig">${pass ? (first ? "Lesson passed" : "Passed again") : "Not yet"}</div>
            <p>${pass ? (right === 5 ? "Every puzzle right." : "Four of five. That's a pass.") : `You need 4 of 5. Go back over the idea, or take the test again with new puzzles. I'll bring this test back in 2 days.`}${pass && r.rv ? ` I'll check it once more in a week.` : ""}</p>
            <div class="row">${pass ? `<button class="btn pri" data-r="play">Play it out</button>` : ""}${pass && nx ? `<button class="btn" data-r="next">Next: ${esc(nx.n)}</button>` : ""}<button class="btn${pass ? "" : " pri"}" data-r="again">${pass ? "New test" : "Try again"}</button>${pass ? "" : `<button class="btn" data-r="learn">Learn again</button>`}<button class="btn" data-r="list">${esc(CC_LES_UNITS.find(u => u.id === l.u).n)}</button></div>
          </div></div>`;
        SFX.p(pass ? "mate.mate" : "mate.wrong");
        ctx.t(() => { const a = stage.querySelector(".lesring .arc"); if (a) a.setAttribute("stroke-dasharray", a.dataset.d); }, 60);
        stage.onclick = e => {
          if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); return; }
          const a = e.target.closest("[data-r]")?.dataset.r; if (!a) return; SFX.p("mate.select");
          if (a === "next") lesHome(nx.id); if (a === "play") lesPlayOut(id); if (a === "again") lesQuiz(id, "test"); if (a === "learn") lesLearn(id, 0); if (a === "list") { lesUnit(l.u); window.scrollTo(0, 0); }
        };
      }
      intro();
    }
