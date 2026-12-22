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
/* Symbol Code became the 90-second SDMT in v88 (2026-11-28): the points rounds from before live under their own key
   (codingPts). Sorted by date, so it can run any number of times, and it also brings back 90-second rounds that v177 moved away. */
const SDMT_AT = 1795840354000;
function fixSdmt(d) {
  if (!d || !d.stats) return false;
  const st = d.stats, h = k => (st[k] && st[k].hist) || [], old = e => e[0] < SDMT_AT;
  const wrong = h("coding").some(old) || h("codingPts").some(e => !old(e)), had = d.sdmt; d.sdmt = 1;
  if (!wrong) return !had;
  const all = [...new Map(h("codingPts").concat(h("coding")).map(e => [e[0], e])).values()].sort((x, y) => x[0] - y[0]);
  const put = (k, es) => { if (es.length) st[k] = { plays: es.reduce((a, e) => a + histN(e), 0), best: Math.max(...es.map(histBest)), hist: es }; else delete st[k]; };
  put("codingPts", all.filter(old)); put("coding", all.filter(e => !old(e))); return true;
}
/* v175: N-Back's best is the best round by rank (n-back.js), so a 3-back round at 0% no longer hides a perfect 2-back one.
   Bests saved before v175 are looked up again from the saved rounds. */
function fixNback(d) {
  const st = d.stats.nback; if (!st) return false;
  let b = st.best; (st.hist || []).forEach(e => { if (betterScore("nback", histBest(e), b)) b = histBest(e); });
  if (b === st.best) return false; st.best = b; return true;
}
