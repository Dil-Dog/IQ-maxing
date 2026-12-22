/* ABOUT THIS FILE
   Today tile titles always fit.
*/
/* v95: Today tile titles always fit (Dylan 2026-11-28: "Mate Finder" ran under the red arrow, "Unscramble" off the tile).
   Words never split; a word too wide for its tile shrinks the title (narrower letters first, then down to 60% of the size); the up-next title keeps clear of the arrow. */
(() => {
  /* too wide? first a narrower cut of the letters (Archivo's width axis), then a smaller size */
  function shrink(b) {
    b.style.removeProperty("font-size"); b.style.removeProperty("font-variation-settings");
    if (!b.clientWidth) return; // not laid out as a block (yet): measuring it would shrink it to nothing
    const cs = getComputedStyle(b), room = b.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const over = () => { const r = document.createRange(); r.selectNodeContents(b); return Math.max(0, ...[...r.getClientRects()].map(x => x.width)) > room + 0.5; };
    let w = parseFloat((cs.fontVariationSettings.match(/"wdth" ([\d.]+)/) || [])[1]) || 0, fs = parseFloat(cs.fontSize); const min = fs * 0.6;
    while (w > 100 && over()) { w -= 2; b.style.setProperty("font-variation-settings", `"wdth" ${w}`, "important"); }
    while (over() && fs > min) { fs -= 0.5; b.style.setProperty("font-size", fs + "px", "important"); }
  }
  function fit() {
    document.querySelectorAll(".h2x .picks .pk").forEach(pk => {
      const b = pk.querySelector("b"); if (!b) return;
      const st = pk.querySelector(".pst");
      b.style.paddingRight = ""; if (st) st.style.paddingRight = "";
      if (pk.classList.contains("nx")) {
        const a = getComputedStyle(pk, "::after");
        if (a.content && a.content !== "none" && a.position === "absolute" && !(parseFloat(a.top) < parseFloat(a.bottom))) {
          const need = parseFloat(a.width) + parseFloat(a.right) - (parseFloat(getComputedStyle(pk).paddingRight) || 0) + 8;
          if (need > 0) { b.style.boxSizing = "border-box"; b.style.paddingRight = need + "px"; if (st) { st.style.boxSizing = "border-box"; st.style.paddingRight = need + "px"; } }
        }
      }
      shrink(b);
      const em = pk.querySelector(".pst em"); if (em) shrink(em);
    });
  }
  window.__fitPk = fit;
  const app = document.getElementById("app");
  let q = 0; const soon = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; fit(); }); };
  if (app) new MutationObserver(soon).observe(app, { childList: true });
  addEventListener("resize", soon);
  try { document.fonts.ready.then(soon); document.fonts.addEventListener("loadingdone", soon); } catch (e) {}
  soon(); setTimeout(soon, 900); // once more, in case the wide letters arrived late
})();
