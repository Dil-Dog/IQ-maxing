/* ABOUT THIS FILE
   Chess Coach lessons: Try and Test. Try gives 3 real Lichess puzzles a little below your level, with hints;
   Test gives 5 near your level with no help, and 4 right passes the lesson. Part of coach.js: it shares that
   file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: Try and Test ================= */
    // pick n puzzles nearest a rating that this player hasn't had in this lesson lately, easiest first
    function lesPick(id, n, target) {
      const r = lesRec(id), pz = ccLesPz(id); let used = r.u || [];
      let free = pz.filter(p => !used.includes(p.i)); if (free.length < n) { used = []; free = pz; }
      const got = free.slice().sort((a, b) => Math.abs(a.r - target) - Math.abs(b.r - target)).slice(0, n).sort((a, b) => a.r - b.r);
      r.u = used.concat(got.map(p => p.i)).slice(-40); Store.saveLocal(); return got;
    }
    function lesQuiz(id, mode) {
      const l = ccLes(id), test = mode === "test", n = test ? 5 : 3, lvl = lesLevel(id);
      const set = lesPick(id, n, test ? lvl : lvl - 300), marks = [];
      if (!set.length) { lesHome(id); return; }
      const intro = () => {
        lesMeta(); window.scrollTo(0, 0);
        stage.innerHTML = `<div class="cc les lesq">${lesTop(l, null, mode)}
          <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">${test ? "Test" : "Try"} · ${n} puzzles</span><p>${test ? `Five real puzzles near your level, about ${set[2] ? set[2].r : lvl}. No hints this time, and one try each. Get 4 right to pass.` : `Three real puzzles from games, a little easier than your level. Each one has a ${esc(l.n.toLowerCase())} idea in it. Miss and I'll point you the right way.`}</p></div></div>
          <button class="btnC ccgo" data-q="go"><span>${test ? "Start the test" : "Start"}</span><i>→</i></button></div>`;
        stage.onclick = e => { if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); return; } if (e.target.closest("[data-q=go]")) { SFX.p("mate.select"); puzzle(0); } };
      };
      const dots = at => `<div class="lespips big" aria-label="${marks.filter(Boolean).length} right">${set.map((p, k) => `<i class="${k < marks.length ? (marks[k] ? "ok" : "no") : k === at ? "at" : ""}"></i>`).join("")}</div>`;
      function puzzle(k) {
        const p = set[k]; if (!p) return finish();
        window.scrollTo(0, 0);
        const game = new Chess(p.f), you = game.turn() === "w" ? "b" : "w", side = you === "w" ? "White" : "Black";
        stage.innerHTML = `<div class="cc les lesq">${lesTop(l, null, mode)}
          <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">${test ? "Test" : "Try"} · ${k + 1} of ${n} · Rated ${p.r}</span><p id="lest">Your opponent moves first. Then find the best move for ${side}.</p></div></div>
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
        const show = async (why) => {
          B.lock = true; btns.innerHTML = ""; st.className = "status"; st.textContent = why || "";
          await lesRun(B, p.m.slice(at), 800, 300); if (!live()) return; end(false);
        };
        B.onMove = async m => {
          if (over) return;
          if (ccUci(m) === p.m[at] || (at === p.m.length - 1 && game.in_checkmate())) {
            at++; if (at >= p.m.length) { SFX.p("mate.mate"); st.className = "status good"; st.textContent = miss ? "Solved" : "Correct"; txt.textContent = k === n - 1 ? "That's the last one." : "Good. On to the next."; return end(!test || !miss); }
            B.lock = true; st.className = "status good"; st.textContent = "Good, keep going"; await lesRun(B, [p.m[at]], 0, 450); at++; if (!live()) return; B.lock = false; return;
          }
          SFX.p("mate.wrong"); miss++;
          if (test) {
            game.undo(); const ans = ccSan(game.fen(), p.m[at]); game.move({ from: m.from, to: m.to, promotion: m.promotion });
            st.className = "status bad"; st.textContent = "Not this one"; txt.textContent = `The answer was ${ans}.`; B.lock = true;
            ctx.t(() => { game.undo(); B.last = null; lesDraw(B); show(); }, 650); return;
          }
          st.className = "status bad"; st.textContent = "Not quite";
          txt.textContent = miss === 1 ? l.look : miss === 2 ? `${l.look} The piece to move is lit up.` : "Here's the arrow. Play it.";
          B.lock = true;
          ctx.t(() => { game.undo(); B.last = null; B.hl = miss >= 2 ? [p.m[at].slice(0, 2)] : []; B.arrows = miss >= 3 ? lesArrows(p.m[at].slice(0, 4)) : []; lesDraw(B); B.lock = false; }, 650);
        };
        lesInput(B);
        if (!test) btns.innerHTML = `<button class="btn" data-q="show">Show me</button>`;
        btns.onclick = e => { const q = e.target.closest("[data-q]")?.dataset.q; if (q === "show") { SFX.p("mate.select"); show("Here's how it goes"); } if (q === "next") { SFX.p("mate.select"); puzzle(k + 1); } };
        stage.onclick = e => { if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); } };
        lesDraw(B);
        lesRun(B, [p.m[0]], 0, 700).then(ok => { if (!ok) return; B.lock = false; txt.textContent = test ? `${side} to move. One try.` : `${side} to move. ${l.look}`; });
      }
      function finish() {
        const r = lesRec(id), right = marks.filter(Boolean).length;
        if (!test) { r.t = 1; Store.commit(); lesQuiz(id, "test"); return; }
        const pass = right >= 4, first = pass && !r.p;
        r.n = (r.n || 0) + 1; r.b = Math.max(r.b || 0, right); if (pass) r.p = 1; Store.commit(); lesMeta();
        const nx = CC_LES[CC_LES.findIndex(x => x.id === id) + 1];
        const L = 2 * Math.PI * 44, f = right / 5;
        stage.innerHTML = `<div class="cc les lesq">${lesTop(l, null, "test")}
          <div class="ccard lesres"><span class="eyebrow">Test · ${esc(l.n)}</span>
            <div class="lesring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="trk"/><circle cx="50" cy="50" r="44" class="arc${pass ? "" : " low"}" stroke-dasharray="0 ${L.toFixed(1)}" data-d="${(f * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><b>${right}<em>/5</em></b></div>
            <div class="ccbig">${pass ? (first ? "Lesson passed" : "Passed again") : "Not yet"}</div>
            <p>${pass ? (right === 5 ? "Every puzzle right." : "Four of five. That's a pass.") : `You need 4 of 5. Go back over the idea, or take the test again with new puzzles.`}</p>
            <div class="row">${pass && nx ? `<button class="btn pri" data-r="next">Next: ${esc(nx.n)}</button>` : ""}<button class="btn${pass && nx ? "" : " pri"}" data-r="again">${pass ? "New test" : "Try again"}</button>${pass ? "" : `<button class="btn" data-r="learn">Learn again</button>`}<button class="btn" data-r="list">All lessons</button></div>
          </div></div>`;
        SFX.p(pass ? "mate.mate" : "mate.wrong");
        ctx.t(() => { const a = stage.querySelector(".lesring .arc"); if (a) a.setAttribute("stroke-dasharray", a.dataset.d); }, 60);
        stage.onclick = e => {
          if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesHome(id); return; }
          const a = e.target.closest("[data-r]")?.dataset.r; if (!a) return; SFX.p("mate.select");
          if (a === "next") lesHome(nx.id); if (a === "again") lesQuiz(id, "test"); if (a === "learn") lesLearn(id, 0); if (a === "list") { lobbyL(); window.scrollTo(0, 0); }
        };
      }
      intro();
    }
