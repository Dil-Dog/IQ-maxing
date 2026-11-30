/* ABOUT THIS FILE
   No pinch zoom on phones.
*/
/* v95: no zooming (iOS ignores user-scalable=no, so block pinch gestures here; double-tap zoom is off via touch-action) */
(() => {
  const no = e => e.preventDefault();
  ["gesturestart", "gesturechange", "gestureend"].forEach(t => document.addEventListener(t, no, { passive: false }));
  document.addEventListener("touchmove", e => { if (e.touches.length > 1 || (e.scale !== undefined && e.scale !== 1)) e.preventDefault(); }, { passive: false });
})();
