/* ABOUT THIS FILE
   The rail that says where a game stands against its own usual: Progress lays one under each skill (skill-lanes.js), a skill's page one under each game (games-list/skill-page.js).
   Your usual range lies on it as a band, the upright mark is the middle of your last five rounds, better is to the right. A part of verdicts.js, which works out the places (lanePlace()).
     skillLead(rs)            the one game a skill is judged by
     railMarks(g, now, band)  what lies on the rail
     RAIL_KEY                 the three words that explain it
*/
// the game a lane is about: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l.find(r => r.v === "level") || l[0];
}
// what lies on a rail: the usual range, the way from its end to a marker past it, the marker
function railMarks(g, now, band) {
  const { x, l, r } = lanePlace(g, now, band), side = laneSide(g, now, band), f = v => v.toFixed(2), bar = (a, b, c) => `<i class="${c}" style="left:${f(a)}%;width:${f(b - a)}%"></i>`;
  return bar(l, r, "us") + (side > 0 ? bar(r, x, "far") : side < 0 ? bar(x, l, "far") : "") + `<i class="ndl" style="left:${f(x)}%"></i>`;
}
// what the marks on a rail are; a skill's page uses it too
const RAIL_KEY = `<span><i class="ndl"></i>last five rounds</span><span><i class="us"></i>your usual</span><span>better<svg viewBox="0 0 12 10" aria-hidden="true"><path d="M1 5h9M6.500 1.500 10 5 6.500 8.500"/></svg></span>`;
