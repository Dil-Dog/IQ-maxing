/* ABOUT THIS FILE
   The rail that says where a game stands against its own usual: Progress lays one under each skill (skill-lanes.js).
   Your usual range lies on it as a band, the middle of your last five rounds is one bold mark, and on a skill that clearly moved a bar runs from the band to the mark.
   Better is to the right. A part of verdicts.js, which works out the places (lanePlace()).
     skillLead(rs)              the one game a skill is judged by
     railMarks(g, s, now, band, moved) what lies on the rail
*/
// the game a lane is about: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l.find(r => r.v === "level") || l[0];
}
function railMarks(g, s, now, band, moved) {
  const { x, l, r } = lanePlace(g, now, band, moved ? s.hist.slice(-VD_RECENT).map(e => e[1]) : []), side = laneSide(g, now, band), bar = (a, b, c) => `<i class="${c}" style="left:${a.toFixed(2)}%;width:${(b - a).toFixed(2)}%"></i>`;
  return bar(l, r, "us") + (moved ? side > 0 ? bar(r, x, "far") : side < 0 ? bar(x, l, "far") : "" : "") + `<i class="ndl" style="left:${x.toFixed(2)}%"></i>`;
}
