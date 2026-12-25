/* ABOUT THIS FILE
   Today tile titles always fit.
*/
/* v95: Today tile titles always fit (Dylan 2026-11-28: "Mate Finder" ran under the red arrow, "Unscramble" off the tile).
   Words never split; a word too wide for its tile shrinks the title (narrower letters first, then down to 60% of the size); the up-next title keeps clear of the arrow.
   The names on the small tiles are one row of labels, so they all take the cut and size the longest of them needs. */
(() => {
  const fitted = new Map();
  // the fewest steps, 1 to most, that are enough: ok(k) stays true once it is
  const least = (most, ok) => { let a = 1, z = most; while (a < z) { const m = (a + z) >> 1; if (ok(m)) z = m; else a = m + 1; } return a; };
  /* too wide? first a narrower cut of the letters (Archivo's width axis), then a smaller size */
  function shrink(b, narrow = 100) {
    b.style.removeProperty("font-size"); b.style.removeProperty("font-variation-settings");
    if (!b.clientWidth) return; // not laid out as a block (yet): measuring it would shrink it to nothing
    const cs = getComputedStyle(b), room = b.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const over = () => { const r = document.createRange(); r.selectNodeContents(b); return Math.max(0, ...[...r.getClientRects()].map(x => x.width)) > room + 0.5; };
    const w0 = parseFloat((cs.fontVariationSettings.match(/"wdth" ([\d.]+)/) || [])[1]) || 0, fs0 = parseFloat(cs.fontSize);
    const cut = w => b.style.setProperty("font-variation-settings", `"wdth" ${w}`, "important"), size = fs => b.style.setProperty("font-size", fs + "px", "important");
    // every measurement lays out the page, so a title that was fitted before gets the same answer again without one
    const key = [b.textContent, Math.round(room * 2), w0, fs0, cs.fontFamily, cs.fontWeight, narrow].join("|"), old = fitted.get(key);
    if (old) { if (old[0] >= 0) cut(w0 - 2 * old[0]); if (old[1] >= 0) size(fs0 - old[1] / 2); return; }
    const got = [-1, -1];
    if (over()) {
      const nw = Math.max(0, Math.ceil((w0 - narrow) / 2)), nf = Math.ceil(fs0 * 0.4 * 2);
      if (nw) { got[0] = least(nw, k => { cut(w0 - 2 * k); return !over(); }); cut(w0 - 2 * got[0]); }
      if (!nw || (got[0] === nw && over())) { got[1] = least(nf, k => { size(fs0 - k / 2); return !over(); }); size(fs0 - got[1] / 2); }
    }
    fitted.set(key, got);
  }
  // the same cut and size for all of them: the smallest any one needed. NARROW = how narrow their letters may get before they get smaller
  const NARROW = 90;
  function level(names) {
    names.forEach(b => shrink(b, NARROW));
    const cut = Math.min(...names.map(b => parseFloat((b.style.fontVariationSettings.match(/[\d.]+/) || [])[0]) || Infinity)), size = Math.min(...names.map(b => parseFloat(b.style.fontSize) || Infinity));
    names.forEach(b => { if (cut < Infinity) b.style.setProperty("font-variation-settings", `"wdth" ${cut}`, "important"); if (size < Infinity) b.style.setProperty("font-size", size + "px", "important"); });
  }
  function fit() {
    const small = S().skin === "greek" ? [] : $$(".h2x .picks .pk:not(.nx,.dbest) > b");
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
      if (!small.includes(b)) shrink(b);
      const em = pk.querySelector(".pst em"); if (em) shrink(em);
    });
    level(small);
  }
  window.__fitPk = fit;
  const app = document.getElementById("app");
  let q = 0; const soon = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; fit(); }); };
  if (app) new MutationObserver(soon).observe(app, { childList: true });
  addEventListener("resize", soon);
  try { document.fonts.ready.then(() => { fitted.clear(); soon(); }); document.fonts.addEventListener("loadingdone", () => { fitted.clear(); soon(); }); } catch (e) {}
  soon(); setTimeout(soon, 900); // once more, in case the wide letters arrived late
})();
