/* ABOUT THIS FILE
   The small charts of a game's rounds, better is always up. roundTrace() is the one in a skill page's row: your usual range as
   a gray band, a smoothed line that ends on the last round (the accent dot) and passes through the best one (the ring).
   miniTrace() is the bare line in a Progress row. The words under roundTrace say what the band is, which way is better
   when less is better, and the last score. A part of skill-page.js.
*/
const RT_MAX = 40; // rounds drawn at most
// which way is up, only for games where less is better
const rtUp = g => PROG_DIR(g) !== "lo" ? "" : `<span class="dir"><svg viewBox="0 0 10 12" aria-hidden="true"><path d="M5 11V1.5M1.5 5 5 1.5 8.5 5"/></svg>${g.id === "pairs" ? "fewer moves" : "faster"}</span>`;
// a score without its unit: 15.4 moves reads 15. N-Back keeps its accuracy, "3-back 79%", or two rounds of one level look the same
const rtNum = (g, v) => g.id === "nback" ? g.fmt(v).replace(" · ", " ") : String(g.fmt(g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v))).replace(/ [a-z]+$/, "").replace(/\/\d+$/, "");
// the middle half of the last 20 rounds, the same band as on the results screen: where it lies and how it reads
function rtUsual(g, hist) {
  const h = hist.filter(e => !e[2]).slice(-UR_WIN); if (h.length < UR_NEED) return null;
  const rank = rankHist(g, h).map(e => e[1]), band = [urCut(rank, .25), urCut(rank, .75)];
  const raw = p => g.rank ? h[rank.indexOf(rank.slice().sort((a, b) => a - b)[Math.round((h.length - 1) * p)])][1] : urCut(rank, p);
  const a = rtNum(g, raw(.25)), b = rtNum(g, raw(.75));
  if (g.id === "nback" && a !== b) { const [x, p] = a.split(" "), [y, q] = b.split(" "); return { band, text: x === y ? `${x} ${p.slice(0, -1)}–${q}` : `${a} to ${b}` }; }
  return { band, text: a === b ? a : `${a.replace(/s$/, "")}–${b}` };
}
// the line's points: averages of the rounds around each one, except the rounds in `pins`, which are drawn where they were
function rtLine(v, pins) {
  if (v.length < 6) return v.map((y, i) => [i, y]);
  const w = v.length > 24 ? 3 : 2;
  return v.map((y, i) => [i, pins.includes(i) ? y : rtMean(v.slice(Math.max(0, i - w), i + w + 1))]).filter(([i]) => pins.includes(i) || !pins.some(p => Math.abs(p - i) < 2));
}
const rtMean = a => a.reduce((x, y) => x + y, 0) / a.length;
// a soft curve through the points that never swings past them (monotone cubic); a handful of rounds stays straight
function trendPath(p) {
  if (p.length < 6) return p.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join("");
  const n = p.length, sl = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
  const m = p.map((_, i) => i === 0 ? sl[0] : i === n - 1 ? sl[n - 2] : sl[i - 1] * sl[i] <= 0 ? 0 : 2 * sl[i - 1] * sl[i] / (sl[i - 1] + sl[i])), f = x => +x.toFixed(1);
  return p.map((q, i) => { if (!i) return `M${f(q[0])} ${f(q[1])}`; const o = p[i - 1], h = (q[0] - o[0]) / 3; return `C${f(o[0] + h)} ${f(o[1] + m[i - 1] * h)} ${f(q[0] - h)} ${f(q[1] - m[i] * h)} ${f(q[0])} ${f(q[1])}`; }).join("");
}
// one game's line in a 100 by 100 box, with places for the last round and the best one (best: -1 when there is none to mark)
function rtDraw(g, s, rating, band) {
  const hist = s.hist.slice(-RT_MAX), v = rankHist(g, hist).map(e => e[1]), n = v.length, best = rating ? -1 : hist.map(histBest).lastIndexOf(s.best);
  const pts = rating && band ? v.map((y, i) => [i, y]) : rtLine(v, best < 0 || !band ? [n - 1] : [best, n - 1]), all = pts.map(p => p[1]).concat(band || []);
  let lo = Math.min(...all), hi = Math.max(...all); if (lo === hi) { lo -= 1; hi += 1; }
  const up = PROG_DIR(g) !== "lo", X = i => n === 1 ? 50 : i / (n - 1) * 100, Y = y => (up ? hi - y : y - lo) / (hi - lo) * 100;
  const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${n > 1 ? `<path class="ln" d="${trendPath(pts.map(([i, y]) => [X(i), Y(y)]))}" vector-effect="non-scaling-stroke"/>` : ""}</svg>`;
  return { svg, n, best, Y, at: i => `style="left:${X(i).toFixed(1)}%;top:${Y(v[i]).toFixed(1)}%"` };
}
function miniTrace(g, s) {
  if (s.hist.length < 2) return "<i></i>";
  const d = rtDraw(g, s, s.rating); return `<span class="mini">${d.svg}<i ${d.at(d.n - 1)}></i></span>`;
}
function roundTrace(g, r) {
  const s = r.s; if (!s) return `<span class="sktr none"></span>`;
  const us = r.rating ? null : rtUsual(g, s.hist), d = rtDraw(g, s, r.rating, us ? us.band : []), { n, best, at } = d;
  const more = Math.max(1, UR_NEED - s.hist.filter(e => !e[2]).length), top = us && Math.min(...us.band.map(d.Y)), tall = us && Math.max(...us.band.map(d.Y)) - top;
  const left = r.rating ? (r.gain == null ? "" : `${r.gain < 0 ? "−" : "+"}${Math.abs(r.gain)} in 30 days`) : us ? `<i></i>usually ${us.text}` : `${more} more round${more === 1 ? "" : "s"} to set your usual`;
  return `<span class="sktr"><span class="plot">${us ? `<i class="band" style="top:${top.toFixed(1)}%;height:${tall.toFixed(1)}%"></i>` : ""}${d.svg}${best >= 0 && best < n - 1 ? `<i class="ring" ${at(best)}></i>` : ""}<i class="end${best === n - 1 ? " peak" : ""}" ${at(n - 1)}></i></span>
    <span class="skcap"><span class="us">${left}</span>${us ? rtUp(g) : ""}${r.rating ? "" : `<span>last <b>${rtNum(g, s.hist[s.hist.length - 1][1])}</b></span>`}</span></span>`;
}
