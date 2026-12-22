/* ABOUT THIS FILE
   The top of Progress: the freed Sisyphus statue with days this week, the one-line answer to "am I getting
   better?", and the six skill tiles. The verdicts come from verdicts.js.
   A part of progress-lab.js.
*/
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
function statueTop() {
  const n = Math.min(7, daysThisWeek());
  return `<figure class="sisy free" aria-label="Sisyphus statue: the stone is ${n} of 7 parts red, one for each day trained this week">
    <div class="days"><p><b>${n}</b><span>/7</span></p><small>days this week</small></div>${SisyArt.html}</figure>`;
}
function answerText(rs) {
  const k = skillReport(rs), names = l => { const a = l.map(r => `<b>${r.g.name}</b>`); return a.length < 2 ? a.join("") : a.length > 4 ? a.slice(0, 3).join(", ") + ` and ${a.length - 3} more` : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; };
  const rest = [k.level.length && `${k.level.length} ${k.level.length === 1 ? "is" : "are"} steady`, k.wait.length && `${k.wait.length} ${k.wait.length === 1 ? "needs" : "need"} more rounds`].filter(Boolean).join(", ").replace(/(\d+) (is|are|needs?) /g, "$1\u00a0$2 ");
  const chess = rs.find(r => r.g.id === "coach" && r.rating);
  const tail = rest ? ` ${rest}.${chess ? " Chess Coach has its own rating." : ""}` : "";
  if (k.up.length) return [`${plural(k.up.length, "game")} <br>clearly up`, `${names(k.up)} beat your earlier rounds.${k.down.length ? ` ${names(k.down)} ${k.down.length === 1 ? "is" : "are"} down.` : ""}${tail}`];
  if (k.down.length) return [`${plural(k.down.length, "game")} <br>down`, `${names(k.down)} fell below your earlier rounds.${tail}`];
  if (k.level.length) return ["All steady", `No game has moved beyond your normal ups and downs. ${k.wait.length ? `${k.wait.length} ${k.wait.length === 1 ? "needs" : "need"} more rounds.` : ""}`];
  return ["Still learning <br>your usual", `${VD_NEED} rounds of one game in one mode sets it. After that, this page says when you clearly improve.`];
}
function skillTiles(rs, total) {
  return `<div class="sktop">${CATS.map(c => {
    const mine = rs.filter(r => r.g.cat === c.k), k = skillReport(mine), n = mine.length;
    const say = !total ? plural(n, "game") : k.up.length ? `${trArw(true)}${k.up.length} up` : k.down.length ? `${trArw(false)}${k.down.length} down` : k.level.length ? `${k.level.length} steady` : k.wait.length ? "Needs rounds" : "Not played";
    return `<a class="sktile" ${total ? `data-jump="skillrows-${c.k}" href="#progress"` : `href="#skill-${c.k}"`}>${catIco(c.k)}<b>${c.name}</b><em class="${total && k.up.length ? "up" : total && k.down.length ? "down" : ""}">${say}</em></a>`;
  }).join("")}</div>`;
}
