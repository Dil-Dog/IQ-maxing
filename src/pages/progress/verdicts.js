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
// "usual before": the middle half of the rounds before the last five and their middle, [low, high, middle]; null while there is no verdict
function vdBand(g, s) {
  if (s.rating || vdOf(g, s).v === "wait") return null;
  const h = vdRounds(s).slice(-VD_RECENT - VD_USUAL, -VD_RECENT), old = h.map(e => e[1]).sort((a, b) => a - b), q = f => old[Math.round((old.length - 1) * f)];
  return [q(.25), q(.75), vdMiddle(g, h)];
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
// a lane's rail, in %: your usual score is always its middle, so all six ticks stand in one line; better is to the right. The way from it is drawn to scale
// near the middle and gets slowly longer farther out, so nothing runs off. The segment is where the middle half of the earlier rounds fell. A score equal to one
// end of it stands a little inside that end, because it is one of your usual scores; the first score past it stands clear outside
const LANE_WAY = 46, LANE_ONE = 8, LANE_GAP = 5;
// the numbers a lane compares, bigger = better: scores as printed, or N-Back's own order when more than one level is in play
function laneNums(g, v, band) {
  const all = [v, ...band], levels = new Set(all.map(Math.floor)).size > 1, hi = PROG_DIR(g) === "lo" ? -1 : 1;
  const [x, a, b, m] = all.map(n => hi * (g.rank && levels ? g.rank(n) : vdShown(g, n))); return { x, m, lo: Math.min(a, b), hi: Math.max(a, b) };
}
// where the segment and the marker of score v stand: { x, l, r }
function lanePlace(g, v, band) {
  const n = laneNums(g, v, band), w = Math.max(n.hi - n.lo, Math.abs(n.m) * .06, .1), at = y => 50 + LANE_WAY * (y - n.m) / (Math.abs(y - n.m) + w), l = Math.min(50 - LANE_ONE, at(n.lo)), r = Math.max(50 + LANE_ONE, at(n.hi)), x = at(n.x);
  return { l, r, x: n.x === n.m ? 50 : n.x > n.hi ? Math.max(r + LANE_GAP, x) : n.x < n.lo ? Math.min(l - LANE_GAP, x) : Math.max(l + LANE_GAP, Math.min(r - LANE_GAP, x)) };
}
// where score v is: 1 past your usual range on the better side, -1 on the worse side, 0 inside it
const laneSide = (g, v, band) => { const n = laneNums(g, v, band); return n.x > n.hi ? 1 : n.x < n.lo ? -1 : 0; };
// a verdict in words. There are three: up, usual, down. "Clearly" is said only when the test above says so; past the range without it is "so far", because five rounds can do that by luck
const laneWord = (r, side) => r.v === "up" ? "Clearly up" : r.v === "down" ? "Clearly down" : ["Down so far", "Usual", "Up so far"][side + 1];
// what that means, in one sentence: said when a lane is opened. r = vdOf()
function vdMeans(r, side) {
  if (r.v === "up") return `Clearly up: your last five rounds beat the ${r.n} before them by more than luck would explain.`;
  if (r.v === "down") return `Clearly down: your last five rounds fell below the ${r.n} before them by more than bad luck would explain.`;
  return side ? `${side > 0 ? "Up" : "Down"} so far: ${side > 0 ? "better" : "worse"} than usual, but five rounds can still do that by luck. More rounds will tell.` : "Usual: your last five rounds are inside your normal ups and downs.";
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
