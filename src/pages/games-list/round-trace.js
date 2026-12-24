/* ABOUT THIS FILE
   The small line chart of a skill page's row and of a Progress skill lane, one drawing for both: the last 25 rounds one by one, straight from score to score,
   better always up. The light band is the usual range before the last five. Two level lines say what the verdict compares: the thin one your usual score, over the
   rounds before; the accent one the middle of the last five, over those five. A rating has no levels, only its line and a dot at its end. A part of skill-page.js.
     lastTen(g, s)  the smaller picture beside a game that has not clearly moved: its last ten rounds on the same band (said once under the page's rows)
     moveTrace(g, s, { now, usual, dates })  s = one kind of round (from progSeries), now = the words beside the accent level, usual = words for the band,
                                             dates = the days of the line's first and last point stand under it
*/
const RT_TEN = 10, RT_MAX = VD_RECENT + VD_USUAL; // rounds looked at: the ones the verdict is made of
// a score without its unit: 15.4 moves reads 15; N-Back keeps its accuracy only when asked for all of it
const rtNum = (g, v, all) => g.id === "nback" ? all ? g.fmt(v).replace(" · ", " ") : g.fmt(v).split(" · ")[1] : String(g.fmt(g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v))).replace(/ [a-z]+$/, "").replace(/\/\d+$/, "");
// a score in two sizes, for Progress and a skill's page: "3-back" and "54%", "46" and "points"
function bigScore(s, v) {
  const [a, b] = s.fmt(v).split(" · "), m = a.match(/^(\S*\d\S*) ([a-z]+)$/i);
  return m ? [m[1], m[2] === "pts" ? "points" : m[2]] : [a, b || ""];
}
// how the band reads: "5–6", "3-back 15–53%"
function rtBand(g, band) {
  const [a, b] = band.map(v => rtNum(g, v, true)); if (a === b) return a;
  if (g.id === "nback") { const [x, p] = a.split(" "), [y, q] = b.split(" "); return x === y ? `${x} ${p.slice(0, -1)}–${q}` : `${a} to ${b}`; }
  return `${a.replace(/s$/, "")}–${b}`;
}
// the same beside a small line, where the row already says the level: "15–53%"
const rtTen = (g, band) => { const t = rtBand(g, band); return t.length > 9 ? t.replace(/^\S+-back /, "") : t; };
function moveTrace(g, s, { now, usual = "", dates }) {
  const lo = PROG_DIR(g) === "lo", band = vdBand(g, s), vd = band && vdOf(g, s), kept = band ? vdRounds(s).slice(-RT_MAX) : s.hist.filter(e => s.rating || !e[2]).slice(-RT_MAX), day = e => PROG_DAY.format(e[0]);
  const vals = kept.map(e => e[1]), n = vals.length; if (!n) return `<span class="mvt none"></span>`;
  const top = Math.max(...vals), low = Math.min(...vals), more = Math.max(0, Math.max(Math.abs(top) * .04, .1) - (top - low)) / 2, a = low - more, b = top + more;
  const Y = v => 4 + (lo ? v - a : b - v) / (b - a) * 92, pts = vals.map((v, i) => [n === 1 ? 100 : i / (n - 1) * 100, Y(v)]), f = v => v.toFixed(1), end = Y(band ? vd.now : vals[n - 1]);
  const by = band && band.slice(0, 2).map(Y).sort((x, y) => x - y); if (by && by[1] - by[0] < 6) { const c = (by[0] + by[1]) / 2; by[0] = c - 3; by[1] = c + 3; } // a range of one score still shows
  // the two levels the verdict compares: usual under the rounds before, now under the last five; both named at the end, and "usual" gives way to "now"
  const cut = band && f((n - VD_RECENT - .5) / (n - 1) * 100), my = by && Y(vd.before); let uy = my; if (by && Math.abs(uy - end) < 24) uy = uy < end || end > 74 ? end - 24 : end + 24;
  return `<span class="mvt"><span class="mtp">${by ? `<i class="ub" style="top:${f(by[0])}%;height:${f(by[1] - by[0])}%"></i><i class="um" style="top:${f(my)}%;right:${f(100 - cut)}%"></i><i class="un" style="top:${f(end)}%;left:${cut}%"></i>` : ""}${n > 1 ? `<svg class="ln" viewBox="0 0 100 100" style="height:100%" preserveAspectRatio="none" aria-hidden="true"><path d="${bigPath(pts)}" vector-effect="non-scaling-stroke"/></svg>` : ""}${by ? "" : `<i class="mte" style="top:${f(end)}%"></i>`}</span>
    <b style="top:${f(end)}%">${now}</b>${usual && by ? `<small style="top:${f(uy)}%">${usual}</small>` : ""}${dates && n > 1 ? `<em>${day(kept[0])}</em><em>${day(kept[n - 1])}</em>` : ""}</span>`;
}
function lastTen(g, s) {
  const h = s.hist.filter(e => !e[2]).slice(-RT_TEN).map(e => e[1]), band = vdBand(g, s); if (h.length < 3) return "";
  const lo = PROG_DIR(g) === "lo", all = [...h, ...(band || [])], top = Math.max(...all), low = Math.min(...all), room = Math.max(0, Math.max(Math.abs(top) * .05, .1) - (top - low)) / 2, a = low - room, b = top + room;
  const Y = v => 10 + (lo ? v - a : b - v) / (b - a) * 80, pts = h.map((v, i) => [i / (h.length - 1) * 100, Y(v)]), [t, u] = band ? band.map(Y).sort((x, y) => x - y) : [0, 0], f = v => v.toFixed(1);
  const say = band ? "usual " + rtTen(g, band) : "";
  return `<span class="ten" aria-hidden="true"><span class="mvt"${say.length > 13 ? ' style="--gut:112px"' : ""}><span class="mtp">${band ? `<i class="ub" style="top:${f(t - 5)}%;height:${f(u - t + 10)}%"></i>` : ""}<svg class="ln" viewBox="0 0 100 100" style="height:100%" preserveAspectRatio="none"><path d="${bigPath(pts)}" vector-effect="non-scaling-stroke"/></svg><i class="mte" style="top:${f(pts[pts.length - 1][1])}%"></i></span>${band ? `<small style="top:${f((t + u) / 2)}%">${say}</small>` : ""}</span></span>`;
}
