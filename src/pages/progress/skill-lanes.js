/* ABOUT THIS FILE
   Progress, the six skills on the dark hill under the statue: one lane for each. The best stands first, the worst last.
   A skill that is clearly up or down is told in full: its game, "34% to 54%" (your usual, then the middle of your last five rounds) and a wide rail under it.
   The others are one quiet line: the name, a short rail, the score. The rails (rails.js) show your usual range as a band and your last five rounds as marks,
   so a clear gain (five marks close together past the band) looks different from a lucky one (spread out, some back in the band). The first lane says in words what is what.
   Between the two kinds stands "No clear change yet": five good rounds can be luck, also when they stand far to the right.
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
function skillLane({ c, r }, i) {
  const name = sub => `${catIco(c.k)}<span class="lnn"><b>${c.name}</b>${sub ? `<small>${sub}</small>` : ""}</span>`;
  if (!r) return `<div class="lane none"><a class="lnk" href="#skill-${c.k}" aria-label="${c.name}: not played yet">${name("")}<span class="lnt" aria-hidden="true"></span><span class="lnv" aria-hidden="true"></span></a></div>`;
  const g = r.g, s = r.test || r.s, band = vdBand(g, s), now = r.now ?? vdUsual(g, s), moved = band && (r.v === "up" || r.v === "down"), nb = g.id === "nback";
  const level = nb && s.fmt(now).split(" · ")[0], other = nb && band && Math.floor(r.before) !== Math.floor(now), side = band ? laneSide(g, now, band) : 0, word = band ? laneWord(r, side) : r.need ? plural(r.need, "more round") : "Rating";
  const to = laneScore(g, s, now, nb && (other || !band)), from = band ? laneScore(g, s, r.before, other)[0] : "", what = g.name + (nb ? `, ${level}` : "");
  const said = band ? `${word}, last five rounds ${s.fmt(now)}, usually ${s.fmt(r.before)}` : r.need ? `${word} to see a trend` : `rating ${s.fmt(now)}`, first = i || !band ? null : lanePlace(g, now, band);
  // the first lane carries the words: "your usual" under the band, "last five" under the marks
  const key = band && !i ? `<span class="lnkey" aria-hidden="true"><span style="left:${first.l}%">your usual</span><b>last five rounds</b></span>` : "";
  return `<div class="lane${moved ? " tall " + r.v : ""}${key ? " keyed" : ""}"><button class="lnk" aria-expanded="false" aria-label="${c.name}, ${g.name}: ${said}">${name(moved ? what : "")}
    <span class="lnt" aria-hidden="true">${band ? railMarks(g, s, now, band, moved ? 1.6 : 3.2) : `<em>${r.need ? word : ""}</em>`}</span><b class="lnv">${from && moved && from !== to[0] ? `<i>${from} to </i>` : ""}${laneNum(moved ? [to[0], ""] : to)}</b>${key}</button>
    <div class="lnx" hidden><p><b>${what}</b>${band ? vdMeans(r, side) : r.need ? `${word} to see a trend.` : "This is a rating."}</p>${moveTrace(g, s, { now: `last five ${to[0]}`, usual: `usual ${from}`, dates: true })}<a href="#skill-${c.k}">All ${c.name} games<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></a></div></div>`;
}
function skillTiles(rs) {
  const all = CATS.map(c => ({ c, r: skillLead(rs.filter(r => r.g.cat === c.k)) })), v = x => x.r && x.r.v, rank = x => v(x) === "up" ? 3 : v(x) === "down" ? -3 : v(x) !== "level" ? -9 : laneAt(x.r);
  const up = all.filter(x => v(x) === "up").length, n = up + all.filter(x => v(x) === "down").length;
  return `<div class="lanes${n > 3 ? " many" : ""}">${all.sort((a, b) => rank(b) - rank(a)).map((x, i) => (n && n < 6 && i === up ? `<p class="lnq">No clear change yet</p>` : "") + skillLane(x, i)).join("")}</div>`;
}
// one lane is open at a time
function laneTap(b) {
  const x = b.nextElementSibling, on = x.hidden;
  $$(".lane .lnx").forEach(e => { e.hidden = true; e.previousElementSibling.setAttribute("aria-expanded", false); });
  x.hidden = !on; b.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less");
}
