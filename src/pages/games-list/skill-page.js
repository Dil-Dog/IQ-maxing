/* ABOUT THIS FILE
   One skill's page: its games as big rows, each with the best score and a trace of every round so far. Listed by games-list.js.
*/
// every saved round as one line, up = better, ending in a red dot (long histories are smoothed, as in spark())
function rowTrace(g, st) {
  if (!st || !st.hist || !st.hist.length) return `<span class="sktr none"></span>`;
  let v = rankHist(g, st.hist).map(h => h[1]);
  if (v.length > 20) { const w = Math.round(v.length / 12); v = v.map((_, i) => { const s = v.slice(Math.max(0, i - w + 1), i + 1); return s.reduce((a, b) => a + b, 0) / s.length; }); }
  if (v.length === 1) v = [v[0], v[0]];
  const lo = Math.min(...v), hi = Math.max(...v), y = x => hi === lo ? 50 : g.dir === "lo" ? (x - lo) / (hi - lo) * 100 : 100 - (x - lo) / (hi - lo) * 100;
  const pts = v.map((x, i) => [i / (v.length - 1) * 100, y(x)]), end = pts[pts.length - 1][1];
  const d = pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join("");
  return `<span class="sktr"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><i style="top:${end.toFixed(1)}%"></i></span>`;
}
function skillRow(g) {
  const f = rowFacts(g);
  const up = f.st && gameReport(g).v === "up"; // the same verdict as on Progress
  return `<button class="grow big" data-g="${g.id}"><span class="gi">${gameIco(g.id)}</span><span class="gn"><b>${g.name}</b><small>${roundsTxt(f.plays)}${up ? " <em>clearly up</em>" : ""}</small></span>${f.val ? `<span class="gv"><b>${f.val}</b><small>${f.cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}${rowTrace(g, f.st)}</button>`;
}
function skillPage(k) {
  const c = catOf(k) || CATS[0], gs = GAMES.filter(g => g.cat === c.k), n = skillWeek(c.k);
  return `<div class="gbar lhd"><span class="hmark">${catIco(c.k)}</span><h2>${c.name}</h2><span class="hfact">${gamesTxt(gs.length)}</span></div>${skillKeys("data-skill", c.k)}
    <p class="sksub">${c.sub}<span>${roundsTxt(n)} this week</span></p><div class="rows sk n${gs.length}">${gs.map(skillRow).join("")}</div>`;
}
