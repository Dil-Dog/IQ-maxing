/* ABOUT THIS FILE
   The rail that says where a game stands against its own usual: Progress lays one under each skill (skill-lanes.js).
   A band lies on it, your normal ups and downs, with a notch in its middle, your usual. One bold mark says where your last five rounds are; on a skill that clearly moved it stands
   past the band, and a bar runs there. Better is to the right. A part of verdicts.js, which works out the place (lanePlace()).
     skillLead(rs)   the one game a skill is judged by
     railMarks(r)    what lies on the rail; r = gameReport()
*/
// the game a lane is about: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l.find(r => r.v === "level") || l[0];
}
function railMarks(r) {
  const x = lanePlace(r.at), bar = (a, b, c) => `<i class="${c}" style="left:${a.toFixed(2)}%;width:${(b - a).toFixed(2)}%"></i>`;
  return bar(LANE_L, LANE_R, "us") + (r.v === "up" ? bar(LANE_R, x, "far") : r.v === "down" ? bar(x, LANE_L, "far") : "") + `<i class="ndl" style="left:${x.toFixed(2)}%"></i>`;
}
