/* ABOUT THIS FILE
   The rail that says where a game stands against its own usual: Progress lays one under each skill (skill-lanes.js).
   A band lies on it, your normal ups and downs, with a notch in its middle, your usual. One bold mark says where your last five rounds are; on a skill that clearly moved it stands
   past the band, and a bar runs there. Better is to the right. A part of verdicts.js, whose test decides both the word and which side of the band's end the mark is on.
     skillLead(rs)   the one game a skill is judged by
     railSide(rs)    where the band lies on this visit, the same on all six rails: rs = the games shown
     railMarks(r)    what lies on the rail; r = gameReport()
*/
// the game a lane is about: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l.find(r => r.v === "level") || l[0];
}
// All in % of the rail. The band is RAIL_BAND to each side of its notch: what five rounds can do by luck. When nothing is clearly down it lies to the left, so a gain has room to run; else in the middle
const RAIL_BAND = 20; let railMid = 50;
const railSide = rs => { railMid = rs.some(r => r && r.v === "up") && !rs.some(r => r && r.v === "down") ? 28 : 50; };
// how far the middle of the last five moved, counted in your normal spread (half the width of the middle half of your usual rounds)
function railGain(r) { const [lo, hi, mid] = vdBand(r.g, r.test || r.s), d = Math.abs(r.now - mid), w = (hi - lo) / 2; return w ? d / w : d ? 2 : 0; }
/* inside the band the mark goes by `at` (vdOf): between -1 and 1 it is always short of the band's end. Past it, once the game has clearly moved, it runs on: a step for being clear of the band, and then as far as the scores really moved */
function railPlace(r) {
  if (r.v === "level") return railMid + (RAIL_BAND - 3) * r.at;
  const s = r.v === "up" ? 1 : -1, end = (s > 0 ? 100 : 0) - s * 2.5, room = Math.abs(end - railMid) - RAIL_BAND;
  return railMid + s * (RAIL_BAND + room * (.3 + .7 * Math.min(1, railGain(r) / 2.5)));
}
function railMarks(r) {
  const x = railPlace(r), l = railMid - RAIL_BAND, h = railMid + RAIL_BAND, bar = (a, b, c) => `<i class="${c}" style="left:${a.toFixed(2)}%;width:${(b - a).toFixed(2)}%"></i>`;
  return bar(l, h, "us") + (r.v === "up" ? bar(h, x, "far") : r.v === "down" ? bar(x, l, "far") : "") + `<i class="ndl" style="left:${x.toFixed(2)}%"></i>`;
}
