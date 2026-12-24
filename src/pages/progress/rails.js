/* ABOUT THIS FILE
   The rail that says where a game stands against its own usual: Progress lays one under each skill (skill-lanes.js).
   Your usual range lies on it as a band. A skill that clearly moved shows its last five rounds as five upright marks, the middle one tall; the others show that middle alone,
   one bold mark. Better is to the right. A part of verdicts.js, which works out the places (lanePlace()).
     skillLead(rs)              the one game a skill is judged by
     lastFive(g, s)             the last five scores as [score, how many rounds ago], worst first; the third is the middle one, the score that is printed
     fiveMarks(xs, ago, gap, lo, hi) their marks at the places xs (%), equal scores side by side (gap apart), kept between lo and hi; an older round is fainter
     railMarks(g, s, now, band, gap) what lies on the rail; without a gap only the one bold mark
*/
// the game a lane is about: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l.find(r => r.v === "level") || l[0];
}
function lastFive(g, s) {
  const e = s.hist.slice(-VD_RECENT), o = rankHist(g, e).map((r, i) => [r[1], e[i][1], e.length - 1 - i]).sort((a, b) => PROG_DIR(g) === "lo" ? b[0] - a[0] : a[0] - b[0]);
  return o.map(x => [x[1], x[2]]);
}
function fiveMarks(xs, ago, gap, lo = 0, hi = 100) {
  const x = xs.slice(), m = x.length >> 1;
  for (let i = m + 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1] + gap * (i === m + 1 ? 1.35 : 1));
  for (let i = m - 1; i >= 0; i--) x[i] = Math.min(x[i], x[i + 1] - gap * (i === m - 1 ? 1.35 : 1));
  // at an end of the rail they stand one after the other, away from it
  for (let i = x.length - 1, m = hi; i >= 0; i--, m -= gap) x[i] = Math.min(x[i], m);
  for (let i = 0, m = lo; i < x.length; i++, m += gap) x[i] = Math.max(x[i], m);
  const t = xs[m] >= hi ? x.length - 1 : xs[m] <= lo ? 0 : m; // equal scores can change places: the tall one stands at the end itself
  return x.map((p, i) => `<i class="${i === t ? "ndl" : "tk5"}" style="left:${p.toFixed(2)}%${i === t ? "" : `;opacity:${(1 - ago[i] * .17).toFixed(2)}`}"></i>`).join("");
}
function railMarks(g, s, now, band, gap) {
  if (!gap) { const p = lanePlace(g, now, band); return `<i class="us" style="left:${p.l}%;width:${p.r - p.l}%"></i><i class="ndl" style="left:${p.x.toFixed(2)}%"></i>`; }
  const last = lastFive(g, s), five = last.map(e => e[0]), { x, l, r } = lanePlace(g, now, band, five), side = laneSide(g, now, band), bar = (a, b, c) => `<i class="${c}" style="left:${a.toFixed(2)}%;width:${(b - a).toFixed(2)}%"></i>`;
  return bar(l, r, "us") + (side > 0 ? bar(r, x, "far") : side < 0 ? bar(x, l, "far") : "") + fiveMarks(five.map(v => lanePlace(g, v, band, five).x), last.map(e => e[1]), gap);
}
