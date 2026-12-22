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
  const rule = k.up.length + k.down.length + k.level.length < rs.length ? `<br>A game is rated after ${VD_NEED} rounds in one mode.` : "";
  if (k.up.length) return [`${plural(k.up.length, "game")} <br>clearly up`, `${names(k.up)} beat your earlier rounds.${k.down.length ? ` ${names(k.down)} ${k.down.length === 1 ? "is" : "are"} down.` : ""}${rule}`];
  if (k.down.length) return [`${plural(k.down.length, "game")} <br>down`, `${names(k.down)} fell below your earlier rounds.${rule}`];
  if (k.level.length) return ["All steady", "No game has moved beyond your normal ups and downs." + rule];
  return ["Still learning <br>your usual", `${VD_NEED} rounds of one game in one mode sets it. After that, this page says when you clearly improve.`];
}
// a skill in one word, then how many of its games have enough rounds to be judged
function skillVerdict(k, n) {
  const up = k.up.length, down = k.down.length, rated = up + down + k.level.length;
  if (!rated && k.new === n) return ["", "Not played", plural(n, "game")];
  return [up ? "up" : down ? "down" : "", up ? plural(up, "game") + " up" : down ? plural(down, "game") + " down" : rated ? "Steady" : "Too early", up && down ? `${down} down` : `${rated} of ${n} rated`];
}
function skillTiles(rs, total) {
  return `<div class="sktop">${CATS.map(c => {
    const mine = rs.filter(r => r.g.cat === c.k), n = mine.length, k = { ...skillReport(mine), new: mine.filter(r => !r.s).length };
    const [cls, say, rest] = total ? skillVerdict(k, n) : ["", "", plural(n, "game")];
    return `<a class="sktile ${cls}" ${total ? `data-jump="skillrows-${c.k}" href="#progress"` : `href="#skill-${c.k}"`}>${catIco(c.k)}<b>${c.name}</b>${say ? `<em>${cls ? trArw(cls === "up") : ""}${say}</em>` : ""}<small>${rest}</small></a>`;
  }).join("")}</div>`;
}
