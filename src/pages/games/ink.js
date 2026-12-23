/* ABOUT THIS FILE
   Ink: the Stroop color test.
*/
/* ---------- Ink (Stroop) ---------- */
G({
  id: "stroop", name: "Ink", cat: "speed", dir: "hi",
  blurb: "Name the ink color, not the word. RED written in blue is blue. Tests focus and impulse control.",
  how: "Tap the color of the letters. 45 seconds. Streaks multiply your points; a wrong answer costs a point and the streak.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const C = [["RED", "#E5242B", "#FF4A4F"], ["BLUE", "#2563EB", "#5B8DFF"], ["GREEN", "#15925A", "#2FBF7A"], ["YELLOW", "#E8B400", "#FFD23F"]];
    // where the wet ink runs down from each word: [from its left edge, how long], in letter heights
    const DRIPS = { RED: [[.1, .34], [1.02, .2]], BLUE: [[.94, .26], [2.3, .38]], GREEN: [[1.02, .36], [2.9, .2]], YELLOW: [[.36, .22], [2.02, .4]] };
    let ok = 0, bad = 0, left = 45, cur, shownAt = 0, rts = [], pts = 0;
    stage.innerHTML = `<div class="timerbar"><i id="it" style="width:100%"></i></div><div class="status" id="is"><b>0 pts</b></div><div class="plate inkbox" data-ask="Tap the color, not the word"><div class="inkword" id="iw"></div></div><div class="inkbtns" id="ib">${C.map(c => `<button data-c="${c[0]}">${c[0]}</button>`).join("")}</div>`;
    const iw = $("#iw", stage), is = $("#is", stage), combo = makeCombo(is);
    function next() { const w = pick(C); let ink = Math.random() < 0.25 ? w : pick(C.filter(c => c !== w)); cur = ink[0]; iw.innerHTML = `<span>${w[0]}${DRIPS[w[0]].map(d => `<i style="left:${d[0]}em;height:${d[1]}em"></i>`).join("")}</span>`; iw.style.setProperty("color", ink[2], "important"); FX.a(iw, [{ transform: "translateY(-12px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 170 }); shownAt = performance.now(); }
    $("#ib", stage).onclick = e => {
      const b = e.target.closest("[data-c]"); if (!b || performance.now() - shownAt < 150) return; // a double tap must not answer the next word
      if (b.dataset.c === cur) { ok++; SFX.p("stroop.ok", { c: ["RED", "BLUE", "GREEN", "YELLOW"].indexOf(b.dataset.c), n: combo.n + 1 }); pts += combo.hit(iw); rts.push(performance.now() - shownAt); } else { bad++; pts--; SFX.p("stroop.no"); combo.miss(); iw.classList.remove("flash-bad"); void iw.offsetWidth; iw.classList.add("flash-bad"); const rb = $(`[data-c="${cur}"]`, $("#ib", stage)), col = getComputedStyle(iw).color; if (rb) { rb.style.setProperty("--ic", col); rb.classList.remove("inkans"); void rb.offsetWidth; rb.classList.add("inkans"); FX.ring(rb, col, 1.2, 420); } }
      is.innerHTML = `<b>${pts} pts</b>`; next();
    };
    ctx.iv(() => { left--; roundClock(stage, left, 45); if (left <= 0) { const avg = rts.length ? Math.round(rts.reduce((a, b) => a + b) / rts.length) : 0; ctx.done(pts, `${ok} right, ${bad} wrong · best streak ${combo.best} · ${avg} ms average`); } }, 1000);
    roundClock(stage, left, 45); next();
  }
});

