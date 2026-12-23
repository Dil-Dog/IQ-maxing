/* ABOUT THIS FILE
   Chess Coach lessons: the course page (the "Lessons" switch in the lobby: categories), one category's lessons,
   and each lesson's home card.
   Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: course list ================= */
    // saved per lesson in C.les[id]: s = Learn finished, t = Try finished, p = test passed, b = best test score, n = tests taken, u = puzzles used,
    // w = Play it out wins, rv = day a test review is due, rs = review step (lesson-path.js)
    const lesRec = id => { const L = C.les || (C.les = {}); return L[id] || (L[id] = {}); };
    const lesDone = id => !!(C.les && C.les[id] && C.les[id].p);
    const lesPassed = () => CC_LES.filter(l => lesDone(l.id)).length;
    // the coach's pick: a lesson about what your own games keep getting wrong, else the next one in the course
    const CC_LES_FOCUS = { hang: ["hanging", "trapped"], tactic: ["fork", "pin", "skewer", "discovered"], king: ["backrank", "defense"], opening: ["opening", "castle"], endgame: ["kpawn", "opposition", "rook"], calc: ["mate2", "zwischen", "mate3"] };
    // then the next lesson on your level's path, then the levels below it, then anything left
    function lesNext() {
      const f = focus(), want = f && (CC_LES_FOCUS[f.k] || []).find(id => !lesDone(id));
      if (want) return { l: ccLes(want), why: f };
      const me = ccLesLvFor(myElo()), order = [me].concat(CC_LES_LVS.filter(v => v !== me && v.top < me.top).reverse(), CC_LES_LVS);
      for (const v of order) { const l = CC_LES.find(x => !lesDone(x.id) && ccLesLvOf(x.id) === v); if (l) return { l, lv: v }; }
      return null;
    }
    const lesMark = id => {
      const r = (C.les || {})[id] || {};
      if (r.p) return `<span class="lesmk done" aria-label="Passed"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.4l3 3 6-6.6"/></svg></span>`;
      if (r.s || r.n) return `<span class="lesmk half" aria-label="Started"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 2.5a9.5 9.5 0 0 1 0 19z"/></svg></span>`;
      return `<span class="lesmk" aria-label="Not started"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/></svg></span>`;
    };
    const lesNo = id => String(CC_LES.findIndex(l => l.id === id) + 1).padStart(2, "0");
    const lesMeta = () => ctx.meta(""); // the tabs already say where you are (design D)
    // a lesson's picture: its first teaching board, or where an opening's first line ends up
    function lesPos(id) {
      const O = CC_LES_OPEN[id];
      if (O) { try { const g = new Chess(); O.lines[0].m.forEach(m => g.move(m[0])); return g.fen(); } catch (e) { return ""; } }
      const st = CC_LES_STEPS[id]; return st && st[0] ? st[0].f : "";
    }
    // the course page (design D, 2026-12-02): the next lesson with its board, then the categories as a numbered list
    function lobbyL() {
      lesMeta(); const nx = lesNext(), done = lesPassed();
      const cats = CC_LES_UNITS.map((u, i) => {
        const ls = CC_LES.filter(l => l.u === u.id), n = ls.filter(l => lesDone(l.id)).length, has = nx && nx.l.u === u.id;
        return `<button class="lescat${has ? " next" : ""}" data-lcat="${u.id}"><span class="no">${String(i + 1).padStart(2, "0")}</span><span class="nm"><b>${esc(u.n)}</b><em>${esc(u.d)}</em></span><span class="cnt">${n}/${ls.length}</span>${CS_CHEV}</button>`;
      }).join("");
      const r = nx && lesRec(nx.l.id), unit = nx && CC_LES_UNITS.find(u => u.id === nx.l.u);
      const top = nx ? `<div class="lesnext"><div><span class="cslbl">${nx.why ? "Picked for you" : ccLesLvOf(nx.l.id).n} · ${done}/${CC_LES.length} passed</span><b class="csname">${esc(nx.l.n)}</b><p>${nx.why ? `Your recent games keep coming back to ${esc(nx.why.n.toLowerCase())}.` : esc(nx.l.d)}</p></div>${ccMiniBoard(lesPos(nx.l.id), esc(nx.l.n))}</div>
        ${csKey("next", `${r.s || r.n ? "Continue" : "Start"} lesson`, `${esc(unit.n)} · Learn · Try · Test`)}`
        : `<div class="lesnext"><div><span class="cslbl">${done} of ${CC_LES.length} passed</span><b class="csname">Every lesson passed</b><p>Retake any test to stay sharp, or put it to work in a ranked game.</p></div></div>`;
      stage.innerHTML = `<div class="cc cc-lobby ccs les">${modeSw()}${top}${lesDueRow()}${lesPathRows()}<span class="cslbl cssec">Categories</span><div class="lescats">${cats}</div></div>`;
      stage.onclick = e => {
        const md = e.target.closest("[data-mode]"); if (md) { rkMode(md.dataset.mode); return; }
        if (nx && e.target.closest("[data-a=next]")) { SFX.p("mate.select"); lesHome(nx.l.id); return; }
        const due = e.target.closest("[data-due]"); if (due) { SFX.p("mate.select"); lesQuiz(due.dataset.due, "test"); return; }
        const pv = e.target.closest("[data-lv]"); if (pv) { SFX.p("mate.select"); lesPath(pv.dataset.lv); return; }
        const c = e.target.closest("[data-lcat]"); if (c) { SFX.p("mate.select"); lesUnit(c.dataset.lcat); return; }
        const b = e.target.closest("[data-les]"); if (b) { SFX.p("mate.select"); lesHome(b.dataset.les); }
      };
    }
    // one category's page: its lessons, in course order
    function lesUnit(uid) {
      const u = CC_LES_UNITS.find(x => x.id === uid), nx = lesNext(), ls = CC_LES.filter(l => l.u === uid), n = ls.filter(l => lesDone(l.id)).length;
      const todo = ls.find(l => nx && nx.l.id === l.id) || ls.find(l => !lesDone(l.id)), rec = todo && (C.les || {})[todo.id] || {};
      lesMeta(); window.scrollTo(0, 0);
      const rows = ls.map(l => { const r = (C.les || {})[l.id] || {}; return `<button class="lesrow${todo === l ? " next" : ""}" data-les="${l.id}"><span class="no">${lesNo(l.id)}</span><span class="nm"><b>${esc(l.n)}</b><em>${esc(l.d)}</em></span>${r.n ? `<span class="sc">${r.b || 0}/5</span>` : ""}${lesMark(l.id)}</button>`; }).join("");
      stage.innerHTML = `<div class="cc ccs les lesu"><div class="lestop"><button class="lesx" data-l="cats" hidden></button><div class="lesttl"><span class="eyebrow">Lessons · ${n} of ${ls.length} passed</span><b>${esc(u.n)}</b></div></div>
        <p class="lesud">${esc(u.d)}</p>
        ${todo ? `<div class="lesnext"><div><span class="cslbl">Lesson ${lesNo(todo.id)} · ${ccLesLvOf(todo.id).n}</span><b class="csname">${esc(todo.n)}</b></div>${ccMiniBoard(lesPos(todo.id), esc(todo.n))}</div>${csKey("next", `${rec.s || rec.n ? "Continue" : "Start"} lesson`)}` : ""}<div class="lesrows">${rows}</div></div>`;
      stage.onclick = e => {
        if (e.target.closest("[data-l=cats]")) { SFX.p("mate.select"); lobbyL(); window.scrollTo(0, 0); return; }
        if (todo && e.target.closest("[data-a=next]")) { SFX.p("mate.select"); lesHome(todo.id); return; }
        const b = e.target.closest("[data-les]"); if (b) { SFX.p("mate.select"); lesHome(b.dataset.les); }
      };
    }
    // one lesson's home: what it teaches and its three parts
    function lesHome(id) {
      const l = ccLes(id), r = lesRec(id), unit = CC_LES_UNITS.find(u => u.id === l.u), O = CC_LES_OPEN[id];
      lesMeta(); window.scrollTo(0, 0);
      const part = (k, name, sub, state) => `<button class="lespart" data-go="${k}"><span class="nm"><b>${name}</b><em>${sub}</em></span><span class="st">${/^(Done|Passed|Won)/.test(state) ? LES_TICK : ""}${state}</span>${CS_CHEV}</button>`;
      const lvl = lesLevel();
      const startK = !r.s ? "learn" : !r.p ? (r.t ? "test" : "try") : !r.w ? "play" : "test";
      stage.innerHTML = `<div class="cc ccs les lesh">${lesTop(l, unit)}
        <div class="lesnext"><div><span class="cslbl">Lesson ${lesNo(id)} of ${CC_LES.length} · ${ccLesLvOf(id).n}</span><p>${esc(l.d)} ${r.p ? `You passed this lesson with ${r.b} of 5.` : r.n ? `Your best test so far: ${r.b || 0} of 5. You need 4 to pass.` : ""}${lesDueTxt(id)}</p></div>${ccMiniBoard(lesPos(id), esc(l.n))}</div>
        <div class="lesparts">
          ${part("learn", "Learn", O ? `${O.lines.length} lines, every move explained` : `${(CC_LES_STEPS[id] || []).length} boards with the coach`, r.s ? "Done" : "")}
          ${part("try", "Try", O ? "Play the lines from memory" : "3 real puzzles, with help", r.t ? "Done" : "")}
          ${part("test", "Test", O ? `5 real puzzles from the first 12 moves, near ${lvl}` : `5 real puzzles near ${lvl}, no help`, r.p ? `Passed ${r.b}/5` : r.n ? `Best ${r.b || 0}/5` : "")}
          ${part("play", "Play it out", O ? "10 more moves against a bot from the end of a line" : CC_LES_DRILL[id] ? "Give checkmate against a bot" : "Find the idea, then win it against a bot", r.w ? `Won ${r.w}` : "")}
        </div>
        ${csKey("go", startK === "learn" ? "Start learning" : startK === "try" ? "Try it" : startK === "play" ? "Play it out" : r.p ? "Retake the test" : "Take the test").replace('data-a="go"', `data-go="${startK}"`)}
        <p class="rknote">${O ? "Test puzzles are real positions from the first 12 moves of Lichess games that began with this opening, so they test the opening itself." : `Try, Test and Play it out use real positions from the Lichess puzzle database, ${l.u === "middle" ? "picked because their solution uses this lesson's idea" : "tagged with this lesson's theme"}.`} Lessons don't change your rating.</p></div>`;
      stage.onclick = e => {
        if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesUnit(l.u); return; }
        const g = e.target.closest("[data-go]")?.dataset.go; if (!g) return; SFX.p("mate.select");
        if (g === "learn") lesLearn(id, 0); else if (g === "play") lesPlayOut(id); else lesQuiz(id, g);
      };
    }
    // the top of every lesson screen: the way back, the lesson's name, and inside a lesson its step bar (lesson-frame.js)
    function lesTop(l, unit, at, pips) {
      return `<div class="lestop"><button class="lesx" data-l="list" hidden></button><div class="lesttl"><span class="eyebrow">${esc((unit || CC_LES_UNITS.find(u => u.id === l.u)).n)}</span><b>${esc(l.n)}</b></div></div>${at ? lesSteps(l.id, at, pips) : ""}`;
    }
    // puzzle level: your ranked Elo, kept inside the range the lesson's puzzles cover
    function lesLevel(id) {
      const e = myElo(); if (!id) return e;
      const pz = ccLesPz(id); if (!pz.length) return e;
      return Math.max(pz[0].r, Math.min(pz[pz.length - 1].r, e));
    }
