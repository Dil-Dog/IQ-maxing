/* ABOUT THIS FILE
   Starts the app: loads saved progress, applies the theme, opens the first screen.
*/
/* boot */
tilt();
Store.load();
/* v129: Echo Grid and Digit Span changed rules in v128 (Corsi / two tries per length), so their old bests
   are cleared once per player (Dylan 2026-11-30). Round counts and charts stay, so streaks, skill levels and
   Trial 01 progress don't drop. The old best is kept as oldBest. Runs again after a cloud sync brings an
   older copy of the progress doc. */
(function () {
  const KEYS = ["sequence", "span.fwd", "span.back"];
  function migrate() {
    try {
      const d = Store.data; if (!d || !d.stats || d.rs128) return false;
      KEYS.forEach(k => { const st = d.stats[k]; if (st && st.best != null) { st.oldBest = st.best; st.best = null; } });
      d.rs128 = 1; return true;
    } catch (e) { return false; }
  }
  if (migrate()) Store.saveLocal(); // no timestamp bump here, so a stale local copy can't overwrite a newer cloud one
  const conn = Store.connect.bind(Store);
  Store.connect = async function () { const r = await conn(); if (migrate()) { Store.commit(); try { if (App.current == null) App.route(); } catch (e) {} } return r; };
})();
/* v175: N-Back's best is the best round by rank (n-back.js), so a 3-back round at 0% no longer hides a perfect 2-back one.
   Bests saved before v175 are looked up again from the saved rounds. */
function fixNback() { const st = S().stats.nback; if (!st) return false; let b = st.best; (st.hist || []).forEach(e => { if (betterScore("nback", histBest(e), b)) b = histBest(e); }); if (b === st.best) return false; st.best = b; return true; }
if (fixNback()) Store.saveLocal();
applyTheme();
setTimeout(() => sdPrep(S().modes.sudoku || "easy"), 2500);
if (!Store.data.chess) Store.data.chess = { rating: 1000, seen: [] };
Chrome.init(); applyLay();
window.addEventListener("hashchange", () => App.route());
App.route();
Store.connect().then(() => { if (fixNback()) Store.commit(); });

