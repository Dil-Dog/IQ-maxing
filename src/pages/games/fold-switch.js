/* ABOUT THIS FILE
   The size or difficulty switch above a game folds away with your first move and gives its height to the game.
   What is left is a small word on the readout line ("Easy"); tap it and the switch is back. A new round opens it again (router.js).
   Listed by readouts.js. Looks: themes/lab/screens/round-chrome.css.
*/
const SwitchFold = {
  // move everything in the stage to its new place softly: what sits on the bottom edge does not move at all
  slide(change) {
    const st = $("#stage"), kids = st ? [...st.children] : [], was = kids.map(e => e.getBoundingClientRect().top); change();
    kids.forEach((e, i) => { const d = was[i] - e.getBoundingClientRect().top; if (Math.abs(d) > 1 && !e.getAnimations().length) FX.a(e, [{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 220 }); });
  },
  // Pairs, and on a tall phone the logic games, have all the room they can use: their switch stays and only goes quiet, so nothing moves under your finger
  open() { const w = $(".gwrap"), l = $(".mlab"); if (l) l.remove(); if (w) w.classList.remove("going", "still"); },
  fold() {
    const w = $(".gwrap"), on = w && $('.modes .mode[aria-pressed="true"]', w);
    if (!on || innerWidth > 699 || w.classList.contains("going") || $(".stage .cc, .panel.result", w)) return;
    if ($("#stage>.pairs") || innerHeight > 779 && $("#stage>:is(.lgrail,.sd)")) { w.classList.add("still"); return; }
    const b = document.createElement("button"); b.className = "mlab"; b.setAttribute("aria-label", on.textContent + ". Change it");
    b.innerHTML = on.textContent + '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3"/></svg>'; b.onclick = () => this.slide(() => this.open());
    this.slide(() => { w.classList.add("going"); $(".gbar", w).appendChild(b); this.place(); });
    const m = $("#gmeta"); if (m && !m._mlab) { m._mlab = 1; new MutationObserver(() => this.place()).observe(m, { childList: true }); }
  },
  // just left of the best score, or on the right edge when there is none
  place() { const b = $(".mlab"), c = $$("#gmeta .chip").pop(); if (b) b.style.right = (c && c.offsetWidth ? c.offsetWidth + 12 : 0) + "px"; const l = $("#stage>.status"); if (l) LiveLine.room(l); }
};
["click", "input"].forEach(ev => document.addEventListener(ev, e => {
  if (e.target.closest && e.target.closest("#stage") && (ev === "input" || e.target.closest("button,[role=button],[data-i],[data-k],.sq,.cell"))) setTimeout(() => SwitchFold.fold(), 0);
}, true));
