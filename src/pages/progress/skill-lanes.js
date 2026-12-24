/* ABOUT THIS FILE
   Progress, the six skills on the dark hill under the statue: one lane for each. The best stands first, the worst last.
   A skill that is clearly up or down is told in full: its game, "34% to 54%" (your usual, then the middle of your last five rounds) and a wide rail under it.
   The others are one quiet line: the name, a short rail and the score, and under them the game that score is from with one plain word ("Rotation, a bit above usual"). On the rails (rails.js) your usual range is a band; a skill that
   moved has a bar from there to its mark, the middle of its last five rounds. The band of the first lane has its name on it; a list where nothing moved has a legend over it instead. Before any round every rail has an empty place where the band will lie, and one line says when (laneFirst).
   A tap opens a lane: its game, what its verdict means, its line of rounds. A part of answer.js; the look is in themes/lab/screens/progress-skills.css.
*/
// how far the middle moved: "+20 points of accuracy", "3.5s faster"; "" when the middles tie or point the other way, though the rounds around them clearly moved
function laneGain(g, r) {
  const better = PROG_DIR(g) === "lo" ? r.now < r.before : r.now > r.before; if (r.now === r.before || better !== (r.v === "up")) return "";
  const sign = r.now > r.before ? "+" : "−";
  if (g.id === "nback") { const [a, b] = [r.now, r.before].map(x => g.fmt(x).split(" · ").map(parseFloat)); return a[0] === b[0] ? `${sign + plural(Math.abs(a[1] - b[1]), "point")} of accuracy` : sign + plural(Math.abs(a[0] - b[0]), "level"); }
  const d = Math.round(Math.abs(r.now - r.before) * 10) / 10, up = r.v === "up"; if (PROG_DIR(g) !== "lo") return sign + d;
  return g.id === "pairs" ? d + (up ? " fewer" : " more") : `${d < 60 ? d + "s" : g.fmt(d)} ${up ? "faster" : "slower"}`;
}
// which side of its usual range the game's marker is on
function laneAt(r) { const s = r.test || r.s, b = vdBand(r.g, s); return b ? laneSide(r.g, r.now, b) : 0; }
// "60" and "pts", "13" and "solved", "10/12" alone. N-Back is told by its accuracy while the level is the same
function laneScore(g, s, v, whole) {
  if (g.id === "nback") return whole ? [bigScore(s, v)[0], ""] : [rtNum(g, v), ""];
  if (s.rating) return [String(Math.round(v)), "rating"];
  return [bigScore(s, v)[0], tileUnit(g, v)];
}
const laneNum = ([n, u]) => `${n}${u ? `<small>${u}</small>` : ""}`;
function skillLane({ c, r }) {
  const name = sub => `${catIco(c.k)}<span class="lnn"><b>${c.name}</b>${sub ? `<small>${sub}</small>` : ""}</span>`;
  if (!r) return `<div class="lane none"><a class="lnk" href="#skill-${c.k}" aria-label="${c.name}: not played yet">${name("")}<span class="lnt" aria-hidden="true"><i class="us"></i></span><span class="lnv" aria-hidden="true"></span></a></div>`;
  const g = r.g, s = r.test || r.s, band = vdBand(g, s), now = r.now ?? vdUsual(g, s), moved = band && (r.v === "up" || r.v === "down"), nb = g.id === "nback";
  const level = nb && s.fmt(now).split(" · ")[0], other = nb && band && Math.floor(r.before) !== Math.floor(now), side = band ? laneSide(g, now, band) : 0, word = band ? laneWord(r, side) : r.need ? plural(r.need, "more round") : "Rating";
  const to = laneScore(g, s, now, nb && (other || !band)), from = band ? laneScore(g, s, r.before, other)[0] : "", what = g.name + (nb ? `, ${level}` : "");
  const said = band ? `${word}, last five rounds ${s.fmt(now)}, usually ${s.fmt(r.before)}` : r.need ? `${word} to see a trend` : `rating ${s.fmt(now)}`;
  return `<div class="lane${moved ? " tall " + r.v : ""}"><button class="lnk" aria-expanded="false" aria-label="${c.name}, ${g.name}: ${said}">${name(moved ? what : `${g.name}, ${word.charAt(0).toLowerCase() + word.slice(1)}`)}
    <span class="lnt" aria-hidden="true">${band ? railMarks(g, s, now, band, moved) : ""}</span><b class="lnv">${from && moved && from !== to[0] ? `<i>${from} to </i>` : ""}${laneNum(moved ? [to[0], ""] : to)}</b></button>
    <div class="lnx" hidden><p><b>${what}</b>${band ? vdMeans(r, side) : r.need ? `${word} to see a trend.` : "This is a rating."}</p>${moveTrace(g, s, { now: `last five ${to[0]}`, usual: `usual ${from}`, dates: true })}<a href="#skill-${c.k}">All ${c.name} games<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></a></div></div>`;
}
// the legend, for a list where no skill moved: short rails have no room for a name on the band
const laneKey = any => any ? `<p class="lnkey"><span><i class="us"></i>your usual</span><span><i class="ndl"></i>last five rounds</span><b>better<svg viewBox="0 0 22 10" aria-hidden="true"><path d="M1 5h19M16 1l4 4-4 4"/></svg></b></p>` : "";
// before any round: what the empty places on the rails are for
const laneFirst = `<p class="lnkey"><span><i class="us"></i>Your usual shows here after ${VD_NEED} rounds of a game</span></p>`;
function skillTiles(rs) {
  const all = CATS.map(c => ({ c, r: skillLead(rs.filter(r => r.g.cat === c.k)) })), v = x => x.r && x.r.v, rank = x => v(x) === "up" ? 3 : v(x) === "down" ? -3 : v(x) !== "level" ? -9 : laneAt(x.r);
  const n = all.filter(x => /up|down/.test(v(x))).length;
  return (all.some(x => x.r) ? laneKey(!n && all.some(x => x.r && v(x) === "level")) : laneFirst) + `<div class="lanes${n > 3 ? " many" : ""}${n ? " named" : ""}">${all.sort((a, b) => rank(b) - rank(a)).map(skillLane).join("")}</div>`;
}
// one lane is open at a time
function laneTap(b) {
  const x = b.nextElementSibling, on = x.hidden;
  $$(".lane .lnx").forEach(e => { e.hidden = true; e.previousElementSibling.setAttribute("aria-expanded", false); });
  x.hidden = !on; b.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less");
}
