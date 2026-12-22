/* ABOUT THIS FILE
   The volume slider in Settings.
*/
(() => {
  /* ---------- volume slider in Settings ---------- */
  const open0 = Chrome.openSheet;
  Chrome.openSheet = function () {
    const r = open0.apply(this, arguments);
    try {
      const sh = this.els.sheet;
      const row = [...sh.querySelectorAll(".srow")].find(x => x.firstElementChild && x.firstElementChild.textContent === "Sound");
      if (row && !row.querySelector(".vol")) {
        const v = Math.round(Sound.vol() * 100), off = !Sound.on();
        row.insertAdjacentHTML("beforeend", `<label class="vol${off ? " off" : ""}"><span class="vi" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w1" d="M16.5 9a4.5 4.5 0 0 1 0 6"/><path class="w2" d="M19 6.5a8 8 0 0 1 0 11"/></svg></span><input type="range" min="0" max="100" step="1" value="${v}" aria-label="Volume" style="--v:${v}%"${off ? " disabled" : ""}><b>${v}</b></label>`);
        const inp = row.querySelector(".vol input"), out = row.querySelector(".vol b");
        const waves = n => { inp.closest(".vol").dataset.waves = n > 50 ? 2 : n > 0 ? 1 : 0; }; waves(v); // the speaker shows how loud
        let lastPrev = 0;
        inp.addEventListener("input", () => { const n = +inp.value; inp.style.setProperty("--v", n + "%"); out.textContent = n; waves(n); Sound.setVol(n / 100, false); const now = performance.now(); if (now - lastPrev > 140) { lastPrev = now; SFX.p("ui.pick"); } });
        inp.addEventListener("change", () => { Sound.setVol(+inp.value / 100, true); SFX.p("ui.vol"); });
      }
    } catch (e) {}
    return r;
  };
})();
