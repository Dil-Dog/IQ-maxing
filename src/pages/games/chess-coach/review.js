/* ABOUT THIS FILE
   Chess Coach: the after-game review. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= REVIEW ================= */
    async function review(rec) {
      meta();
      const g = new Chess(), fens = [g.fen()], sans = [], movs = rec.moves.split(" ").filter(Boolean), who = [];
      for (const u of movs) { who.push(g.turn()); const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); if (!m) break; sans.push(m.san); fens.push(g.fen()); }
      const n = sans.length, you = rec.color, bot = ccBot(rec.bot);
      let R = ccRevCache(rec.id);
      if (!R) {
        stage.innerHTML = `<div class="cc cc-rev"><div class="ccload">${coachAv}<h3>Reviewing your game</h3><p id="ccprog">Going through your game…</p><div class="timerbar"><i id="ccpb" style="width:0%"></i></div><small>Runs on your phone. No internet or Claude usage needed.</small></div></div>`;
        R = await ccAnalyse(fens, movs, you, (k, N) => { if (!live()) return; const pb = $("#ccpb", stage); if (pb) { pb.style.width = (k / N * 100) + "%"; $("#ccprog", stage).textContent = `Checking move ${Math.min(Math.ceil(k / 2), Math.ceil(n / 2))} of ${Math.ceil(n / 2)}…`; } }, live, bot.name, rec);
        if (!R || !live()) return;
        ccRevSave(rec.id, R);
        // fold results into the game record + habits + drills
        const again = rec.acc != null; // reviewed before: its mistakes are already in Practice my mistakes, or solved
        rec.acc = R.acc[you]; rec.oppAcc = R.acc[you === "w" ? "b" : "w"]; rec.tags = R.tags; rec.counts = R.counts[you]; rec.ex = R.ex;
        if (!again) R.drills.forEach(d => { if (!C.drills.some(x => x.fen === d.fen)) C.drills.unshift(Object.assign({ gid: rec.id }, d)); });
        if (C.drills.length > 40) C.drills.length = 40;
        Store.commit();
      }
      if (!live()) return;
      // which moves each side chose, scored by the human move network; cached with the review once done (v176: R.grm; the old R.grn came from the six old networks)
      if (R.grm === undefined) ccGrNetScores(movs, R.cls, live).then(net => {
        if (!live()) return; delete R.grn; R.grm = net; if (net) ccRevSave(rec.id, R);
        const row = $(".ccgr", stage); if (row) { row.outerHTML = grHtml(); grCount(); }
      });
      let at = -1; // index of the move shown (-1 = start position)
      const sideName = c => c === you ? "You" : bot.name;
      // "Key moves" stops only on moves that changed something, plus the turning point (v131: no more small inaccuracies)
      const KEYSET = ["brilliant", "only", "mistake", "miss", "blunder"];
      const isKey = i => KEYSET.includes(R.cls[i]) || i === R.turn;
      const mvMark = k => ccMark(k).replace('class="ccm"', 'class="ccm mini"'); // the mark after a move in the list
      // the lesson that covers each of your mistakes, and the one for this game's opening (v150)
      const lesAt = i => who[i] === you && ["mistake", "miss", "blunder"].includes(R.cls[i]) ? ccLesFor(`${R.text[i]} ${R.why[i] || ""}`, fens[i], i, movs[i], R.best[i]) : null;
      const lesBtn = (lid, cls = "btn") => { const l = lid && ccLes(lid); return l ? `<button class="${cls}" data-les="${lid}">Lesson: ${esc(l.n)}</button>` : ""; };
      const keys = [...Array(n).keys()].filter(isKey);
      const mvLabel = i => `${Math.floor(i / 2) + 1}${i % 2 ? "…" : "."} ${sans[i]}`;
      let keyMode = C.set.revAll ? false : true, play = null;
      const stop = () => { if (play) { play.stop = true; play = null; } };
      function dial(v, label, mine) {
        const L = 2 * Math.PI * 42, f = Math.max(0, Math.min(100, v)) / 100;
        return `<div class="ccdial${mine ? " me" : ""}"><span><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="trk"/><circle cx="50" cy="50" r="42" class="arc" stroke-dasharray="${(f * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><b data-count="${Math.round(v)}">${Math.round(v)}</b></span><em>${label}</em></div>`;
      }
      // key-move card text: your slips say what was better; the opponent's say what went wrong and whether you made them pay (v131)
      function keyTxt(i) {
        const nm = CC_CLS[R.cls[i]].n;
        if (who[i] === you || !R.text[i]) return `${nm}. Best was ${ccSanN(fens[i], R.best[i])}${R.brief && R.brief[i] ? `, which ${R.brief[i]}` : ""}.`;
        const why = ccFirst(R.text[i]), nx = R.cls[i + 1];
        const found = mvLabel(i + 1), named = why.includes(found + ".") || why.includes(found + ",");
        const after = i + 1 < n ? (["best", "only", "brilliant", "strong"].includes(nx) ? (named ? " You found it." : ` You found ${found}.`) : nx === "miss" ? " You didn't punish it." : "") : "";
        return `${nm}. ${why}${after}`;
      }
      // game rating under each dial (from this game's moves and who won, v176); the small line says how far it is from the side's rating
      function grHtml() {
        const wait = R.grm === undefined, me = you, op = you === "w" ? "b" : "w";
        const mine = rec.res === "win" ? 1 : rec.res === "loss" ? 0 : 0.5, GR = ccGameRatings(R, R.grm || null, you === "w" ? mine : 1 - mine);
        if (GR.w == null && GR.b == null) return `<p class="ccgr0">Too few moves for a game rating</p>`; // said once, not under each dial
        const cell = (side, r, whose) => {
          const v = wait ? null : GR[side], d = v != null && r ? Math.round((v - r) / 5) * 5 : null;
          return `<div><b data-count="${v || 0}">${v != null ? v : "–"}</b>${wait ? "<small>Measuring…</small>" : d != null ? `<small>${d > 0 ? d + " above" : d < 0 ? -d + " below" : "Same as"} ${whose} ${Math.round(r)}</small>` : v == null ? "<small>Too few moves</small>" : ""}</div>`;
        };
        return `<div class="ccgr">${cell(me, rec.before, "your")}<span>Game rating</span>${cell(op, rec.botR, "their")}</div>`;
      }
      const grCount = () => stage.querySelectorAll(".ccgr b[data-count]:not([data-count='0'])").forEach(b => countUp(b, +b.dataset.count, x => String(Math.round(x))));
      function summary() {
        stop(); at = -1;
        const me = you, op = you === "w" ? "b" : "w";
        const max = Math.max(1, ...CC_ORDER.map(k => Math.max(R.counts[me][k] || 0, R.counts[op][k] || 0)));
        const rows = CC_ORDER.map(k => { const a = R.counts[me][k] || 0, b = R.counts[op][k] || 0; return `<div class="ccrow${a + b ? "" : " zero"}" style="--mc:${CC_CLS[k].c}"><span class="cnt">${a}</span><i class="bar l"><b style="width:${a / max * 100}%"></b></i><span class="lb">${clsMark(k)}<em>${CC_CLS[k].n}</em></span><i class="bar r"><b style="width:${b / max * 100}%"></b></i><span class="cnt">${b}</span></div>`; }).join("");
        const keysH = R.key.map(i => `<button class="cckey" data-go="${i}" style="--mc:${CC_CLS[R.cls[i]].c}">${clsMark(R.cls[i], true)}<b>${mvLabel(i)}<em class="kw${who[i] === you ? "" : " op"}">${esc(sideName(who[i]))}</em></b><span>${keyTxt(i)}</span><i><svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></i></button>`).join("");
        const res = rec.res === "win" ? "You won" : rec.res === "loss" ? "You lost" : "Draw";
        const lesIds = [...new Set([...Array(n).keys()].map(lesAt).concat(ccLesOpening(sans, you)).filter(Boolean))].slice(0, 4);
        stage.innerHTML = `<div class="cc cc-rev cc-sum">
          <header class="rvtop"><h3>${res}</h3><p>${rec.why ? esc(rec.why) + ", " : ""}${Math.ceil(n / 2)} moves</p></header>
          <div class="rvscore"><div class="dials">${dial(R.acc[me], "You", true)}<span>Accuracy</span>${dial(R.acc[op], esc(bot.name), false)}</div>${grHtml()}</div>
          <div class="ccard coachcard lg">${coachAv}<div><p>${R.story}</p></div></div>
          <div class="rvwho"><div class="rvev"><b>Who was better</b></div>${rvGraph(R.ev, you, -1, R.cls, bot.name)}</div>
          ${keysH ? `<div class="rvsec"><h4>Moves that changed the game</h4><div class="cckeys">${keysH}</div></div>` : ""}
          ${lesIds.length ? `<div class="rvsec"><h4>Lessons for this game</h4><div class="cclesl">${lesIds.map(x => lesBtn(x, "rvlr").replace("Lesson: ", "")).join("")}</div></div>` : ""}
          <div class="rvsec"><h4>Every move, rated</h4>
          <div class="cctable"><div class="ccrow hd"><span>You</span><i></i><span></span><i></i><span>${esc(bot.name)}</span></div>${rows}</div>
          ${R.opening ? `<p class="ccopen">Opening: <b>${esc(R.opening)}</b></p>` : ""}</div>
          <div class="ccsumgo"><button class="rvk" data-x="lobby">Lobby</button><button class="rvk go" data-go="play">${keys.length ? "Play key moves" : "Step through"}${RV_IC.play}</button></div>
        </div>`;
        stage.querySelectorAll(".ccdial b").forEach(b => countUp(b, +b.dataset.count, x => String(Math.round(x)))); grCount(); rvStory(stage);
        stage.onclick = e => {
          const go = e.target.closest("[data-go]"); if (go) { if (go.dataset.go === "play") { build(); render(-1); ctx.t(() => next(), 350); } else { build(); render(+go.dataset.go); } return; }
          const gx = e.target.closest("[data-gi]"); if (gx) { build(); render(+gx.dataset.gi); return; }
          const lb = e.target.closest("[data-les]"); if (lb) { SFX.p("mate.select"); lesHome(lb.dataset.les); return; }
          if (e.target.closest("[data-x=lobby]")) lobby();
        };
      }
      // the step-through screen is built once; each move only updates it in place, so nothing flashes
      function build() {
        stage.innerHTML = `<div class="cc cc-rev cc-step">
          <div class="ccbwrap"><div class="board" id="ccb"></div></div>
          <div class="ccoach rv" id="ccrv"></div>
          <div id="ccretry"></div>
          <div class="rvev"><b id="rvwords"></b><small>Tap to jump</small><i class="${you}" aria-hidden="true"><i id="rvbar"></i></i></div>
          <div id="ccgr"></div>
          <div class="ccseg sm" role="group" aria-label="Which moves to stop on"><button data-s="keys" aria-pressed="${keyMode}">Key moves</button><button data-s="all" aria-pressed="${!keyMode}">Every move</button></div>
          <button class="rvk ls" data-s="list" aria-label="List of moves" aria-expanded="false">${CC_IC.list}</button><button class="rvk pv" data-s="prev" aria-label="Back">${CC_IC.prev}</button><button class="rvk go nx" data-s="next" id="rvnext"></button>
          <div class="rvlist" id="rvlist" hidden><div class="rvlh"><h4>Moves</h4><button class="rvk" data-s="sum">Game summary</button></div>
          <div class="ccmoves rv" id="ccml">${sans.map((s, j) => `${j % 2 === 0 ? `<em>${j / 2 + 1}.</em>` : ""}<button data-gi="${j}">${s}${isKey(j) || R.cls[j] === "inacc" ? `${mvMark(R.cls[j])}` : ""}</button>`).join("")}${n % 2 ? "<span></span>" : ""}</div></div>
        </div>`;
        stage.onclick = e => {
          const s = e.target.closest("[data-s]")?.dataset.s;
          if (s === "next") { if (play) { const t = play.to; stop(); render(t); } else next(); }
          if (s === "prev") prev();
          if (s === "sum") summary();
          rvList(stage, s === "list");
          if (s === "keys" || s === "all") { keyMode = s === "keys"; C.set.revAll = !keyMode; Store.saveLocal(); $$(".ccseg.sm button", stage).forEach(b => b.setAttribute("aria-pressed", String((b.dataset.s === "keys") === keyMode))); }
          if (s === "retry") { stop(); startRetry(); }
          if (s === "show" && stage.rvShow) stage.rvShow();
          const lb = e.target.closest("[data-les]"); if (lb) { stop(); SFX.p("mate.select"); lesHome(lb.dataset.les); return; }
          const gi = e.target.closest("[data-gi]"); if (gi) { stop(); render(+gi.dataset.gi); }
        };
      }
      function next() {
        if (at >= n - 1) { summary(); return; }
        if (!keyMode) { render(at + 1, true); return; }
        const t = keys.find(i => i > at); const to = t == null ? n - 1 : t;
        if (to === at + 1) { render(to, true); return; }
        // play quickly through the quiet moves, then stop on the one that matters
        stop(); const p = play = { to, stop: false };
        const tick = () => { if (p.stop || !live()) return; const j = at + 1; render(j, true, j < to); if (j < to) ctx.t(tick, 230); else play = null; };
        tick();
      }
      function prev() {
        stop();
        if (at < 0) { summary(); return; }
        if (!keyMode) { render(at - 1); return; }
        const t = [...keys].reverse().find(i => i < at); render(t == null ? -1 : t);
      }
      function render(i, anim, quick) {
        const bd = $("#ccb", stage); if (!bd || !$("#rvbar", stage)) return;
        const back = i < at; at = Math.max(-1, Math.min(n - 1, i)); bd.onclick = null;
        const ev = R.ev[at + 1], k = at >= 0 ? R.cls[at] : null, c = k ? CC_CLS[k] : null, uci = at >= 0 ? movs[at] : null;
        const gpos = new Chess(fens[at + 1]);
        const bestDiff = at >= 0 && R.best[at] && R.best[at] !== uci && k !== "book";
        const arrows = bestDiff && !quick ? [{ f: R.best[at].slice(0, 2), t: R.best[at].slice(2, 4), c: "var(--good)" }] : [];
        ccBoard(bd, gpos, you === "b", uci ? { from: uci.slice(0, 2), to: uci.slice(2, 4) } : null, arrows, uci && !quick ? { sq: uci.slice(2, 4), k } : null);
        if (anim && uci && !back) { ccMoveFx(bd, new Chess(fens[at]).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" }), ctx, gpos, who[at] === you); }
        $("#rvbar", stage).style.width = ccWin(ccCp(you === "w" ? ev : -ev)) + "%"; $("#rvwords", stage).textContent = rvWords(you === "w" ? ev : -ev, bot.name);
        $("#rvnext", stage).innerHTML = rvNextKey(at < 0, quick, at >= n - 1); $(".cc-step", stage).classList.remove("try");
        const rv = $("#ccrv", stage); rv.className = "ccoach rv" + (quick ? " quick" : "") + (at < 0 ? " st" : "");
        if (at < 0) rv.innerHTML = `${coachAv}<div class="ctxt"><p class="hd"><b>Starting position</b></p><p>${keys.length ? `${keys.length} move${keys.length === 1 ? "" : "s"} changed this game. Tap <svg class='plyi t' viewBox='0 0 12 12' aria-hidden='true'><path d='M3.5 2.2v7.6L10 6z' fill='currentColor'/></svg> and I'll play straight to the first one.` : "Tap <svg class='plyi t' viewBox='0 0 12 12' aria-hidden='true'><path d='M3.5 2.2v7.6L10 6z' fill='currentColor'/></svg> to go through the game."}</p></div>`;
        else if (quick) rv.innerHTML = `${clsMark(k, true)}<div class="ctxt"><p class="hd"><b>${mvLabel(at)}</b> <span>${c.n}</span><span class="who">${esc(sideName(who[at]))}</span></p><p class="dim">Playing through… tap <svg class='plyi t' viewBox='0 0 12 12' aria-hidden='true'><path d='M3.5 2.2v7.6L10 6z' fill='currentColor'/></svg> to skip ahead.</p></div>`;
        else rv.innerHTML = `${clsMark(k, true)}<div class="ctxt"><p class="hd"><b>${mvLabel(at)}</b> <span>${c.n}</span><span class="who">${esc(sideName(who[at]))}</span></p><p>${R.text[at]}</p>${bestDiff && R.line[at] ? `<p class="ln">Best line: ${R.line[at]}</p>` : ""}${lesBtn(lesAt(at), "rvles")}</div>`;
        if (!quick) { void rv.offsetWidth; rv.classList.add("in"); }
        const mine = at >= 0 && who[at] === you;
        $("#ccretry", stage).innerHTML = !quick && mine && CC_BAD.includes(k) ? `<button class="rvk out" data-s="retry">Retry<span> this move</span></button>` : "";
        $("#ccgr", stage).innerHTML = rvGraph(R.ev, you, at, R.cls, bot.name); rvFit(rv);
        $$("#ccml button", stage).forEach(b => b.classList.toggle("on", +b.dataset.gi === at));
        const on = $("#ccml button.on", stage); if (on && !quick) { const ml = $("#ccml", stage), r1 = on.getBoundingClientRect(), r2 = ml.getBoundingClientRect(); if (r2.height && (r1.top < r2.top || r1.bottom > r2.bottom)) ml.scrollTop += r1.top - r2.top - 30; }
      }
      function startRetry() {
        const gpos = new Chess(fens[at]), bd = $("#ccb", stage), idx = at; let selq = null, tries = 0;
        const rv = $("#ccrv", stage), keyRow = $("#ccretry", stage), over = () => { keyRow.innerHTML = ""; bd.onclick = null; $(".cc-step", stage).classList.remove("try"); };
        // the mark of the old move steps aside: the coach asks, then a mark for the move you try
        const mark = k => { rv.firstElementChild.outerHTML = k ? clsMark(k, true).replace(/title="[^"]*" role="img" aria-label="[^"]*"/, 'aria-hidden="true"') : coachAv; };
        mark(); $(".cc-step", stage).classList.add("try"); rv.className = "ccoach rv in"; $(".ctxt", rv).innerHTML = `<p class="hd"><b>Your move</b></p><p>You played ${sans[idx]} here. Find something better.</p>`;
        keyRow.innerHTML = `<button class="rvk out" data-s="show">Show me</button>`; rvFit(rv);
        const redraw = () => ccBoard(bd, gpos, you === "b", null, [], null, selq);
        redraw(); ccDrag(bd, () => selq);
        bd.onclick = async e => {
          const el = e.target.closest("[data-sq]"); if (!el) return; const sq = ccCastle(gpos, selq, el.dataset.sq), p = gpos.get(sq);
          if (selq) {
            const mv = gpos.moves({ square: selq, verbose: true }).find(m => m.to === sq);
            if (mv) {
              const m = gpos.move({ from: selq, to: sq, promotion: "q" }); selq = null; redraw(); tries++;
              const u = ccUci(m); let ok = u === R.best[idx];
              if (!ok) { const r = await Eng.run({ op: "think", an: true, fen: gpos.fen(), hist: fens.slice(0, idx + 1), ms: 500, depth: 12 }); const lossW = ccWin(ccCp(R.sc[idx])) - ccWin(ccCp(-r.score)); ok = lossW < 5; }
              if (!live() || at !== idx) return;
              const msg = $(".ccoach.rv .ctxt p:nth-child(2)", stage);
              const k = ok ? u === R.best[idx] ? "best" : "fine" : "miss"; mark(k);
              if (ok) { SFX.p("mate.mate"); ccBoard(bd, gpos, you === "b", { from: u.slice(0, 2), to: u.slice(2, 4) }, [], { sq: u.slice(2, 4), k }); msg.innerHTML = `<b style="color:var(--good)">That's it.</b> ${m.san} works. ${u === R.best[idx] && R.why[idx] || ""}`; over(); rvFit(rv); }
              else { SFX.p("mate.wrong"); msg.innerHTML = `${m.san} isn't better. ${tries >= 2 ? "" : "Try again."}`; rvFit(rv); if (tries >= 2) { showBest(); return; } ctx.t(() => { gpos.undo(); if (at === idx && bd.onclick) redraw(); }, 650); }
              return;
            }
          }
          selq = p && p.color === gpos.turn() ? (selq === sq ? null : sq) : null; redraw();
        };
        function showBest() { const b = R.best[idx]; ccBoard(bd, new Chess(fens[idx]), you === "b", null, [{ f: b.slice(0, 2), t: b.slice(2, 4), c: "var(--good)" }]); $(".ccoach.rv .ctxt p:nth-child(2)", stage).innerHTML = `The move was <b>${ccSan(fens[idx], b)}</b>. ${R.why[idx] || ""}`; mark(); over(); rvFit(rv); }
        stage.rvShow = showBest;
      }
      summary();
    }

