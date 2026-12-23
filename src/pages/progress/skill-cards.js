/* ABOUT THIS FILE
   Progress, the six skills. A skill with a game that clearly moved gets a dark card: the middle score before and now in big numbers,
   and its line (moveTrace() in pages/games-list/round-trace.js). One or two cards take the whole width; from the third on they stand
   two in a row. Every other skill is one small key in a quiet strip. All of them open the skill's page. A part of answer.js.
*/
// the game a card is about: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l[0];
}
// the two middles as they are read: "34%" and "54%" of 3-back, "2" and "3-back", "31" and "37" points.
// no "from" when the middles tie or point the other way, though the rounds around them clearly moved
function skillMove(g, s, r) {
  const [a, au] = bigScore(s, r.before), [b, bu] = bigScore(s, r.now), one = s.label === "All rounds" ? "" : s.label;
  const better = PROG_DIR(g) === "lo" ? r.now < r.before : r.now > r.before, told = r.now !== r.before && better === (r.v === "up");
  if (g.id === "nback") return a === b ? { from: told ? au : "", to: bu, unit: b } : { from: told ? a.replace("-back", "") : "", to: b, unit: "" };
  return { from: told && a !== b ? a : "", to: b, unit: [bu, one].filter(Boolean).join(", ") };
}
const TO_ARW = `<svg class="skto" viewBox="0 0 20 14" aria-label="to"><path d="M1.500 7h16M12 1.500 17.500 7 12 12.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function skillCard({ c, r }, wide) {
  const s = r.test || r.s, m = skillMove(r.g, s, r), long = (m.from + m.to).length > (wide ? 9 : 8);
  return `<a class="skcard ${r.v}${wide ? " wide" : ""}${long ? " long" : ""}" href="#skill-${c.k}"><span class="skname">${catIco(c.k)}<b>${c.name}</b></span><small>${r.g.name}${m.unit ? `, ${m.unit}` : ""}</small>
    <span class="scv">${m.from ? `<i>${m.from}</i>${TO_ARW}` : ""}<b>${m.to}</b><em>${trArw(r.v === "up")}${r.v === "up" ? "Up" : "Down"}</em></span>${moveTrace(r.g, s, { now: "now" })}</a>`;
}
const skillStrip = (name, l) => !l.length ? "" : `<div class="skrest"><h4>${name}</h4><div class="n${l.length}">${l.map(x => `<a href="#skill-${x.c.k}">${catIco(x.c.k)}<b>${x.c.name}</b></a>`).join("")}</div></div>`;
function skillTiles(rs, total) {
  const all = CATS.map(c => { const mine = rs.filter(r => r.g.cat === c.k); return { c, r: skillLead(mine) }; }), is = v => all.filter(x => x.r && x.r.v === v);
  if (!total) return `<div class="sktop">${skillStrip("Six skills to train", all)}</div>`;
  const news = is("up").concat(is("down")), wide = news.length < 3 ? news.length : 2 - news.length % 2;
  return `<div class="sktop">${news.map((x, i) => skillCard(x, i < wide)).join("")}${skillStrip("Steady", is("level"))}${skillStrip("Too few rounds to tell", all.filter(x => !news.includes(x) && !(x.r && x.r.v === "level")))}</div>`;
}
