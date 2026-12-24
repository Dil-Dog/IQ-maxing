/* ABOUT THIS FILE
   Progress, the six skills on the dark hill under the statue: one lane for each. The best stands first, the worst last.
   All six stand on one grid of three columns, two lines each: the skill and its game; the rail (rails.js), and under it by how much when a skill is clearly up or down (else the mark says it, and the legend names the band); the middle of the last five rounds and your usual one. N-Back says its level there ("54%, at 3-back") and its usual under the rail. Mate Finder keeps its name: "13 in Rush".
   A skill that is clearly up or down is told louder (green or red, a larger score), never in another place. Over the list a legend names the band and the mark; "last five" stands as the head of the column of scores, because that is what they are too. Before any round every rail has an empty place where the band will lie, and one line says when (laneFirst).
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
// the same under a rail, short: "Up 20 points", "Up 4 solved", "3.5s faster"; the plain verdict when the middles don't say it
function laneMove(g, r) {
  const t = laneGain(g, r).replace(" of accuracy", ""); if (!t) return laneWord(r);
  if (!/^[+−]/.test(t)) return g.id === "pairs" ? t + " moves" : t;
  const u = tileUnit(g, r.now), n = t.slice(1); return `${t[0] === "+" ? "Up" : "Down"} ${n}${u ? " " + (u === "pts" ? n === "1" ? "point" : "points" : u) : ""}`;
}
// "60" and "pts", "13" and "solved", "10/12" alone. N-Back is told by its accuracy while the level is the same
function laneScore(g, s, v, whole) {
  if (g.id === "nback") return whole ? [bigScore(s, v)[0], ""] : [rtNum(g, v), ""];
  if (s.rating) return [String(Math.round(v)), "rating"];
  return [bigScore(s, v)[0], tileUnit(g, v)];
}
function skillLane({ c, r }) {
  const col = (cls, top, sub) => `<span class="${cls}"><b>${top}</b><small>${sub}</small></span>`;
  if (!r) return `<div class="lane none"><a class="lnk" href="#skill-${c.k}" aria-label="${c.name}: not played yet">${catIco(c.k)}<span class="lnn"><b>${c.name}</b></span><span class="lnr" aria-hidden="true"><span class="lnt"><i class="us" style="left:${railMid - RAIL_BAND}%;width:${2 * RAIL_BAND}%"></i></span></span></a></div>`;
  const g = r.g, s = r.test || r.s, band = vdBand(g, s), now = r.now ?? vdUsual(g, s), moved = band && (r.v === "up" || r.v === "down"), nb = g.id === "nback";
  const level = nb && s.fmt(now).split(" · ")[0], other = nb && band && Math.floor(r.before) !== Math.floor(now), word = band ? laneWord(r) : r.need ? plural(r.need, "more round") : "Rating";
  const to = laneScore(g, s, now, nb && (other || !band)), from = band ? laneScore(g, s, r.before, other)[0] : "", what = g.name + (nb && other ? `, ${level}` : ""), rush = g.id === "mate" && !s.rating, unit = band && to[1] ? `<i>${rush ? "in Rush" : to[1]}</i>` : "";
  const same = band && nb && !other, gain = moved ? laneMove(g, r) : ""; // N-Back on one level: "54%, at 3-back" as on Today, and under the rail where from
  const said = band ? `${word}, last five rounds ${s.fmt(now)}, usually ${s.fmt(r.before)}` : r.need ? `${word} to see a trend` : `rating ${s.fmt(now)}`;
  return `<div class="lane${moved ? " moved " + r.v : ""}"><button class="lnk" aria-expanded="false" aria-label="${c.name}, ${g.name}: ${said}">${catIco(c.k)}${col("lnn", c.name, what)}
    <span class="lnr${band && !moved ? " still" : ""}" aria-hidden="true"><span class="lnt">${band ? railMarks(r) : ""}</span>${band && !moved ? "" : `<small>${moved ? same && /^(Up|Down)/.test(gain) ? `${gain.split(" ")[0]} from ${from}` : gain : word}</small>`}</span>${col("lnv", to[0] + unit, same ? `at ${level}` : band ? `usual ${from}` : to[1])}</button>
    <div class="lnx" hidden><p><b>${rush ? "Mate Finder, Puzzle Rush" : what}</b>${band ? vdMeans(r) : r.need ? `${word} to see a trend.` : "This is a rating."}</p>${moveTrace(g, s, { now: `last five ${to[0]}`, usual: `usual ${from}`, dates: true })}<a href="#skill-${c.k}">All ${c.name} games<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></a></div></div>`;
}
// the legend: what the band and the mark are, each over its own column
const laneKey = `<p class="lnkey"><span><i class="us"></i>your usual</span><span><i class="ndl"></i>last five</span></p>`;
// before any round: what the empty places on the rails are for
const laneFirst = `<p class="lnkey"><span><i class="us"></i>Your usual shows here after ${VD_NEED} rounds of a game</span></p>`;
function skillTiles(rs) {
  const all = CATS.map(c => ({ c, r: skillLead(rs.filter(r => r.g.cat === c.k)) })), v = x => x.r && x.r.v, rank = x => v(x) === "up" ? 9 + x.r.at : v(x) === "down" ? -9 + x.r.at : v(x) !== "level" ? -99 : x.r.at;
  const l = all.sort((a, b) => rank(b) - rank(a));
  return (all.some(x => x.r) ? laneKey : laneFirst) + `<div class="lanes">${l.map(skillLane).join("")}</div>`;
}
// one lane is open at a time
function laneTap(b) {
  const x = b.nextElementSibling, on = x.hidden;
  $$(".lane .lnx").forEach(e => { e.hidden = true; e.previousElementSibling.setAttribute("aria-expanded", false); });
  x.hidden = !on; b.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less");
}
