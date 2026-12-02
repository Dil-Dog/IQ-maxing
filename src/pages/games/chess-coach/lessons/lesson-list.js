/* ABOUT THIS FILE
   Chess Coach lessons: the course page (the "Lessons" switch in the lobby: categories), one category's lessons,
   and each lesson's home card.
   Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: course list ================= */
    // saved per lesson in C.les[id]: s = Learn finished, t = Try finished, p = test passed, b = best test score, n = tests taken, u = puzzles used
    const lesRec = id => { const L = C.les || (C.les = {}); return L[id] || (L[id] = {}); };
    const lesDone = id => !!(C.les && C.les[id] && C.les[id].p);
    const lesPassed = () => CC_LES.filter(l => lesDone(l.id)).length;
    // the coach's pick: a lesson about what your own games keep getting wrong, else the next one in the course
    const CC_LES_FOCUS = { hang: ["hanging", "trapped"], tactic: ["fork", "pin", "skewer", "discovered"], king: ["backrank", "defense"], opening: ["opening", "castle"], endgame: ["kpawn", "opposition", "rook"], calc: ["mate2", "zwischen", "mate3"] };
    function lesNext() {
      const f = focus(), want = f && (CC_LES_FOCUS[f.k] || []).find(id => !lesDone(id));
      if (want) return { l: ccLes(want), why: f };
      const l = CC_LES.find(x => !lesDone(x.id)); return l ? { l } : null;
    }
    const lesMark = id => {
      const r = (C.les || {})[id] || {};
      if (r.p) return `<span class="lesmk done" aria-label="Passed"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.4l3 3 6-6.6"/></svg></span>`;
      if (r.s || r.n) return `<span class="lesmk half" aria-label="Started"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 2.5a9.5 9.5 0 0 1 0 19z"/></svg></span>`;
      return `<span class="lesmk" aria-label="Not started"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/></svg></span>`;
    };
    const lesNo = id => String(CC_LES.findIndex(l => l.id === id) + 1).padStart(2, "0");
    const lesMeta = () => ctx.meta(`<span class="chip">Lessons</span><span class="chip">Passed <b>${lesPassed()}/${CC_LES.length}</b></span>`);
    function lobbyL() {
      lesMeta(); const nx = lesNext(), done = lesPassed();
      const coach = nx ? (nx.why ? `Your recent games keep coming back to <b>${esc(nx.why.n.toLowerCase())}</b>. The <b>${esc(nx.l.n)}</b> lesson trains exactly that.` : done ? `Next up: <b>${esc(nx.l.n)}</b>. ${esc(nx.l.d)}` : `Each lesson teaches one idea on the board, lets you try it with help, then tests you on five real puzzles near your level. Start with <b>${esc(nx.l.n)}</b>, or pick any lesson below.`)
        : `You've passed every lesson. Retake any test to sharpen up, or put it all to work in a ranked game.`;
      // the categories: tap one to see its lessons
      const cats = CC_LES_UNITS.map(u => {
        const ls = CC_LES.filter(l => l.u === u.id), n = ls.filter(l => lesDone(l.id)).length, has = nx && nx.l.u === u.id;
        return `<button class="lescat${has ? " next" : ""}" data-lcat="${u.id}"><span class="nm"><b>${esc(u.n)}</b><em>${esc(u.d)}</em></span><span class="ct"><span class="cnt">${n}/${ls.length}</span><span class="lesbarfill" aria-hidden="true"><i style="width:${(n / ls.length * 100).toFixed(1)}%"></i></span></span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
      }).join("");
      stage.innerHTML = `<div class="cc cc-lobby lb2 les">${modeSw()}
        <div class="ccard coachcard lbcoach">${coachAv}<div><span class="eyebrow">Coach · Lessons</span><p>${coach}</p>${nx ? `<div class="row ccl"><button class="btn pri" data-les="${nx.l.id}">${lesRec(nx.l.id).s || lesRec(nx.l.id).n ? "Continue" : "Start"} ${esc(nx.l.n)}</button></div>` : ""}</div></div>
        <div class="ccard lescourse"><div class="lesch"><span class="eyebrow">Course</span><b>${done}<em>/${CC_LES.length}</em></b></div><div class="lesbarfill" role="img" aria-label="${done} of ${CC_LES.length} lessons passed"><i style="width:${(done / CC_LES.length * 100).toFixed(1)}%"></i></div></div>
        <div class="lesuh"><span class="eyebrow">Categories</span></div><div class="ccard lesrows lescats">${cats}</div></div>`;
      stage.onclick = e => {
        const md = e.target.closest("[data-mode]"); if (md) { rkMode(md.dataset.mode); return; }
        const c = e.target.closest("[data-lcat]"); if (c) { SFX.p("mate.select"); lesUnit(c.dataset.lcat); return; }
        const b = e.target.closest("[data-les]"); if (b) { SFX.p("mate.select"); lesHome(b.dataset.les); }
      };
    }
    // one category's page: its lessons, in course order
    function lesUnit(uid) {
      const u = CC_LES_UNITS.find(x => x.id === uid), nx = lesNext(), ls = CC_LES.filter(l => l.u === uid), n = ls.filter(l => lesDone(l.id)).length;
      lesMeta(); window.scrollTo(0, 0);
      const rows = ls.map(l => { const r = (C.les || {})[l.id] || {}; return `<button class="lesrow${nx && nx.l.id === l.id ? " next" : ""}" data-les="${l.id}"><span class="no">${lesNo(l.id)}</span><span class="nm"><b>${esc(l.n)}</b><em>${esc(l.d)}</em></span>${r.n ? `<span class="sc">${r.b || 0}/5</span>` : ""}${lesMark(l.id)}</button>`; }).join("");
      stage.innerHTML = `<div class="cc les lesu"><div class="lestop"><button class="lesx" data-l="cats" aria-label="All categories"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="lesttl"><span class="eyebrow">Lessons · ${n} of ${ls.length} passed</span><b>${esc(u.n)}</b></div></div>
        <p class="lesud">${esc(u.d)}</p><div class="ccard lesrows">${rows}</div></div>`;
      stage.onclick = e => {
        if (e.target.closest("[data-l=cats]")) { SFX.p("mate.select"); lobbyL(); window.scrollTo(0, 0); return; }
        const b = e.target.closest("[data-les]"); if (b) { SFX.p("mate.select"); lesHome(b.dataset.les); }
      };
    }
    // one lesson's home: what it teaches and its three parts
    function lesHome(id) {
      const l = ccLes(id), r = lesRec(id), unit = CC_LES_UNITS.find(u => u.id === l.u), O = CC_LES_OPEN[id];
      lesMeta(); window.scrollTo(0, 0);
      const part = (k, name, sub, state) => `<button class="lespart" data-go="${k}"><span class="nm"><b>${name}</b><em>${sub}</em></span><span class="st">${state}</span></button>`;
      const lvl = lesLevel();
      const startK = !r.s ? "learn" : !r.p ? (r.t ? "test" : "try") : "test";
      stage.innerHTML = `<div class="cc les lesh">${lesTop(l, unit)}
        <div class="ccard coachcard">${coachAv}<div><span class="eyebrow">Lesson ${lesNo(id)} · ${esc(unit.n)}</span><p><b>${esc(l.n)}.</b> ${esc(l.d)} ${r.p ? `You passed this lesson with ${r.b} of 5.` : r.n ? `Your best test so far: ${r.b || 0} of 5. You need 4 to pass.` : ""}</p></div></div>
        <div class="ccard lesparts">
          ${part("learn", "Learn", O ? `${O.lines.length} lines, every move explained` : `${(CC_LES_STEPS[id] || []).length} boards with the coach`, r.s ? "Done" : "")}
          ${part("try", "Try", O ? "Play the lines from memory" : "3 real puzzles, with help", r.t ? "Done" : "")}
          ${part("test", "Test", O ? `5 real puzzles from these games, near ${lvl}` : `5 real puzzles near ${lvl}, no help`, r.p ? `Passed ${r.b}/5` : r.n ? `Best ${r.b || 0}/5` : "")}
        </div>
        <button class="btnC ccgo" data-go="${startK}"><span>${startK === "learn" ? "Start learning" : startK === "try" ? "Try it" : r.p ? "Retake the test" : "Take the test"}</span><i>→</i></button>
        <p class="rknote">${O ? "Test puzzles are real positions from Lichess games that began with this opening." : `Try and Test puzzles are real positions from the Lichess puzzle database, tagged with this lesson's theme.`} Lessons don't change your rating.</p></div>`;
      stage.onclick = e => {
        if (e.target.closest("[data-l=list]")) { SFX.p("mate.select"); lesUnit(l.u); return; }
        const g = e.target.closest("[data-go]")?.dataset.go; if (!g) return; SFX.p("mate.select");
        if (g === "learn") lesLearn(id, 0); else lesQuiz(id, g);
      };
    }
    // the strip at the top of every lesson screen: back to the list, the lesson name, and the Learn / Try / Test meter
    function lesTop(l, unit, at) {
      const r = lesRec(l.id), seg = (k, name, on) => `<span class="${on ? "on" : ""}${at === k ? " at" : ""}">${name}</span>`;
      return `<div class="lestop"><button class="lesx" data-l="list" aria-label="All lessons"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="lesttl"><span class="eyebrow">${esc((unit || CC_LES_UNITS.find(u => u.id === l.u)).n)}</span><b>${esc(l.n)}</b></div>
        <div class="lesseg" aria-label="Lesson parts">${seg("learn", "Learn", r.s)}${seg("try", "Try", r.t)}${seg("test", "Test", r.p)}</div></div>`;
    }
    // puzzle level: your ranked Elo, kept inside the range the lesson's puzzles cover
    function lesLevel(id) {
      const e = myElo(); if (!id) return e;
      const pz = ccLesPz(id); if (!pz.length) return e;
      return Math.max(pz[0].r, Math.min(pz[pz.length - 1].r, e));
    }
