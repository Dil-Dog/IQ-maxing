/* ABOUT THIS FILE
   The line chart of every game on a skill page (the first one with words, the others without), and of a Progress skill lane once it is opened: a single line, better always up, straight from one value to the next: nothing is drawn that was not scored.
   It is the middle of five rounds moving along, so it shows the way a game went and not every round's luck. The light band is your usual range before the last five;
   the upright mark at the line's end is the middle of the last five, the same mark as on the rails of Progress (rails.js). A rating is its own line, with no band.
   A part of skill-page.js.
     moveTrace(g, s, { now, usual, dates, best })  s = one kind of round (from progSeries), now = the words beside the mark, usual = words for the band,
                                                   dates = the days of the line's first and last point stand under it, best = words in the right column on that line
*/
const RT_MAX = VD_RECENT + VD_USUAL; // rounds looked at: the ones the verdict is made of
// a score without its unit: 15.4 moves reads 15; N-Back keeps its accuracy only when asked for all of it
const rtNum = (g, v, all) => g.id === "nback" ? all ? g.fmt(v).replace(" · ", " ") : g.fmt(v).split(" · ")[1] : String(g.fmt(g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v))).replace(/ [a-z]+$/, "").replace(/\/\d+$/, "");
// the two ends of a usual range, for the big chart on Progress: "30–38"
function rtBand(g, band) {
  const [a, b] = band.map(v => rtNum(g, v, true)); if (a === b) return a;
  if (g.id === "nback") { const [x, p] = a.split(" "), [y, q] = b.split(" "); return x === y ? `${x} ${p.slice(0, -1)}–${q}` : `${a} to ${b}`; }
  return `${a.replace(/s$/, "")}–${b}`;
}
// a score in two sizes, for Progress and a skill's page: "3-back" and "54%", "46" and "points"
function bigScore(s, v) {
  const [a, b] = s.fmt(v).split(" · "), m = a.match(/^(\S*\d\S*) ([a-z]+)$/i);
  return m ? [m[1], m[2] === "pts" ? "points" : m[2]] : [a, b || ""];
}
function moveTrace(g, s, { now, usual = "", dates, best = "" }) {
  const lo = PROG_DIR(g) === "lo", band = vdBand(g, s), all = band ? vdRounds(s) : s.hist.filter(e => s.rating || !e[2]), skip = s.rating || all.length < VD_RECENT + 3 ? 0 : VD_RECENT - 1;
  const from = Math.max(skip, all.length - RT_MAX), kept = all.slice(from), vals = vdMiddles(g, all, s.rating).slice(from), n = vals.length, day = e => PROG_DAY.format(e[0]); if (!n) return `<span class="mvt none"></span>`;
  const seen = vals.concat(band || []), top = Math.max(...seen), low = Math.min(...seen), more = Math.max(0, Math.max(Math.abs(top) * .04, .1) - (top - low)) / 2, a = low - more, b = top + more;
  const Y = v => 6 + (lo ? v - a : b - v) / (b - a) * 88, pts = vals.map((v, i) => [n === 1 ? 100 : i / (n - 1) * 100, Y(v)]), f = v => v.toFixed(1), end = pts[n - 1][1];
  const by = band && band.slice(0, 2).map(Y).sort((x, y) => x - y); if (by && by[1] - by[0] < 8) { const c = (by[0] + by[1]) / 2; by[0] = c - 4; by[1] = c + 4; } // a range of one score still shows
  let uy = by && (by[0] + by[1]) / 2; if (by && now && Math.abs(uy - end) < 24) uy = uy < end || end > 74 ? end - 24 : end + 24; // the two names never touch: "usual" gives way
  const line = n > 1 && "M" + pts.map(p => p.map(f).join(" ")).join("L");
  return `<span class="mvt"><span class="mtp">${by ? `<i class="ub" style="top:${f(by[0])}%;height:${f(by[1] - by[0])}%"></i>` : ""}${line ? `<svg viewBox="0 0 100 100" style="height:100%" preserveAspectRatio="none" aria-hidden="true">${band ? "" : `<path class="lf" d="${line}V100H0Z"/>`}<path class="ln" d="${line}" vector-effect="non-scaling-stroke"/></svg>` : ""}<i class="un" style="top:${f(end)}%"></i></span>
    ${now ? `<b style="top:${f(end)}%">${now}</b>` : ""}${usual && by ? `<small style="top:${f(uy)}%">${usual}</small>` : ""}${dates && n > 1 ? `<em>${day(kept[0])}</em><em>${day(kept[n - 1])}</em>` : ""}${best ? `<em class="bst">${best}</em>` : ""}</span>`;
}
