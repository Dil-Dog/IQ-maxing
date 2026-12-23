/* ABOUT THIS FILE
   The small charts of a game's rounds, better is always up. roundTrace() is the one in a skill page's row: the last 20 rounds
   as they were, with your usual range as a gray band, the accent dot on the latest and a ring on the best one if it is among them;
   its marks are explained once above the rows (rtKey). miniTrace() is the line over your usual band in a Progress skill tile. A part of skill-page.js.
*/
const RT_MAX = 20; // rounds drawn at most: the same ones the usual range is worked out from
// which way is up, only for games where less is better
const rtUp = g => PROG_DIR(g) !== "lo" ? "" : `<span class="dir"><svg viewBox="0 0 10 12" aria-hidden="true"><path d="M5 11V1.5M1.5 5 5 1.5 8.5 5"/></svg>${g.id === "pairs" ? "fewer moves" : "faster"}</span>`;
// a score without its unit: 15.4 moves reads 15. N-Back keeps its accuracy, "3-back 79%", or two rounds of one level look the same
const rtNum = (g, v) => g.id === "nback" ? g.fmt(v).replace(" · ", " ") : String(g.fmt(g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v))).replace(/ [a-z]+$/, "").replace(/\/\d+$/, "");
// the middle half of the last 20 rounds, the same band as on the results screen: where it lies and how it reads
function rtUsual(g, hist) {
  const h = hist.filter(e => !e[2]).slice(-UR_WIN); if (h.length < UR_NEED) return null;
  const v = h.map(e => e[1]).sort((a, b) => a - b), band = [.25, .75].map(p => g.rank ? v[Math.round((v.length - 1) * p)] : urCut(v, p)), a = rtNum(g, band[0]), b = rtNum(g, band[1]);
  if (g.id === "nback" && a !== b) { const [x, p] = a.split(" "), [y, q] = b.split(" "); return { band, text: x === y ? `${x} ${p.slice(0, -1)}–${q}` : `${a} to ${b}` }; }
  return { band, text: a === b ? a : `${a.replace(/s$/, "")}–${b}` };
}
// the scale is even: in N-Back each level is one step and the percentage fills it (3-back 54% stands at 3.54).
// straight lines between real scores in a 100 by 100 box, and places for the last round and the best one (-1: not here)
function rtDraw(g, hist, top, band) {
  const v = hist.map(e => e[1]), n = v.length, best = top == null ? -1 : hist.map(histBest).lastIndexOf(top), all = v.concat(band);
  let lo = Math.min(...all), hi = Math.max(...all); if (lo === hi) { lo -= 1; hi += 1; }
  const up = PROG_DIR(g) !== "lo", X = i => n === 1 ? 50 : i / (n - 1) * 100, Y = y => (up ? hi - y : y - lo) / (hi - lo) * 100, xy = v.map((y, i) => X(i).toFixed(1) + " " + Y(y).toFixed(1));
  const path = (c, d) => `<path class="${c}" d="${d}" vector-effect="non-scaling-stroke"/>`;
  const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${n > 1 ? path("ln", "M" + xy.join("L")) : ""}</svg>`;
  return { svg, n, best, Y, at: i => `style="left:${X(i).toFixed(1)}%;top:${Y(v[i]).toFixed(1)}%"` };
}
// a Progress skill tile: the middle of five rounds, moving along, over a band that holds the middle half of the rounds before the last five.
// The scale is the same kind in every tile: the band always has the same height, so a line only climbs far when it leaves your usual.
function miniTrace(g, s) {
  const few = !s.rating && vdOf(g, s).v === "wait", kept = s.rating ? s.hist.slice(-RT_MAX) : vdRounds(s), lo = PROG_DIR(g) === "lo";
  let h = (few ? s.hist.filter(e => !e[2]) : kept).slice(-VD_RECENT - VD_USUAL); if (h.length < 2) return "<i></i>";
  const old = (few || s.rating ? h : h.slice(0, -VD_RECENT)).map(e => e[1]), a = urCut(old, .25), b = urCut(old, .75), c = (a + b) / 2, half = Math.max((b - a) / 2, (Math.max(...old) - Math.min(...old)) * .15, Math.abs(c) * .02, .01);
  if (!few && !s.rating) { const r = []; for (let i = h.length; i >= VD_RECENT; i--) r.unshift([0, vdMiddle(g, h.slice(i - VD_RECENT, i))]); h = r; }
  const Y = v => Math.max(0, Math.min(100, 64 - (lo ? c - v : v - c) / half * 25)), n = h.length, X = i => i / (n - 1) * 100;
  return `<span class="mini">${few || s.rating ? "" : `<i class="us" style="top:39%;height:50%"></i>`}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${h.map((e, i) => X(i).toFixed(1) + " " + Y(e[1]).toFixed(1)).join("L")}" vector-effect="non-scaling-stroke"/></svg></span>`;
}
// true when the best round is one of those drawn, so its ring can be
const rtHasBest = (s, r) => !r.rating && s.hist.slice(-RT_MAX).some(e => histBest(e) === s.best);
function roundTrace(g, r) {
  const s = r.s; if (!s || !s.hist.length) return `<span class="sktr none"></span>`;
  const us = r.rating ? null : rtUsual(g, s.hist), d = rtDraw(g, s.hist.slice(-RT_MAX), r.rating ? null : s.best, us ? us.band : []), { n, best, at } = d;
  const more = Math.max(1, UR_NEED - s.hist.filter(e => !e[2]).length), top = us && Math.min(...us.band.map(d.Y)), tall = us && Math.max(...us.band.map(d.Y)) - top;
  const left = r.rating ? (r.gain == null ? "" : `${r.gain < 0 ? "−" : "+"}${Math.abs(r.gain)} in 30 days`) : us ? `<i class="us"></i>${us.text}` : `${more} more round${more === 1 ? "" : "s"} to set your usual`;
  return `<span class="sktr"><span class="plot">${us ? `<i class="band" style="top:${top.toFixed(1)}%;height:${tall.toFixed(1)}%"></i>` : ""}${d.svg}${best >= 0 && best < n - 1 ? `<i class="ring" ${at(best)}></i>` : ""}<i class="end${best === n - 1 ? " peak" : ""}" ${at(n - 1)}></i></span>
    <span class="skcap"><span>${left}</span>${us ? rtUp(g) : ""}${r.rating ? "" : `<span><i class="dot"></i>${rtNum(g, s.hist[s.hist.length - 1][1])}</span>`}</span></span>`;
}
// what the marks mean, said once above the rows
const rtKey = `<p class="skkey"><span>Last ${RT_MAX} rounds</span><span><i class="us"></i>usual</span><span><i class="ring"></i>best</span><span><i class="dot"></i>latest</span></p>`;
