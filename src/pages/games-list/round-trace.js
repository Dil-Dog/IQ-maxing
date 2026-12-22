/* ABOUT THIS FILE
   The small chart in a skill page's row, better is always up: every round as a faint dot, a line through the middle of them,
   your usual range as a gray band, a ring on the best round and the accent dot on the last one. The words under it say
   what the band is, which way is better when less is better, and the last score.
   roundTrace() draws one game. A part of skill-page.js.
*/
const RT_MAX = 40; // rounds drawn at most
// which way is up, only for games where less is better
const rtUp = g => PROG_DIR(g) !== "lo" ? "" : g.id === "pairs" ? "up is fewer" : "up is faster";
// a score without its unit: "3-back · 79%" reads 3-back, 15.4 moves reads 15
const rtNum = (g, v) => String(g.fmt(g.rank || g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v))).split(" · ")[0].replace(/ [a-z]+$/, "").replace(/\/\d+$/, "");
// the middle half of the last 20 rounds, the same band as on the results screen: where it lies and how it reads
function rtUsual(g, hist) {
  const h = hist.filter(e => !e[2]).slice(-UR_WIN); if (h.length < UR_NEED) return null;
  const rank = rankHist(g, h).map(e => e[1]), band = [urCut(rank, .25), urCut(rank, .75)];
  const raw = p => g.rank ? h[rank.indexOf(rank.slice().sort((a, b) => a - b)[Math.round((h.length - 1) * p)])][1] : urCut(rank, p);
  const a = rtNum(g, raw(.25)), b = rtNum(g, raw(.75));
  return { band, text: a === b ? a : `${a.replace(/(-back|s)$/, "")}–${b}` };
}
function roundTrace(g, r) {
  const s = r.s; if (!s) return `<span class="sktr none"></span>`;
  const hist = s.hist.slice(-RT_MAX), v = rankHist(g, hist).map(e => e[1]), n = v.length, us = r.rating ? null : rtUsual(g, s.hist);
  const all = us ? v.concat(us.band) : v; let lo = Math.min(...all), hi = Math.max(...all); if (lo === hi) { lo -= 1; hi += 1; }
  const up = PROG_DIR(g) !== "lo", X = i => +(n === 1 ? 50 : i / (n - 1) * 100).toFixed(1), Y = x => +((up ? hi - x : x - lo) / (hi - lo) * 100).toFixed(1);
  // each point of the line is the average of the five rounds around it; a rating moves slowly, so it is drawn as it is
  const line = r.rating || n < 6 ? v : v.map((_, i) => { const w = v.slice(Math.max(0, i - 2), i + 3); return w.reduce((a, b) => a + b, 0) / w.length; });
  const path = (d, c) => `<path class="${c}" d="${d}" vector-effect="non-scaling-stroke"/>`;
  const dots = r.rating ? "" : path(v.map((x, i) => `M${X(i)} ${Y(x)}h.01`).join(""), "dts"), at = i => `style="left:${X(i)}%;top:${Y(v[i])}%"`;
  const more = Math.max(1, UR_NEED - s.hist.filter(e => !e[2]).length), best = r.rating ? -1 : hist.map(histBest).lastIndexOf(s.best), top = us && Math.min(...us.band.map(Y)), tall = us && Math.max(...us.band.map(Y)) - top;
  const left = r.rating ? (r.gain == null ? "" : `${r.gain < 0 ? "−" : "+"}${Math.abs(r.gain)} in 30 days`) : us ? `<i></i>usually ${us.text}` : `${more} more round${more === 1 ? "" : "s"} to set your usual`;
  return `<span class="sktr"><span class="plot">${us ? `<i class="band" style="top:${top}%;height:${tall.toFixed(1)}%"></i>` : ""}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${dots}${n > 1 ? path(line.map((x, i) => (i ? "L" : "M") + X(i) + " " + Y(x)).join(""), "ln") : ""}</svg>${best >= 0 && best < n - 1 ? `<i class="ring" ${at(best)}></i>` : ""}<i class="end${best === n - 1 ? " peak" : ""}" ${at(n - 1)}></i></span>
    <span class="skcap"><span class="us">${left}</span><span>${us ? rtUp(g) : ""}</span>${r.rating ? "" : `<span>last <b>${rtNum(g, s.hist[s.hist.length - 1][1])}</b></span>`}</span></span>`;
}
