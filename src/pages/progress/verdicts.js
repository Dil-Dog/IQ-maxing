/* ABOUT THIS FILE
   "Am I getting better?" worked out honestly. Each game is compared only with the player's own earlier rounds,
   in one mode (the one played most in the last 30 days): the last 5 rounds against up to 20 before them.
   Up or down is only said when the difference is too big to be luck (Mann-Whitney test, two-sided 5%).
   Used by Progress and the skill pages.
*/
const VD_RECENT = 5, VD_USUAL = 20, VD_MIN = 5, VD_SKIP = 3; // 5 recent rounds, 5 to 20 usual ones, and the first 3 rounds never count
const VD_NEED = VD_RECENT + VD_MIN + VD_SKIP; // 13 rounds before a game gets a verdict
const VD_LIMIT = { 5: 2, 6: 3, 7: 5, 8: 6, 9: 7, 10: 8, 11: 9, 12: 11, 13: 12, 14: 13, 15: 14, 16: 15, 17: 17, 18: 18, 19: 19, 20: 20 };
// the rounds that are still saved one by one, without the first 3 ever played
const vdRounds = s => s.hist.slice(VD_SKIP).filter(e => !e[2]);
function vdOf(g, s) {
  const kept = vdRounds(s), rounds = rankHist(g, kept).map(e => e[1]);
  if (rounds.length < VD_RECENT + VD_MIN) return { v: "wait", need: Math.max(1, VD_NEED - s.plays) };
  const now = rounds.slice(-VD_RECENT), usual = rounds.slice(-VD_RECENT - VD_USUAL, -VD_RECENT), lo = PROG_DIR(g) === "lo";
  let win = 0, lose = 0;
  now.forEach(a => usual.forEach(b => { if (a === b) { win += .5; lose += .5; } else if (lo ? a < b : a > b) win++; else lose++; }));
  const c = VD_LIMIT[usual.length];
  return { v: lose <= c ? "up" : win <= c ? "down" : "level", now: vdMiddle(g, kept.slice(-VD_RECENT)), before: vdMiddle(g, kept.slice(-VD_RECENT - VD_USUAL, -VD_RECENT)), n: usual.length };
}
// where a line of moving middles starts: at its first full five, and past the first 3 rounds ever as long as enough line is left
const vdStart = n => n >= VD_NEED ? VD_SKIP + VD_RECENT - 1 : Math.min(n - 1, VD_RECENT - 1);
// "usual before": the middle half of the rounds before the last five, [low, high]; null while there is no verdict
function vdBand(g, s) {
  if (s.rating || vdOf(g, s).v === "wait") return null;
  const old = vdRounds(s).slice(-VD_RECENT - VD_USUAL, -VD_RECENT).map(e => e[1]).sort((a, b) => a - b), q = f => old[Math.round((old.length - 1) * f)];
  return [q(.25), q(.75)];
}
// "now", round by round: the middle of the five rounds up to each one. A rating or an old average stands for itself
const vdMiddles = (g, h, rating) => h.map((e, i) => { const w = h.slice(Math.max(0, i - VD_RECENT + 1), i + 1); return rating || w.some(x => x[2]) ? e[1] : vdMiddle(g, w); });
// the middle of the last five rounds, always a score that was really made
const vdUsual = (g, s) => vdMiddle(g, s.hist.slice(-VD_RECENT));
function vdMiddle(g, hist) {
  const r = rankHist(g, hist).map((e, i) => [e[1], hist[i][1]]).sort((a, b) => a[0] - b[0]);
  return r[Math.floor((r.length - 1) / 2)][1];
}
// how far the middle of the last five rounds is from the middle of the earlier ones: "3.2s faster", "2 fewer", "4 higher"
function vdGap(g, r) {
  const d = Math.round(Math.abs(r.now - r.before) * 10) / 10, up = r.v === "up", lo = PROG_DIR(g) === "lo";
  if (g.id === "nback") { const [a, b] = [r.now, r.before].map(x => g.fmt(x).split(" · ")); return a[0] === b[0] ? `${a[1]}, was ${b[1]}` : `was ${b[0]}`; }
  if (!d || (r.now > r.before) !== (up !== lo)) return up ? "better" : "worse"; // the middles can tie while the rounds around them moved
  if (g.id === "pairs") return d + (up ? " fewer" : " more");
  return lo ? `${d < 60 ? d + "s" : g.fmt(d)} ${up ? "faster" : "slower"}` : d + (up ? " higher" : " lower");
}
// a score as it is printed: whole numbers, tenths of a second in Number Hunt. What is drawn stands where its printed number says
const vdShown = (g, v) => g.id === "nback" ? v : g.id === "schulte" ? Math.round(v * 10) / 10 : Math.round(v);
// a lane's rail, in %: the thick segment (your usual range) is always the same stretch, and inside it everything is drawn to scale: a score equal to one end stands on that end.
// Past the segment the way gets slowly longer, so nothing runs off. A range of one single score is a short segment with that score in its middle
const LANE_LO = 22, LANE_HI = 62, LANE_ONE = 6;
const laneSeg = (g, band) => vdShown(g, band[0]) === vdShown(g, band[1]) ? [42 - LANE_ONE, 42 + LANE_ONE] : [LANE_LO, LANE_HI];
function lanePlace(g, v, band) {
  const levels = new Set([v, ...band].map(Math.floor)).size > 1, k = x => g.rank && levels ? g.rank(x) : vdShown(g, x); // N-Back: one level is a scale in %, two levels need the game's own order
  const [a, b] = band.map(k), x = k(v), w = Math.max(b - a, Math.abs(b) * .06, .1), [l, r] = laneSeg(g, band), far = d => d / (d + .8 * w), hi = PROG_DIR(g) !== "lo";
  if (x > b || x < a) { const d = x > b ? x - b : a - x; return x > b === hi ? r + far(d) * (96 - r) : l - far(d) * (l - 4); }
  const t = a === b ? .5 : (x - a) / (b - a); return l + (hi ? t : 1 - t) * (r - l);
}
// what a verdict means, in one sentence: said when a lane is opened. r = vdOf(), x and band as below
function vdMeans(r, g, x, band) {
  if (r.v === "up") return `Clearly up: your last five rounds beat the ${r.n} before them by more than luck would explain.`;
  if (r.v === "down") return `Down: your last five rounds fell below the ${r.n} before them by more than bad luck would explain.`;
  const [l, h] = laneSeg(g, band);
  return x > h + .01 || x < l - .01 ? `${x > h ? "Better" : "Worse"} than usual, but five rounds can still do that by luck.` : "Steady: your last five rounds are inside your normal ups and downs.";
}
// a verdict in two words. r = { v } from vdOf(), x = where the marker stands (lanePlace) on the rail of this band; for times and counts "above usual" would point the wrong way, so they say it plainly
function laneWord(g, r, x, band) {
  if (r.v === "up") return trArw(true) + "Clearly up"; if (r.v === "down") return trArw(false) + "Down";
  const [l, h] = band ? laneSeg(g, band) : [LANE_LO, LANE_HI], off = x > h + .01 ? 1 : x < l - .01 ? -1 : 0; if (!off) return "Steady";
  if (PROG_DIR(g) !== "lo") return off > 0 ? "Above usual" : "Below usual";
  return g.id === "pairs" ? off > 0 ? "Fewer moves" : "More moves" : off > 0 ? "A bit faster" : "A bit slower";
}
const vdLast = s => s.hist[s.hist.length - 1][0];
// everything Progress says about one game
function gameReport(g) {
  const all = progSeries(g); if (!all.length) return { g, all };
  const since = Date.now() - 30 * 864e5, recent = s => s.hist.filter(e => e[0] >= since).length;
  const byPlay = l => l.slice().sort((a, b) => recent(b) - recent(a) || (recent(a) ? 0 : b.plays - a.plays) || vdLast(b) - vdLast(a))[0];
  const own = all.filter(s => !s.legacy), rating = own.find(s => s.rating), test = byPlay(own.filter(s => !s.rating));
  const shown = rating || test || all[0], out = { g, all, s: shown, rating: !!rating, stale: vdLast(shown) < since };
  out.test = test && test !== shown ? test : null;
  if (test) Object.assign(out, vdOf(g, test));
  if (rating) {
    const now = g.id === "coach" && coachElo() ? Math.round(coachElo()) : shown.hist[shown.hist.length - 1][1], old = shown.hist.filter(e => e[0] <= since).pop();
    out.value = now; out.gain = old ? Math.round(now - old[1]) : null;
  } else out.value = vdUsual(g, shown);
  return out;
}
const skillReport = rs => ({ up: rs.filter(r => r.v === "up"), down: rs.filter(r => r.v === "down"), level: rs.filter(r => r.v === "level"), wait: rs.filter(r => r.v === "wait") });
