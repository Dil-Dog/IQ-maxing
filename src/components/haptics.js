/* ABOUT THIS FILE
   iPhone haptics.
*/
/* v71: iPhone haptics. iOS Safari has no navigator.vibrate, but tapping an
   iOS 18+ switch checkbox gives a system haptic tick, even when it is hidden.
   We give iOS a navigator.vibrate that turns patterns into those ticks, so every
   existing call site (already gated by the mute setting) just works. */
(function () {
  if (navigator.vibrate) return;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!ios) return;
  const stop = e => e.stopPropagation();
  function tick() {
    try {
      const l = document.createElement("label"), i = document.createElement("input");
      l.setAttribute("aria-hidden", "true"); l.style.display = "none";
      i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1;
      l.appendChild(i);
      // keep the app's own click/change handlers from seeing these
      l.addEventListener("click", stop); l.addEventListener("change", stop); l.addEventListener("input", stop);
      document.head.appendChild(l); l.click(); l.remove();
    } catch (e) {}
  }
  let last = 0;
  try {
    navigator.vibrate = function (p) {
      const now = performance.now(); if (now - last < 40) return true; last = now;
      const a = Array.isArray(p) ? p : [p]; let t = 0, n = 0;
      for (let k = 0; k < a.length && n < 3; k++) {
        const d = +a[k] || 0;
        if (k % 2 === 0 && d > 0) { if (t === 0) tick(); else setTimeout(tick, t); n++; t = Math.max(t + d, t + 90); }
        else t += d;
      }
      return true;
    };
  } catch (e) {}
})();
