/* ABOUT THIS FILE
   Number Hunt: the Schulte table.
*/
/* ---------- Number Hunt (Schulte table) ---------- */
G({
  id: "schulte", name: "Number Hunt", cat: "speed", dir: "lo",
  blurb: "Tap 1 to 25 in order as fast as you can. Keep your eyes centered to train peripheral vision.",
  how: "Find and tap each number in order. Timer starts on your first tap. After three wrong taps in a row, the next number is shown.",
  fmt: s => s.toFixed(1) + "s", statLabel: "Best time",
  mount(stage, ctx) {
    const nums = shuffle([...Array(25).keys()].map(x => x + 1)); let next = 1, start = 0, wrong = 0;
    stage.innerHTML = `<div class="status" id="hs">Find 1</div><div class="sch" id="hg">${nums.map(x => `<button data-n="${x}">${x}</button>`).join("")}</div>`;
    const hs = $("#hs", stage), cue = makeCue(hs), secs = () => ((start ? performance.now() - start : 0) / 1000).toFixed(1);
    const say = () => { hs.dataset.clock = secs(); hs.innerHTML = `<span class="cq">Find ${next} · </span><b>${next - 1} of 25</b> found`; }, ticks = () => cue.foot("ticks", 25, k => k < next - 1 ? "on" : k === next - 1 ? "now" : "");
    cue("Find", 1); say(); ticks();
    $("#hg", stage).onclick = e => {
      const b = e.target.closest("[data-n]"); if (!b) return; const v = +b.dataset.n; if (v < next) return; // already found: a double tap is not a mistake
      if (v !== next) { wrong++; SFX.p("schulte.no"); FX.shake(b); b.classList.add("bad"); ctx.t(() => b.classList.remove("bad"), 250); const nb = $(`[data-n="${next}"]`, $("#hg", stage)); if (nb && wrong >= 3) { wrong = 0; nb.classList.remove("want"); void nb.offsetWidth; nb.classList.add("want"); FX.ring(nb, "#1FAA69", 1.5, 520); } return; }
      if (next === 1) { start = performance.now(); ctx.iv(() => { if (next <= 25) say(); }, 100); }
      wrong = 0; SFX.p("schulte.hit", next); FX.ring(b, "var(--red)", 1.5, 420); FX.pop(b, 0.86, 200); b.classList.add("done"); next++; ticks();
      if (next > 25) { const t = (performance.now() - start) / 1000; hs.textContent = "Done"; cue("", "All 25 found", "good"); SFX.p("schulte.done"); FX.wave($$("button", $("#hg", stage)), b, 25, FX.tint(FX.GOOD, 0.4)); ctx.t(() => ctx.done(Math.round(t * 10) / 10), FX.ok() ? 520 : 0); } else { say(); cue("Find", next); }
    };
  }
});

