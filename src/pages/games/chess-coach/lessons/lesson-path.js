/* ABOUT THIS FILE
   Chess Coach lessons: the path by level and spaced review. The lessons screen shows Beginner, Intermediate and
   Advanced (yours marked, from your ranked rating) and each level's lessons in order. A failed test comes back
   2 days later; pass it then and it comes back once more a week later. Part of coach.js: it shares that file's
   variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: path by level + spaced review ================= */
    const lesDay = n => todayKey(new Date(Date.now() + n * 864e5));
    // after a test: a fail comes back in 2 days; passing a review pushes it out to a week, then it's done
    function lesSched(id, pass) {
      const r = lesRec(id);
      if (!pass) { r.rv = lesDay(2); r.rs = 0; return; }
      if (r.rv == null) return;
      if (!r.rs) { r.rv = lesDay(7); r.rs = 1; } else { delete r.rv; delete r.rs; }
    }
    // reviews due today or earlier, oldest first
    const lesDueList = () => CC_LES.filter(l => { const r = (C.les || {})[l.id]; return r && r.rv && dayDiff(r.rv, todayKey()) >= 0; })
      .sort((a, b) => (C.les[a.id].rv < C.les[b.id].rv ? -1 : 1));
    function lesDueRow() {
      const due = lesDueList(); if (!due.length) return "";
      const l = due[0], r = C.les[l.id], late = dayDiff(r.rv, todayKey());
      return `<button class="csrow lesdue" data-due="${l.id}"><span><b>Review due · ${esc(l.n)}</b><em>${r.rs ? "One more check to make it stick." : `You missed this test ${2 + late} days ago.`} New puzzles.</em></span><span class="v">${due.length > 1 ? `${due.length} due` : "Retake"}${CS_CHEV}</span></button>`;
    }
    // the line on a lesson's home card about its next review
    function lesDueTxt(id) {
      const r = lesRec(id); if (!r.rv) return "";
      const d = dayDiff(todayKey(), r.rv);
      return d <= 0 ? " A review of this test is due now." : ` Review in ${d} day${d === 1 ? "" : "s"}.`;
    }
    // the three levels on the course page, yours marked
    function lesPathRows() {
      const me = ccLesLvFor(myElo());
      return `<span class="cslbl cssec">Your path · ${myElo()} rating</span><div class="lespath">${CC_LES_LVS.map(v => {
        const ls = CC_LES.filter(l => ccLesLvOf(l.id) === v), n = ls.filter(l => lesDone(l.id)).length;
        return `<button class="lespv${v === me ? " me" : ""}" data-lv="${v.k}"><em>${v === me ? "Your level" : v.top < me.top ? "Below you" : "Ahead"}</em><b>${v.n}</b><span>${n}/${ls.length}</span><i style="width:${(n / ls.length * 100).toFixed(1)}%"></i></button>`;
      }).join("")}</div>`;
    }
    // the lesson after this one: the next one not passed yet on the same level's path, else the coach's pick
    function lesAfter(id) {
      const p = CC_LES_PATH[ccLesLvOf(id).k], next = p.slice(p.indexOf(id) + 1).find(x => !lesDone(x));
      return next ? ccLes(next) : (lesNext() || {}).l || null;
    }
    // one level's lessons, in the order they are best learned, numbered along the path
    function lesPath(k) {
      const v = CC_LES_LVS.find(x => x.k === k), nx = lesNext(), ls = CC_LES_PATH[k].map(ccLes), n = ls.filter(l => lesDone(l.id)).length;
      lesMeta(); window.scrollTo(0, 0);
      const rows = ls.map((l, i) => { const r = (C.les || {})[l.id] || {}; return `<button class="lesrow${nx && nx.l.id === l.id ? " next" : ""}" data-les="${l.id}"><span class="no">${String(i + 1).padStart(2, "0")}</span><span class="nm"><b>${esc(l.n)}</b><em>${esc(CC_LES_UNITS.find(u => u.id === l.u).n)}</em></span>${r.n ? `<span class="sc">${r.b || 0}/5</span>` : ""}${lesMark(l.id)}</button>`; }).join("");
      stage.innerHTML = `<div class="cc ccs les lesu"><div class="lestop"><button class="lesx" data-l="cats" aria-label="All lessons"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="lesttl"><span class="eyebrow">Path · ${n} of ${ls.length} passed</span><b>${esc(v.n)}</b></div></div>
        <p class="lesud">${esc(v.d)}</p><div class="lesrows">${rows}</div></div>`;
      stage.onclick = e => {
        if (e.target.closest("[data-l=cats]")) { SFX.p("mate.select"); lobbyL(); window.scrollTo(0, 0); return; }
        const b = e.target.closest("[data-les]"); if (b) { SFX.p("mate.select"); lesHome(b.dataset.les); }
      };
    }
