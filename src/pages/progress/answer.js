/* ABOUT THIS FILE
   The top of Progress: the freed Sisyphus statue with days this week, the one-line answer to "am I getting
   better?", and the six skill tiles. The verdicts come from verdicts.js.
   A part of progress-lab.js.
*/
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
function statueTop() {
  const n = Math.min(7, daysThisWeek());
  return `<figure class="sisy free" aria-label="Sisyphus statue: the stone is ${n} of 7 parts red, one for each day trained this week">
    <div class="days"><p><b>${n}</b><i>/</i><span>7</span></p><small>days this week</small></div>${SisyArt.html}</figure>`;
}
function answerText(rs) {
  const k = skillReport(rs), names = l => { const a = l.map(r => `<b>${r.g.name}</b>`); return a.length < 2 ? a.join("") : a.length > 4 ? a.slice(0, 3).join(", ") + ` and ${a.length - 3} more` : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; };
  if (k.up.length) return [`${plural(k.up.length, "game")} <br>clearly up`, `${names(k.up)} beat your earlier rounds.${k.down.length ? ` ${names(k.down)} ${k.down.length === 1 ? "is" : "are"} down.` : ""}`];
  if (k.down.length) return [`${plural(k.down.length, "game")} <br>down`, `${names(k.down)} fell below your earlier rounds.`];
  if (k.level.length) return ["All steady", "No game has moved beyond your normal ups and downs."];
  return ["Still learning <br>your usual", `${VD_NEED} rounds of one game in one mode sets it. After that, this page says when you clearly improve.`];
}
// the game a tile's line belongs to: one that clearly moved, else the one with the most rounds this month
function skillLead(mine) {
  const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length, l = mine.filter(r => r.s).sort((a, b) => n(b) - n(a) || vdLast(b.s) - vdLast(a.s));
  return l.find(r => r.v === "up") || l.find(r => r.v === "down") || l[0];
}
// skills that moved come first; a tile opens the skill's page
function skillTiles(rs, total) {
  const all = CATS.map(c => { const mine = rs.filter(r => r.g.cat === c.k); return { c, n: mine.length, k: skillReport(mine), r: skillLead(mine) }; });
  if (total) all.sort((a, b) => (b.k.up.length > 0) - (a.k.up.length > 0) || (b.k.down.length > 0) - (a.k.down.length > 0));
  return `<div class="sktop">${all.map(({ c, n, r }) => {
    const v = r && (r.v === "up" || r.v === "down") ? r.v : "", line = r ? miniTrace(r.g, r.test || r.s) : "";
    const say = !total || !r ? "" : v ? "Clearly " + v : r.v === "level" ? "Steady" : "Too few rounds"; // every line has its verdict in words
    return `<a class="sktile ${v}" href="#skill-${c.k}"><span class="skh">${catIco(c.k)}${line}</span><b>${c.name}</b><small>${!total ? plural(n, "game") : r ? r.g.name : "Not played yet"}</small>${say ? `<em>${v ? trArw(v === "up") : ""}${say}</em>` : ""}</a>`;
  }).join("")}</div>`;
}
