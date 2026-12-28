/* ABOUT THIS FILE
   A tap meant for the game doesn't press a key on the results that come up under it. For the first 3 seconds a tap (or Enter or Space)
   on the results screen, or on a trial's round card over it, counts only if none came in the half second before it,
   and never in the first 0.95 seconds, while the keys are still coming in. The keys look as always. router.js calls resultsUp() when the results appear.
*/
const resultsUp = (() => {
  let shown = -Infinity, last = -Infinity, calm = true;
  const tap = () => { const now = performance.now(); calm = now - last >= 500; last = now; };
  addEventListener("pointerdown", tap, true); // every tap is counted, the game's last ones too
  addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") tap(); }, true);
  addEventListener("click", e => {
    const age = performance.now() - shown;
    if (age < 3000 && (!calm || age < 950) && document.querySelector(".panel.result") && e.target.closest("#app, .tsheet")) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  return () => { shown = performance.now(); };
})();
