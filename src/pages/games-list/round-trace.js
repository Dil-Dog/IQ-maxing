/* ABOUT THIS FILE
   The one drawing of "how your rounds went", the same on a skill's page, in an open Progress lane and on the results screen: one calm line over a gray band, your usual range.
   Each point is five rounds without their best and worst (the average of the middle three), so it shows the way a game went and not every round's luck, and the last point, under the dot,
   is the score printed beside it: the middle of your last five here, this round on the results screen. Better is always up, also where less is better.
   Its older part is thin and fades, its last five rounds are thick, and it ends in the one dot, in the accent (on the results screen the last step is in the accent too). It goes through every point and never swings past one, so no peak is invented.
   On a skill's page every game shows the same smaller thing instead, its last five rounds as five steps (lastFive); only a rating is a line there.
     Echo Grid and Digit Span count a few whole squares and digits, so their line goes in steps from whole score to whole score: a curve between 6 and 7 would be invented.
     traceLine(pts, from, step) the line through pts = [[x, y], ...] in %, its newest part (.l5) from point number `from` on; step = in steps
     lastFive(g, s, { usual, top, best, now, lead }) the last five rounds themselves (three at least): five steps, a better score higher, with the score on them; your usual range behind them, your best a level line; under the newest "latest", when lead or when the middle score (now) is another
     moveTrace(g, s, { now, usual, dates, low })   s = one kind of round (from progSeries), now = the words beside the end, usual = words for the band,
                                                   dates = the days of the line's first and last point stand under it, low = your usual is a thin bar at its middle score
     moveTrace(g, s, { plain: 1, usual, top, best, low, dates })  a skill's page, a rating: top = your best score, a level line at its own height, `best` on the left at that height
   A rating is its own line, with no band. The results screen lays its own words round the line (pages/games/results-strip.js). A part of skill-page.js. The look: themes/lab/screens/move-trace.css.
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
// where a lower score is the better one, it says so (the line still rises when you get better)
const upIs = g => PROG_DIR(g) !== "lo" ? "" : g.id === "pairs" ? "Fewer is better" : "Faster is better";
// a curve through all points that rises only where the scores rise: level at every turn, so it never passes a value (monotone cubic)
function traceWay(p) {
  const f = v => v.toFixed(1), n = p.length, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0] || 1));
  const m = p.map((_, i) => i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return p.slice(1).reduce((s, q, i) => { const a = p[i], w = (q[0] - a[0]) / 3; return s + `C${f(a[0] + w)} ${f(a[1] + m[i] * w)} ${f(q[0] - w)} ${f(q[1] - m[i + 1] * w)} ${f(q[0])} ${f(q[1])}`; }, `M${f(p[0][0])} ${f(p[0][1])}`);
}
// the points of the line before the last: one for every round, h = [time, score] oldest first
const traceVals = h => h.map((_, i) => { const w = h.slice(Math.max(0, i - VD_RECENT + 1), i + 1).map(e => e[1]).sort((a, b) => a - b), m = w.length < VD_RECENT ? w : w.slice(1, -1); return m.reduce((a, b) => a + b, 0) / m.length; });
let traceN = 0; // every line has its own fade
// the same in steps: level at each score, up or down halfway to the next point
const stepWay = p => p.slice(1).reduce((s, q, i) => { const a = p[i]; return s + (q[1] === a[1] ? "" : `H${((a[0] + q[0]) / 2).toFixed(1)}V${q[1].toFixed(1)}`) + (i === p.length - 2 ? `H${q[0].toFixed(1)}` : ""); }, `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`);
function traceLine(pts, from, step) {
  if (pts.length < 2) return "";
  const id = "trf" + traceN++, cut = step ? [] : traceWay(pts).split("C"), [x, y] = pts[from], old = step ? stepWay(pts.slice(0, from + 1)) : cut.slice(0, from + 1).join("C"), new5 = step ? stepWay(pts.slice(from)) : `M${x.toFixed(1)} ${y.toFixed(1)}C${cut.slice(from + 1).join("C")}`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${Math.max(x, 1).toFixed(1)}" y1="0" y2="0"><stop stop-opacity=".12"/><stop offset=".6" stop-opacity="1"/></linearGradient></defs>${from ? `<path class="ln" stroke="url(#${id})" d="${old}" vector-effect="non-scaling-stroke"/>` : ""}<path class="l5" d="${new5}" vector-effect="non-scaling-stroke"/></svg>`;
}
const fiveOf = s => s.hist.filter(e => !e[2]).slice(-VD_RECENT).map(e => e[1]);
const fiveSame = s => { const v = fiveOf(s); return v.length === VD_RECENT && v.every(x => x === v[0]); };
const asFive = (g, s) => !s.rating && fiveOf(s).length > 2;
function lastFive(g, s, { usual, top, best, now, lead }) {
  const lo = PROG_DIR(g) === "lo", v = fiveOf(s), band = usual && vdBand(g, s), mixed = g.id === "nback" && new Set(v.map(Math.floor)).size > 1, R = x => mixed && g.rank ? g.rank(x) : x;
  const all = v.concat(band || [], top ?? []).map(R), a = Math.min(...all), b = Math.max(...all), Y = x => 3 + (lo ? R(x) - a : b - R(x)) / (b - a || 1) * 60, f = x => x.toFixed(1); // the lowest step still has room for its number
  const same = band && top != null && rtNum(g, top) === rtNum(g, band[2]), num = x => mixed ? Math.floor(x) : rtNum(g, x).replace(/[%s]$/, ""), nums = v.map(num), wide = Math.max(...nums.map(n => String(n).length));
  // your usual range lies behind the steps; a range of one score still shows
  let [u0, u1] = band ? [Y(band[0]), Y(band[1])].sort((x, y) => x - y) : [0, 0]; if (u1 - u0 < 14) { const c = (u0 + u1) / 2; u0 = c - 7; u1 = c + 7; }
  let by = top == null ? 0 : Y(top) + 6, uy = band ? Y(band[2]) + 6 : 0; if (band && top != null && uy - by < 50) { by = Math.max(4, by - 8); uy = by + 50; } // best and usual never touch
  const lab = Math.max(70, 10 + Math.round(6.5 * Math.max(usual ? usual.length : 0, (best || "").length)));
  return `<span class="mvt mvb mv5${wide > 3 ? " long" : ""}" style="--lab:${lab}px"><span class="mtp">${band ? `<i class="ub" style="top:${f(u0)}%;height:${f(u1 - u0)}%"></i>` : ""}${top == null ? "" : `<i class="bl" style="top:${f(Y(top))}%"></i>`}${v.map((x, i) => `<i class="st" style="top:${f(Y(x))}%">${wide > 4 ? "" : nums[i]}</i>`).join("")}</span>${same || top == null ? "" : `<small style="top:${f(by)}%">${best}</small>`}${band ? `<small class="us" style="top:${f(same ? by : uy)}%">${same ? "best, " : ""}${usual}</small>` : ""}${lead || now && rtNum(g, now) !== rtNum(g, v[v.length - 1]) ? `<em class="lt">latest</em>` : ""}</span>`;
}
function moveTrace(g, s, { now, usual = "", dates, plain, top: peak, best = "", low: small }) {
  const lo = PROG_DIR(g) === "lo", full = vdBand(g, s), band = small && full ? full.map(() => full[2]) : full, all = band ? vdRounds(s) : s.hist.filter(e => s.rating || !e[2]), skip = s.rating || all.length < VD_RECENT + 3 ? 0 : VD_RECENT - 1;
  const from = Math.max(skip, all.length - RT_MAX), kept = all.slice(from), few = g.id === "sequence" || g.id === "span", vals = few ? [...traceVals(all).slice(from, -1).map(Math.round), vdMiddle(g, all.slice(-VD_RECENT))] : s.rating || all.some(e => e[2]) ? all.slice(from).map(e => e[1]) : [...traceVals(all).slice(from, -1), vdShown(g, vdMiddle(g, all.slice(-VD_RECENT)))], n = vals.length, day = e => PROG_DAY.format(e[0]); if (!n) return `<span class="mvt none"></span>`;
  const seen = vals.concat(band || [], peak ?? []), tight = small && !!band, mx = Math.max(...seen), mn = Math.min(...seen), whole = !tight && !s.rating && (band || [vals[n - 1]]).every(Number.isInteger) && g.id !== "schulte" && mx - mn <= 6; // whole: a score stands in the middle of its own height, so a line never lies on the band's edge
  const half = whole ? .5 : 0, thin = whole ? 0 : Math.max(0, Math.max(Math.abs(mx) * .04, .1) - (mx - mn)) / 2, air = (band ? Math.abs(band[1] - band[0]) + 2 * half : 0) * (tight ? 0 : .4);
  const low = Math.min(mn - half - thin, band ? Math.min(band[0], band[1]) - half - air : Infinity), top = Math.max(mx + half + thin, band ? Math.max(band[0], band[1]) + half + air : -Infinity);
  // a thin bar (small) is HB to each side of your usual score, so the scale leaves it that much room above and below
  const HB = 17, part = v => (lo ? v - low : top - v) / (top - low), at = tight ? part(band[2]) : 0, up = tight ? Math.max(4, HB - 92 * at) : 4, tall = tight && at ? Math.min(96 - up, (100 - HB - up) / at) : 96 - up;
  const Y = v => up + part(v) * tall, f = v => v.toFixed(1), end = Y(vals[n - 1]);
  const by = band && band.slice(0, 2).map(Y).sort((x, y) => x - y); if (by && whole) { const h = 46 / (top - low); by[0] -= h; by[1] += h; } if (by && (tight || by[1] - by[0] < 14)) { const c = tight ? Y(band[2]) : (by[0] + by[1]) / 2, t = tight ? HB : 7; by[0] = c - t; by[1] = c + t; } // a range of one score still shows
  let uy = by && Math.min(by[1], Math.max(by[0], Y(band[2]))); // the name stands at the height of its number
  if (by && now && Math.abs(uy - end) < 24) uy = uy < end || end > 74 ? end - 24 : end + 24; // the two names never touch: "usual" gives way
  // a skill's page: two names never touch either, each gives way by half; a best that is also your usual is said once
  const ty = plain && peak != null ? Y(peak) : null, same = ty != null && by && rtNum(g, peak) === rtNum(g, band[2]); let by2 = ty;
  if (plain && by) { uy = (by[0] + by[1]) / 2; const miss = (small ? 30 : 19) - (uy - ty); if (ty != null && miss > 0) { uy += miss / 2; by2 -= miss / 2; } }
  const said = !plain ? "" : same ? `<small class="us" style="top:${f(ty)}%">${small ? usual : `best, ${usual}`}</small>` : (ty == null ? "" : `<small style="top:${f(by2)}%">${best}</small>`) + (usual && by ? `<small class="us" style="top:${f(uy)}%">${usual}</small>` : "");
  const lab = said ? Math.max(70, 10 + Math.round(6.5 * Math.max(usual.length + (same && !small ? 6 : 0), best.length))) : 0;
  const pts = vals.map((v, i) => [n === 1 ? 100 : i / (n - 1) * 100, Y(v)]);
  return `<span class="mvt${plain ? ` mvb" style="--lab:${lab}px` : ""}"><span class="mtp">${ty == null ? "" : `<i class="bl" style="top:${f(ty)}%"></i>`}${by ? `<i class="ub" style="top:${f(by[0])}%;height:${f(by[1] - by[0])}%"></i>` : ""}${traceLine(pts, Math.max(0, n - VD_RECENT - 1), few)}<i class="un" style="top:${f(end)}%"></i></span>
    ${now ? `<b style="top:${f(end)}%">${now}</b>` : ""}${said || (usual && by ? `<small style="top:${f(uy)}%">${usual}</small>` : "")}${dates && n > 1 ? `<em${upIs(g) ? ' class="way"' : ""}>${upIs(g) || day(kept[0])}</em><em>${plain && !s.rating ? upIs(g) ? "last five" : "last five rounds" : day(kept[n - 1])}</em>` : ""}</span>`;
}
