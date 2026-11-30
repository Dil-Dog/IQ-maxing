/* ABOUT THIS FILE
   Chess Coach drills: positions from your own mistakes. This file continues the code from the file listed just before it in src/app.html.
*/
    /* ================= DRILLS: positions from your own mistakes ================= */
    function drill() {
      if (!C.drills.length) { lobby(); return; }
      const d = C.drills[0]; const g = new Chess(d.fen), you = g.turn(); let selq = null, tries = 0;
      stage.innerHTML = `<div class="cc cc-rev cc-step"><div class="ccard coachcard">${coachAv}<div><span class="eyebrow">Practice · ${C.drills.length} left</span><p>From one of your games. You played <b>${esc(d.san)}</b> here, which was ${d.cls === "blunder" ? "a blunder" : d.cls === "missWin" ? "a missed checkmate" : d.cls === "miss" ? "a missed tactic" : "a mistake"}. Find the best move for ${you === "w" ? "White" : "Black"}.</p></div></div>
        <div class="ccbwrap"><div class="board" id="ccb"></div></div><p class="status" id="ccds"></p><div class="row" id="ccdb"><button class="btn" data-d="show">Show me</button><button class="btn" data-d="skip">Skip</button><button class="btn" data-d="lobby">Lobby</button></div></div>`;
      const bd = $("#ccb", stage), st = $("#ccds", stage);
      const redraw = (arr = []) => ccBoard(bd, g, you === "b", null, arr, null, selq);
      redraw(); ccDrag(bd, () => selq);
      const done = solved => { const x = C.drills.shift(); if (!solved) C.drills.push(x); Store.commit(); };
      bd.onclick = async e => {
        const el = e.target.closest("[data-sq]"); if (!el) return; const sq = ccCastle(g, selq, el.dataset.sq), p = g.get(sq);
        if (selq) { const mv = g.moves({ square: selq, verbose: true }).find(m => m.to === sq); if (mv) {
          const m = g.move({ from: selq, to: sq, promotion: "q" }); selq = null; redraw(); tries++;
          let ok = ccUci(m) === d.best;
          if (!ok) { const r = await Eng.run({ op: "think", an: true, fen: g.fen(), ms: 500, depth: 12 }); ok = ccWin(ccCp(d.sc)) - ccWin(ccCp(-r.score)) < 5; }
          if (!live()) return;
          if (ok) { SFX.p("mate.mate"); st.className = "status good"; st.textContent = `${m.san}. That's it. ${ccUci(m) === d.best && d.w ? d.w : ""}`.trim(); done(true); bd.onclick = null; $("#ccdb", stage).innerHTML = `<button class="btn pri" data-d="next">${C.drills.length ? "Next position" : "Done"}</button><button class="btn" data-d="lobby">Lobby</button>`; }
          else { SFX.p("mate.wrong"); st.className = "status bad"; st.textContent = `${m.san} isn't it. Try again.`; ctx.t(() => { g.undo(); redraw(); }, 650); }
          return; } }
        selq = p && p.color === you ? (selq === sq ? null : sq) : null; redraw();
      };
      $("#ccdb", stage).onclick = e => {
        const a = e.target.closest("[data-d]")?.dataset.d; if (!a) return;
        if (a === "show") { selq = null; redraw([{ f: d.best.slice(0, 2), t: d.best.slice(2, 4), c: "var(--good)" }]); st.className = "status"; st.textContent = `Best was ${ccSan(d.fen, d.best)}. ${d.w || ""}`.trim(); done(false); bd.onclick = null; $("#ccdb", stage).innerHTML = `<button class="btn pri" data-d="next">Next position</button><button class="btn" data-d="lobby">Lobby</button>`; }
        if (a === "skip") { done(false); drill(); }
        if (a === "next") drill(); if (a === "lobby") lobby();
      };
    }
    window.IQ_cc = { C, lobby, review, newGame, drill, Eng };
    lobby();
  }
});

