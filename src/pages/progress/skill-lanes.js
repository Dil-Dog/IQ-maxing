/* ABOUT THIS FILE
   Progress, the six skills on one instrument, set into the hill under the statue: one lane for each skill, all built the same.
   Upper line: skill, a rail with the marker on it, the score. Lower line: game, your usual score right under its tick, the verdict in words.
   The marker and the score are the same thing, the middle of the last five rounds (the heading says so); the tick and the number under it are the middle
   of the rounds before, and the thick segment is where half of those fell. All are placed from the numbers as printed (lanePlace() in verdicts.js).
   Three verdicts: up, usual, down (laneWord()). Clearly up or down is a solid badge with a solid bar from the tick to the marker: the gain told in the headline. A marker past
   the segment without that could still be luck: "Up so far", pale word and pale bar. Inside the segment: "Usual", no color. The best stands first, the worst last. A tap opens a lane and says what its word means.
   A part of answer.js; the look is in themes/lab/screens/progress-skills.css.
*/
// the game a lane is about: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l.find(r => r.v === "level") || l[0];
}
// how far the middle moved: "+20", "3.5s faster"; "" when the middles tie or point the other way, though the rounds around them clearly moved
function laneGain(g, r) {
  const better = PROG_DIR(g) === "lo" ? r.now < r.before : r.now > r.before; if (r.now === r.before || better !== (r.v === "up")) return "";
  const sign = r.now > r.before ? "+" : "−";
  if (g.id === "nback") { const [a, b] = [r.now, r.before].map(x => g.fmt(x).split(" · ").map(parseFloat)); return a[0] === b[0] ? sign + Math.abs(a[1] - b[1]) : sign + plural(Math.abs(a[0] - b[0]), "level"); }
  const d = Math.round(Math.abs(r.now - r.before) * 10) / 10, up = r.v === "up"; if (PROG_DIR(g) !== "lo") return sign + d;
  return g.id === "pairs" ? d + (up ? " fewer" : " more") : `${d < 60 ? d + "s" : g.fmt(d)} ${up ? "faster" : "slower"}`;
}
// which side of its usual range the game's marker is on
function laneAt(r) { const s = r.test || r.s, b = vdBand(r.g, s); return b ? laneSide(r.g, lanePlace(r.g, r.now, b), b) : 0; }
function skillLane({ c, r }) {
  const name = sub => `${catIco(c.k)}<b class="lnn">${c.name}</b><small class="lng">${sub}</small>`;
  if (!r) return `<div class="lane none"><a class="lnk" href="#skill-${c.k}" aria-label="${c.name}: not played yet">${name("")}<span class="lnt" aria-hidden="true"></span></a></div>`;
  const g = r.g, s = r.test || r.s, band = vdBand(g, s), now = r.now ?? vdUsual(g, s), [val, unit] = bigScore(s, now), nb = g.id === "nback", big = nb && band ? unit : val;
  const x = band ? lanePlace(g, now, band) : 0, mid = band ? lanePlace(g, r.before, band) : 0, seg = band && laneSeg(g, band), mode = nb && band ? val : s.label === "All rounds" ? "" : s.label;
  const usual = band ? rtNum(g, r.before, nb && Math.floor(r.before) !== Math.floor(now)) : "", side = band ? laneSide(g, x, band) : 0, word = band ? laneWord(r, side) : r.need ? plural(r.need, "more round") : "Rating", cls = r.v === "up" || r.v === "down" ? r.v : side ? side > 0 ? "hi" : "lo" : "", f = v => v.toFixed(2);
  const said = band ? `${word}, now ${s.fmt(now)}, usually ${usual}` : r.need ? `${word} to see a trend` : `rating ${s.fmt(now)}`;
  return `<div class="lane ${cls}"><button class="lnk" aria-expanded="false" aria-label="${c.name}, ${g.name}: ${said}">${name(g.name + (nb && mode ? `, ${mode}` : ""))}
    <span class="lnt" aria-hidden="true">${band ? `<i class="us" style="left:${seg[0]}%;width:${seg[1] - seg[0]}%"></i>${cls ? `<i class="far" style="left:${f(Math.min(x, mid))}%;width:${f(Math.abs(x - mid))}%"></i>` : ""}<i class="mid" style="left:${f(mid)}%"></i><i class="ndl" style="left:${f(x)}%"></i>` : ""}</span><b class="lnv">${big}</b>
    <small class="lnr" aria-hidden="true"${band ? ` style="margin-left:${f(mid)}%"` : ""}>${usual}</small><em class="lnw">${word}</em></button>
    <div class="lnx" hidden>${band ? `<p>${vdMeans(r, side)}</p>` : ""}${moveTrace(g, s, { now: `now ${big}`, usual: `usual ${usual}`, dates: true })}<a href="#skill-${c.k}">All ${c.name} games<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></a></div></div>`;
}
function skillTiles(rs, total) {
  const all = CATS.map(c => ({ c, r: skillLead(rs.filter(r => r.g.cat === c.k)) })), v = x => x.r && x.r.v, rank = x => v(x) === "up" ? 3 : v(x) === "down" ? -3 : v(x) !== "level" ? -9 : laneAt(x.r);
  return `<div class="lanes">${total ? `<p class="lnh"><span><i class="ndl"></i>last five rounds</span><span aria-hidden="true"><i class="mid"></i>usual</span><span aria-hidden="true">better<svg viewBox="0 0 12 10"><path d="M1 5h9M6.500 1.500 10 5 6.500 8.500"/></svg></span></p>` : ""}${all.sort((a, b) => rank(b) - rank(a)).map(skillLane).join("")}</div>`;
}
// one lane is open at a time
function laneTap(b) {
  const x = b.nextElementSibling, on = x.hidden;
  $$(".lane .lnx").forEach(e => { e.hidden = true; e.previousElementSibling.setAttribute("aria-expanded", false); });
  x.hidden = !on; b.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less");
}
