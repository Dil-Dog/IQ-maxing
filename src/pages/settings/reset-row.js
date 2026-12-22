/* ABOUT THIS FILE
   Settings > Data: "Erase all progress" (v169; it used to be a small link at the bottom of the Games list).
   Tapping it opens a confirm card that says exactly what will be erased; only "Erase everything" erases.
*/
(() => {
  const WHERE = window.IQM_HOME ? "on this phone" : "on this phone and in your account";
  const erase = () => {
    const d = Store.data; d.stats = {}; d.modes = {}; d.chess = { rating: 1000, seen: [] }; d.coach = {}; d.days = []; d.act = {}; d.levels = {}; d.trials = {}; d.epoch = Date.now(); // epoch: merge.js never brings older rounds back
    Store.commit();
  };
  const ask = () => {
    const rounds = Object.values(S().stats || {}).reduce((a, s) => a + (s.plays || 0), 0), days = daysPlayed();
    const box = document.createElement("div"); box.className = "rstask"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    box.innerHTML = `<div class="rstcard"><h3>Erase all progress?</h3>
      <p>This deletes ${rounds} round${rounds === 1 ? "" : "s"}, ${days} day${days === 1 ? "" : "s"} played, your puzzle and chess ratings and your Trial progress, ${WHERE}. It can't be undone.</p>
      <p class="rsttip">Save a backup first if you might want it back.</p>
      <div class="rstkeys"><button type="button" data-rst="no">Cancel</button><button type="button" class="rstyes" data-rst="yes">Erase everything</button></div></div>`;
    const close = () => { removeEventListener("keydown", esc, true); box.remove(); };
    const esc = e => {
      if (!box.isConnected) { close(); return; } // the card went away with its screen
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      if (e.key === "Tab") { e.preventDefault(); const k = [...box.querySelectorAll("button")], i = k.indexOf(document.activeElement); k[i === 0 ? 1 : 0].focus(); } // the keyboard stays on the card
    };
    addEventListener("keydown", esc, true);
    box.addEventListener("click", e => {
      const b = e.target.closest("[data-rst]"); if (!b && e.target !== box) return;
      if (b && b.dataset.rst === "yes") { erase(); close(); Chrome.closeSheet(); App.route(); return; }
      close();
    });
    document.body.appendChild(box); box.querySelector('[data-rst="no"]').focus({ preventScroll: true });
  };
  const o = Chrome.openSheet;
  Chrome.openSheet = function () {
    const r = o.apply(this, arguments);
    try {
      const bk = this.els.sheet.querySelector("#bk"); if (!bk || this.els.sheet.querySelector("#rstrow")) return r;
      bk.insertAdjacentHTML("afterend", `<div class="srow" id="rstrow"><span>Reset</span><div class="bkrow"><button type="button" data-rst-open="1">Erase all progress…</button></div><small>Erases every score, rating, day played and Trial, ${window.IQM_HOME ? "on this phone" : "here and in your account"}.</small></div>`);
      this.els.sheet.querySelector("[data-rst-open]").addEventListener("click", ev => { ev.stopPropagation(); ask(); });
    } catch (e) {}
    return r;
  };
})();
