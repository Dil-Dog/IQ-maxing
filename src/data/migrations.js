/* ABOUT THIS FILE
   One-time changes to saves made by older versions, each marked in the save so it runs once per player.
   Each function takes a progress object, changes it and returns true if something changed. boot.js runs them at the
   start; merge.js runs them on an older copy before joining it with a newer one, so nothing is converted twice.
*/
/* v128 (Dylan 2026-11-30): Echo Grid and Digit Span got new rules (Corsi / two tries per length), so their old bests
   are cleared. Round counts and charts stay. The old best is kept as oldBest. */
function fixRules128(d) {
  if (!d || !d.stats || d.rs128) return false;
  ["sequence", "span.fwd", "span.back"].forEach(k => { const st = d.stats[k]; if (st && st.best != null) { st.oldBest = st.best; st.best = null; } });
  d.rs128 = 1; return true;
}
/* Symbol Code became the 90-second SDMT: its old points rounds move to their own key (codingPts). */
function fixSdmt(d) {
  if (!d || !d.stats || d.sdmt) return false;
  if (d.stats.coding) { d.stats.codingPts = d.stats.coding; delete d.stats.coding; }
  d.sdmt = 1; return true;
}
/* v175: N-Back's best is the best round by rank (n-back.js), so a 3-back round at 0% no longer hides a perfect 2-back one.
   Bests saved before v175 are looked up again from the saved rounds. */
function fixNback(d) {
  const st = d.stats.nback; if (!st) return false;
  let b = st.best; (st.hist || []).forEach(e => { if (betterScore("nback", histBest(e), b)) b = histBest(e); });
  if (b === st.best) return false; st.best = b; return true;
}
