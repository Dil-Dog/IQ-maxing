/* ABOUT THIS FILE
   Progress, the six skills on one instrument, set into the hill under the statue: one lane for each skill. A gray strip runs down through all lanes,
   your usual range, and the accent needle is now (the middle of the last five rounds). A needle inside the strip is steady; one that broke out of it
   shows how far it came as a green or red bar. Skills that moved come first and stand taller. A tap opens a lane: its line, dates and a way to the skill's page.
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
function skillLane({ c, r }) {
  const name = sub => `<span class="lnn">${catIco(c.k)}<span><b>${c.name}</b>${sub ? `<small>${sub}</small>` : ""}</span></span>`;
  if (!r) return `<div class="lane wait"><a class="lnk" href="#skill-${c.k}" aria-label="${c.name}: not played yet">${name("")}<span class="lnt"></span><span class="lnv"></span></a></div>`;
  const g = r.g, s = r.test || r.s, moved = r.v === "up" || r.v === "down", band = vdBand(g, s), now = r.now ?? vdUsual(g, s), [val, unit] = bigScore(s, now);
  const nb = g.id === "nback", big = nb && band ? unit : val, x = band ? lanePlace(g, now, band) : 0, gain = moved ? laneGain(g, r) : "", was = gain && lanePlace(g, r.before, band), out = gain && [Math.min(was, x), Math.max(was, x)];
  const range = band ? rtBand(g, band).replace(nb ? `${val} ` : "", "") : "", mode = nb ? val : s.label === "All rounds" ? "" : s.label;
  const said = band ? `now ${s.fmt(now)}, usually ${range.replace("–", " to ")}` : `${plural(r.need, "more round")} to see a trend`;
  return `<div class="lane ${r.v}"><button class="lnk" aria-expanded="false" aria-label="${c.name}, ${g.name}: ${r.v === "up" ? "clearly up, " : r.v === "down" ? "down, " : ""}${said}">${name(g.name + (mode && moved ? `, ${mode}` : ""))}
    <span class="lnt" aria-hidden="true">${band ? `${out ? `<i class="far" style="left:${out[0]}%;width:${(out[1] - out[0]).toFixed(1)}%"></i>` : ""}<i class="ndl" style="left:${x.toFixed(1)}%"></i><small>${range}</small>` : `<em>${plural(r.need, "more round")}</em>`}</span>
    <span class="lnv"><b class="n${big.length}">${big}</b>${gain ? `<em>${/ /.test(gain) ? "" : trArw(r.v === "up")}${gain}</em>` : ""}</span></button>
    <div class="lnx" hidden>${moveTrace(g, s, { now: "now", usual: "usual", dates: true })}<a href="#skill-${c.k}">All ${c.name} games<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></a></div></div>`;
}
function skillTiles(rs, total) {
  const all = CATS.map(c => ({ c, r: skillLead(rs.filter(r => r.g.cat === c.k)) })), is = v => all.filter(x => x.r && x.r.v === v), rest = all.filter(x => !x.r || !["up", "down", "level"].includes(x.r.v));
  return `<div class="lanes">${total ? `<p class="lnh" aria-hidden="true"><span>usual</span><span>better<svg viewBox="0 0 12 10"><path d="M1 5h9M6.500 1.500 10 5 6.500 8.500"/></svg></span><span>now</span></p>` : ""}${is("up").concat(is("down"), is("level"), rest).map(skillLane).join("")}</div>`;
}
// one lane is open at a time
function laneTap(b) {
  const x = b.nextElementSibling, on = x.hidden;
  $$(".lane .lnx").forEach(e => { e.hidden = true; e.previousElementSibling.setAttribute("aria-expanded", false); });
  x.hidden = !on; b.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less");
}
