/* ABOUT THIS FILE
   Chess Coach drills: positions from your own mistakes. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= DRILLS: positions from your own mistakes ================= */
    function drill() {
      if (!C.drills.length) { lobby(); return; }
      const d = C.drills[0]; const g = new Chess(d.fen), you = g.turn(); let selq = null, tries = 0;
      // the move you played, small, so the card shows what to beat
      const was = new Chess(d.fen), wm = was.move(d.san);
      const pic = wm ? `<div class="drpic">${ccMiniBoard(was.fen(), `After your move ${esc(d.san)}`, [wm.from, wm.to], you === "b")}<div class="drwas"><b>${clsMark(d.cls)}${esc(d.san)}</b><span>${(CC_CLS[d.cls] || CC_CLS.mistake).n}</span></div></div>` : "";
      stage.innerHTML = `<div class="cc cc-rev cc-step cc-drill"><div class="ccbwrap"><div class="board" id="ccb"></div></div>
        <div class="ccoach rv st">${coachAv}<div class="ctxt"><p class="hd"><b>My mistakes</b><span class="who">${C.drills.length} left</span></p><p>From one of your games. You played <b>${esc(d.san)}</b> here, which was ${d.cls === "blunder" ? "a blunder" : d.cls === "missWin" ? "a missed checkmate" : d.cls === "miss" ? "a missed tactic" : "a mistake"}. Find the best move for ${you === "w" ? "White" : "Black"}.</p><p class="dim say" id="ccds"></p></div>${pic}</div>
        <div id="ccretry"><button class="rvk out" data-d="show">Show me</button></div><button class="rvk ls" data-d="lobby">Lobby</button><button class="rvk nx" data-d="skip" id="ccdn">Skip</button></div>`;
      const bd = $("#ccb", stage), st = $("#ccds", stage);
      const redraw = (arr = []) => ccBoard(bd, g, you === "b", null, arr, null, selq);
      redraw(); ccDrag(bd, () => selq);
      // the answer: what the coach asked steps back, and the wide key goes on to the next one
      const say = (t, cls = "") => { st.className = "dim say " + cls; st.textContent = t; rvFit($(".ccoach.rv", stage)); };
      const over = label => { bd.onclick = null; $(".cc-drill", stage).classList.add("done"); $("#ccretry", stage).innerHTML = ""; const k = $("#ccdn", stage); k.className = "rvk go nx"; k.dataset.d = "next"; k.innerHTML = label + (label === "Next" ? CC_IC.next : ""); };
      const done = solved => { const x = C.drills.shift(); if (!solved) C.drills.push(x); Store.commit(); };
      bd.onclick = async e => {
        const el = e.target.closest("[data-sq]"); if (!el) return; const sq = ccCastle(g, selq, el.dataset.sq), p = g.get(sq);
        if (selq) { const mv = g.moves({ square: selq, verbose: true }).find(m => m.to === sq); if (mv) {
          const m = g.move({ from: selq, to: sq, promotion: "q" }); selq = null; redraw(); tries++;
          let ok = ccUci(m) === d.best;
          if (!ok) { const r = await Eng.run({ op: "think", an: true, fen: g.fen(), ms: 500, depth: 12 }); ok = ccWin(ccCp(d.sc)) - ccWin(ccCp(-r.score)) < 5; }
          if (!live()) return;
          if (ok) { SFX.p("mate.mate"); done(true); over(C.drills.length ? "Next" : "Done"); say(`${m.san}. That's it. ${ccUci(m) === d.best && d.w ? d.w : ""}`.trim(), "good"); }
          else { SFX.p("mate.wrong"); say(`${m.san} isn't it. Try again.`, "bad"); ctx.t(() => { g.undo(); if (bd.onclick) redraw(); }, 650); }
          return; } }
        selq = p && p.color === you ? (selq === sq ? null : sq) : null; redraw();
      };
      stage.onclick = e => {
        const a = e.target.closest("[data-d]")?.dataset.d; if (!a) return;
        if (a === "show") { selq = null; redraw([{ f: d.best.slice(0, 2), t: d.best.slice(2, 4), c: "var(--good)" }]); done(false); over("Next"); say(`Best was ${ccSan(d.fen, d.best)}. ${d.w || ""}`.trim()); }
        if (a === "skip") { done(false); drill(); }
        if (a === "next") drill(); if (a === "lobby") lobby();
      };
    }
