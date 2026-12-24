/* ABOUT THIS FILE
   The chart of a game's rounds: of every game on a skill page (the first one with more words), and of a Progress skill lane once it is opened: a single line, better always up. Scores that are a few whole
   numbers go in real steps, the others straight from one value to the next: nothing is drawn that was not scored.
   It is the middle of five rounds moving along, so it shows the way a game went and not every round's luck. The light band is your usual range before the last five, the thin line in it your usual itself. It always has air above and
   below, and a whole score stands in the middle of its own height, so a line never lies on the band's edge.
   The last five rounds are the strong end of the line, with one dot on the last. A rating is its own line, with no band.
   A part of skill-page.js.
   Scores counted from zero (points, moves, seconds) are upright bars instead (round-bars.js); N-Back, whose number is a level and an accuracy, and ratings are the line.
     moveTrace(g, s, { now, usual, dates, best })  s = one kind of round (from progSeries), now = the words beside the end, usual = words for the band,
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
  if (barGame(g, s)) return roundBars(g, s, { now, usual, dates, best });
  const lo = PROG_DIR(g) === "lo", band = vdBand(g, s), all = band ? vdRounds(s) : s.hist.filter(e => s.rating || !e[2]), skip = s.rating || all.length < VD_RECENT + 3 ? 0 : VD_RECENT - 1;
  const from = Math.max(skip, all.length - RT_MAX), kept = all.slice(from), vals = vdMiddles(g, all, s.rating).slice(from).map(v => vdShown(g, v)), n = vals.length, day = e => PROG_DAY.format(e[0]); if (!n) return `<span class="mvt none"></span>`;
  const seen = vals.concat(band || []), mx = Math.max(...seen), mn = Math.min(...seen), whole = !s.rating && seen.every(Number.isInteger) && mx - mn <= 6; // whole: every score is as tall as one step
  const half = whole ? .5 : 0, thin = whole ? 0 : Math.max(0, Math.max(Math.abs(mx) * .04, .1) - (mx - mn)) / 2, tall = band ? Math.abs(band[1] - band[0]) + 2 * half : 0, air = tall * .4;
  const low = Math.min(mn - half - thin, band ? Math.min(band[0], band[1]) - half - air : Infinity), top = Math.max(mx + half + thin, band ? Math.max(band[0], band[1]) + half + air : -Infinity);
  const Y = v => 4 + (lo ? v - low : top - v) / (top - low) * 92, f = v => v.toFixed(1), end = Y(vals[n - 1]);
  const by = band && band.slice(0, 2).map(Y).sort((x, y) => x - y); if (by && whole) { const h = 46 / (top - low); by[0] -= h; by[1] += h; } if (by && by[1] - by[0] < 14) { const c = (by[0] + by[1]) / 2; by[0] = c - 7; by[1] = c + 7; } // a range of one score still shows
  const um = by && Math.min(by[1], Math.max(by[0], Y(band[2]))); let uy = um; if (by && now && Math.abs(uy - end) < 24) uy = uy < end || end > 74 ? end - 24 : end + 24; // the two names never touch: "usual" gives way
  // a step is as wide as its round; the last five are drawn again over the end of the line
  const x = i => whole ? i / n * 100 : n === 1 ? 100 : i / (n - 1) * 100, from5 = Math.max(0, n - VD_RECENT - (whole ? 0 : 1)), way = i => `M${f(x(i))} ${f(Y(vals[i]))}` + vals.slice(i + 1).map((v, k) => whole ? `H${f(x(i + k + 1))}V${f(Y(v))}` : `L${f(x(i + k + 1))} ${f(Y(v))}`).join("") + (whole ? "H100" : "");
  return `<span class="mvt"><span class="mtp">${by ? `<i class="ub" style="top:${f(by[0])}%;height:${f(by[1] - by[0])}%"></i><u style="top:${f(um)}%"></u>` : ""}${n > 1 ? `<svg viewBox="0 0 100 100" style="height:100%" preserveAspectRatio="none" aria-hidden="true"><path class="ln" d="${way(0)}" vector-effect="non-scaling-stroke"/><path class="l5" d="${way(from5)}" vector-effect="non-scaling-stroke"/></svg>` : ""}<i class="un" style="top:${f(end)}%"></i></span>
    ${now ? `<b style="top:${f(end)}%">${now}</b>` : ""}${usual && by ? `<small style="top:${f(uy)}%">${usual}</small>` : ""}${dates && n > 1 ? `<em>${day(kept[0])}</em><em>${day(kept[n - 1])}</em>` : ""}${best ? `<em class="bst">${best}</em>` : ""}</span>`;
}
@include pages/games-list/round-bars.js
