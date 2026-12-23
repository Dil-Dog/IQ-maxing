/* ABOUT THIS FILE
   The small line chart of a skill page's row and of a Progress skill card, one drawing for both, and the same one as the big chart:
   each corner of the line is the middle of five rounds, one group of five after the other with straight lines between, so nothing is drawn that was not played. Better is always up, the gray band is the usual range before the last five and the thin line in it their middle,
   green is what lies above that band when the game is clearly up, and the accent dot is "now", the last five rounds. A part of skill-page.js.
     lastTen(g, s)  the smaller picture beside a game that has not clearly moved: its last ten rounds one by one on the same band
     moveTrace(g, s, { now, usual, dates })  s = one kind of round (from progSeries), now = the words beside the dot, usual = words for the band,
                                             dates = the days of the line's first and last point stand under it
*/
const RT_TEN = 10, RT_MAX = VD_RECENT + VD_USUAL; // rounds looked at: the ones the verdict is made of
// a score without its unit: 15.4 moves reads 15; N-Back keeps its accuracy only when asked for all of it
const rtNum = (g, v, all) => g.id === "nback" ? all ? g.fmt(v).replace(" · ", " ") : g.fmt(v).split(" · ")[1] : String(g.fmt(g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v))).replace(/ [a-z]+$/, "").replace(/\/\d+$/, "");
// how the band reads: "5–6", "3-back 15–53%"
function rtBand(g, band) {
  const [a, b] = band.map(v => rtNum(g, v, true)); if (a === b) return a;
  if (g.id === "nback") { const [x, p] = a.split(" "), [y, q] = b.split(" "); return x === y ? `${x} ${p.slice(0, -1)}–${q}` : `${a} to ${b}`; }
  return `${a.replace(/s$/, "")}–${b}`;
}
function moveTrace(g, s, { now, usual = "", dates }) {
  const lo = PROG_DIR(g) === "lo", band = vdBand(g, s), vd = band && vdOf(g, s), kept = band ? vdRounds(s).slice(-RT_MAX) : s.hist.filter(e => s.rating || !e[2]).slice(-RT_MAX), day = e => PROG_DAY.format(e[0]);
  const cut = kept.length % VD_RECENT, mids = band ? vdMiddles(g, kept, false).filter((v, i) => i % VD_RECENT === (cut + VD_RECENT - 1) % VD_RECENT && i >= VD_RECENT - 1) : kept.map(e => e[1]); if (!mids.length) return `<span class="mvt none"></span>`;
  // the band never fills more than 60% of the height, so a line inside it looks as steady as it is
  let a = Math.min(...mids, ...(band || [])), b = Math.max(...mids, ...(band || [])); const need = Math.max(band ? (band[1] - band[0]) / .6 : 0, Math.abs(b) * .04, .1), more = Math.max(0, need - (b - a)) / 2; a -= more; b += more;
  const Y = v => 6 + (lo ? v - a : b - v) / (b - a) * 88, n = mids.length, pts = mids.map((v, i) => [n === 1 ? 100 : i / (n - 1) * 100, Y(v)]), end = pts[n - 1][1], d = bigPath(pts);
  const by = band && band.map(Y).sort((x, y) => x - y); if (by && by[1] - by[0] < 6) { const c = (by[0] + by[1]) / 2; by[0] = c - 3; by[1] = c + 3; } // a range of one score still shows
  const f = v => v.toFixed(1), svg = (cls, h, path) => `<svg class="${cls}" viewBox="0 0 100 ${f(h)}" style="height:${f(h)}%" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" vector-effect="non-scaling-stroke"/></svg>`;
  // both names stand at the end of what they name; "usual" gives way to "now"
  const my = by && Y(vd.before); let uy = my; if (by && Math.abs(uy - end) < 24) uy = uy < end || end > 74 ? end - 24 : end + 24;
  return `<span class="mvt"><span class="mtp">${by ? `<i class="ub" style="top:${f(by[0])}%;height:${f(by[1] - by[0])}%"></i><i class="um" style="top:${f(my)}%"></i>` : ""}${by && vd.v === "up" && pts.some(p => p[1] < by[0]) ? svg("gain", by[0], `${d}V100H0Z`) : ""}${n > 1 ? svg("ln", 100, d) : ""}<i class="mte" style="top:${f(end)}%"></i></span>
    <b style="top:${f(end)}%">${now}</b>${usual && by ? `<small style="top:${f(uy)}%">${usual}</small>` : ""}${dates && n > 1 ? `<em>${day(kept[band ? cut : 0])}</em><em>${day(kept[kept.length - 1])}</em>` : ""}</span>`;
}
function lastTen(g, s) {
  const h = s.hist.filter(e => !e[2]).slice(-RT_TEN).map(e => e[1]), band = vdBand(g, s); if (h.length < 3) return "";
  const lo = PROG_DIR(g) === "lo", all = [...h, ...(band || [])], top = Math.max(...all), low = Math.min(...all), room = Math.max(0, Math.max(Math.abs(top) * .05, .1) - (top - low)) / 2, a = low - room, b = top + room;
  const Y = v => 10 + (lo ? v - a : b - v) / (b - a) * 80, pts = h.map((v, i) => [i / (h.length - 1) * 100, Y(v)]), [t, u] = band ? band.map(Y).sort((x, y) => x - y) : [0, 0], f = v => v.toFixed(1);
  return `<span class="ten" aria-hidden="true"><span class="mvt"><span class="mtp">${band ? `<i class="ub" style="top:${f(t - 5)}%;height:${f(u - t + 10)}%"></i>` : ""}<svg class="ln" viewBox="0 0 100 100" style="height:100%" preserveAspectRatio="none"><path d="${bigPath(pts)}" vector-effect="non-scaling-stroke"/></svg><i class="mte" style="top:${f(pts[pts.length - 1][1])}%"></i></span></span><small>last ${h.length} rounds</small></span>`;
}
