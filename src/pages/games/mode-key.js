/* ABOUT THIS FILE
   The mode key: on a phone the size or difficulty of a game is one small key at the right end of the readout line ("6×6"). Tap it and the choices drop down over the
   game, each with your best in it; nothing on the screen moves. Picking another one starts a new round. The switch itself (.modes, components/router.js) stays on
   computers and on the how-to card of a first play. Listed by readouts.js. Looks: themes/lab/screens/mode-key.css.
*/
const ModeKey = {
  // a round begins: the key names the mode it is played in
  put() {
    const w = $(".gwrap"), on = w && $('.modes .mode[aria-pressed="true"]', w); this.close(); $$(".mlab").forEach(x => x.remove()); if (!on) return;
    const b = document.createElement("button"); b.className = "mlab"; b.setAttribute("aria-label", on.textContent + ". Change it"); b.setAttribute("aria-expanded", "false");
    b.innerHTML = `<span>${on.dataset.m === "rush" ? "Rush" : on.textContent}</span><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3"/></svg>`;
    b.onclick = () => $(".mkpick") ? this.close() : this.open(); $(".gbar", w).appendChild(b); this.place();
    const m = $("#gmeta"); if (m && !m._mlab) { m._mlab = 1; new MutationObserver(() => this.place()).observe(m, { childList: true }); }
  },
  open() {
    const w = $(".gwrap"), g = App.current, all = $$(".modes .mode", w), el = document.createElement("div"); el.className = "mkwrap";
    const best = k => { if (g.id === "mate" && k === "rated") return `Rating ${Math.round(S().chess.rating)}`; const st = S().stats[statKey(g.id, k)]; return st && st.best != null ? `Best ${g.fmt(st.best)}` : "Not played yet"; };
    el.innerHTML = `<button class="mkshade" aria-label="Close" tabindex="-1"></button><div class="mkpick" role="group" aria-label="Choose what to play">${all.map(b => `<button data-mk="${b.dataset.m}" aria-pressed="${b.getAttribute("aria-pressed")}"><b>${b.textContent}</b><small>${best(b.dataset.m)}</small></button>`).join("")}</div>`;
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return; const was = b.getAttribute("aria-pressed") === "true"; this.close(); if (b.dataset.mk && !was) all.find(x => x.dataset.m === b.dataset.mk).click(); };
    w.appendChild(el); $(".mlab").setAttribute("aria-expanded", "true");
    FX.a($(".mkpick"), [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: 140 });
  },
  close() { const el = $(".mkwrap"), b = $(".mlab"); if (el) el.remove(); if (b) b.setAttribute("aria-expanded", "false"); },
  // the best score stands just left of the key
  place() { const b = $(".mlab"), w = $(".gwrap"); if (b && w) w.style.setProperty("--mkw", b.offsetWidth ? b.offsetWidth + 12 + "px" : "0px"); const l = $("#stage>.status"); if (l) LiveLine.room(l); }
};
document.addEventListener("keydown", e => { if (e.key === "Escape" && $(".mkpick")) { ModeKey.close(); $(".mlab").focus(); } });
