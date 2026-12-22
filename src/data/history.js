/* ABOUT THIS FILE
   Recording a round: score history (kept small by merging old rounds), days played, played-today.
   v169 (Dylan 2026-12-17): the app counts days played (any days, not in a row) instead of a streak.
   streak() stays only for friend profiles that older app versions still read.
*/
/* v110 history compaction (Dylan 2026-11-29). A game's saved rounds stay under 200 entries forever:
   the first 10 rounds, exact (only the very first until v178); the newest 100 rounds, exact; everything between = blocks
   [tEnd, average, n, best, tStart] of 10 rounds, and when space runs out the oldest same-size blocks merge (10 -> 20 -> 40 ...).
   best and plays live on the stat itself, so merging never loses a personal best. */
const HIST_KEEP = 100, HIST_HEAD = 10, HIST_MAX = 200;
const histN = e => e[2] || 1, histBest = e => e[2] ? e[3] : e[1];
function histBlock(es, dir, key) {
  const n = es.reduce((a, e) => a + histN(e), 0), sum = es.reduce((a, e) => a + e[1] * histN(e), 0);
  const bs = es.map(histBest), best = bs.reduce((a, b) => betterScore(key, b, a, dir) ? b : a);
  return [es[es.length - 1][0], sum / n, n, best, es[0][4] || es[0][0]];
}
function compactHist(h, dir, key) {
  if (h.length <= HIST_MAX) return h;
  let n0 = 1; while (n0 < HIST_HEAD && !h[n0][2]) n0++; // saves from before v178 have blocks right after round 1
  const head = h.slice(0, n0), tail = h.slice(-HIST_KEEP), mid = h.slice(n0, -HIST_KEEP), out = [];
  let raw = [];
  for (const e of mid) {
    if (e[2]) { out.push(...raw); raw = []; out.push(e); continue; }
    raw.push(e); if (raw.length === 10) { out.push(histBlock(raw, dir, key)); raw = []; }
  }
  out.push(...raw);
  while (head.length + out.length + tail.length > HIST_MAX) {
    let pick = -1, size = Infinity;
    for (let i = 0; i + 1 < out.length; i++) if (out[i][2] && out[i][2] === out[i + 1][2] && out[i][2] < size) { size = out[i][2]; pick = i; }
    if (pick < 0) pick = 0;
    out.splice(pick, 2, histBlock([out[pick], out[pick + 1]], dir, key));
  }
  return [...head, ...out, ...tail];
}
/* rounds per day for the Progress activity grid; kept separately so compaction never thins it */
function actMap() {
  const d = S();
  if (!d.act) { d.act = {}; Object.values(d.stats).forEach(s => (s.hist || []).forEach(e => { const k = todayKey(new Date(e[0])); d.act[k] = (d.act[k] || 0) + histN(e); })); }
  return d.act;
}
/* x position of each entry by game number, so a 40-round block takes 40 rounds of width */
function histPos(h) { let c = 0; return h.map(e => { const n = histN(e), p = c + (n - 1) / 2; c += n; return p; }); }

function record(key, score, dir) {
  const d = S(); const st = d.stats[key] || (d.stats[key] = { plays: 0, best: null, hist: [] });
  st.plays++;
  const isBest = betterScore(key, score, st.best, dir);
  if (isBest) st.best = score;
  actMap(); st.hist.push([Date.now(), score]); st.hist = compactHist(st.hist, dir, key); { const tk = todayKey(); d.act[tk] = (d.act[tk] || 0) + 1; }
  const t = todayKey(); if (!d.days.includes(t)) d.days.push(t);
  Store.commit();
  return { isBest, best: st.best, first: st.plays === 1 };
}
// how many different days the player has played (not in a row; a missed day never resets it)
function daysPlayed() { return new Set(S().days || []).size; }
// days played since Monday (0-7)
function daysThisWeek() { const m = new Date(); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); const k = todayKey(m); return new Set((S().days || []).filter(x => x >= k)).size; }
function streak() {
  const days = S().days.slice().sort(); if (!days.length) return 0;
  const t = todayKey(); let last = days[days.length - 1];
  if (dayDiff(last, t) > 1) return 0;
  let n = 1;
  for (let i = days.length - 1; i > 0; i--) { if (dayDiff(days[i - 1], days[i]) === 1) n++; else break; }
  return n;
}
const dayKeyOk = (id, k) => id === "mate" ? k === "mate.rush" : k === id || k.startsWith(id + ".");
function playedToday(id) {
  const t = todayKey();
  return Object.entries(S().stats).some(([k, v]) => dayKeyOk(id, k) && v.hist.some(h => todayKey(new Date(h[0])) === t));
}
// a daily Mate Finder always opens in Puzzle Rush
document.addEventListener("click", e => { if (e.target.closest && e.target.closest('.pk[data-g="mate"],.btnC[data-g="mate"],.startk[data-g="mate"]')) { S().modes = S().modes || {}; S().modes.mate = "rush"; } }, true);

