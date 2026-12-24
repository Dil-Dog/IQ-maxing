/* ABOUT THIS FILE
   The small line chart of a skill page's row and of a Progress skill lane, one drawing for both: the last 25 rounds one by one, a thin line that bends softly
   through every score and never past one, better always up. Two things say what the verdict compares: the light band, your usual range before the last five, and the one
   accent mark, the middle of the last five, over those five. A rating has neither, only its line and a dot at its end. A part of skill-page.js.
     smallTrace(g, s)  the same chart, small, beside a game that has not clearly moved (its two marks are named once, at the top of the page)
     moveTrace(g, s, { now, usual, dates })  s = one kind of round (from progSeries), now = the words beside the accent level, usual = words for the band,
                                             dates = the days of the line's first and last point stand under it
*/
const RT_MAX = VD_RECENT + VD_USUAL; // rounds looked at: the ones the verdict is made of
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
// a line through every point that rounds its corners and never goes past a score: each stretch bends only between its two ends
function softPath(p) {
  const s = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), m = p.map((_, i) => { const a = s[i - 1], b = s[i]; return a == null || b == null || a * b <= 0 ? 0 : 2 * a * b / (a + b); }), f = v => v.toFixed(1);
  return "M" + p[0].map(f).join(" ") + p.slice(1).map((q, i) => { const o = p[i], d = (q[0] - o[0]) / 3; return `C${f(o[0] + d)} ${f(o[1] + m[i] * d)} ${f(q[0] - d)} ${f(q[1] - m[i + 1] * d)} ${f(q[0])} ${f(q[1])}`; }).join("");
}
function moveTrace(g, s, { now, usual = "", dates }) {
  const lo = PROG_DIR(g) === "lo", band = vdBand(g, s), vd = band && vdOf(g, s), kept = band ? vdRounds(s).slice(-RT_MAX) : s.hist.filter(e => s.rating || !e[2]).slice(-RT_MAX), day = e => PROG_DAY.format(e[0]);
  const vals = kept.map(e => e[1]), n = vals.length; if (!n) return `<span class="mvt none"></span>`;
  const top = Math.max(...vals), low = Math.min(...vals), more = Math.max(0, Math.max(Math.abs(top) * .04, .1) - (top - low)) / 2, a = low - more, b = top + more;
  const Y = v => 4 + (lo ? v - a : b - v) / (b - a) * 92, pts = vals.map((v, i) => [n === 1 ? 100 : i / (n - 1) * 100, Y(v)]), f = v => v.toFixed(1), end = Y(band ? vd.now : vals[n - 1]);
  const by = band && band.slice(0, 2).map(Y).sort((x, y) => x - y); if (by && by[1] - by[0] < 6) { const c = (by[0] + by[1]) / 2; by[0] = c - 3; by[1] = c + 3; } // a range of one score still shows
  // the mark of the last five; when it is named too, "usual" gives way to it
  const cut = band && f((n - VD_RECENT - .5) / (n - 1) * 100); let uy = by && (by[0] + by[1]) / 2; if (by && now && Math.abs(uy - end) < 24) uy = uy < end || end > 74 ? end - 24 : end + 24;
  return `<span class="mvt"><span class="mtp">${by ? `<i class="ub" style="top:${f(by[0])}%;height:${f(by[1] - by[0])}%"></i><i class="un" style="top:${f(end)}%;left:${cut}%"></i>` : ""}${n > 1 ? `<svg class="ln" viewBox="0 0 100 100" style="height:100%" preserveAspectRatio="none" aria-hidden="true"><path d="${softPath(pts)}" vector-effect="non-scaling-stroke"/></svg>` : ""}${!s.rating ? "" : `<i class="mte" style="top:${f(end)}%"></i>`}</span>
    ${now ? `<b style="top:${f(end)}%">${now}</b>` : ""}${usual && by ? `<small style="top:${f(uy)}%">${usual}</small>` : ""}${dates && n > 1 ? `<em>${day(kept[0])}</em><em>${day(kept[n - 1])}</em>` : ""}</span>`;
}
// the same chart small, for a game that has not clearly moved: the big number of its row is the accent level
function smallTrace(g, s) {
  const h = s.hist.filter(e => !e[2]), band = vdBand(g, s); if (h.length < 3) return "";
  const say = (band ? "usual " + rtTen(g, band) : "") + (g.id === "pairs" ? "<br>fewer is better" : "");
  return `<span class="ten${say.length > 13 ? " wide" : ""}" aria-hidden="true">${moveTrace(g, s, { now: "", usual: say })}</span>`;
}
