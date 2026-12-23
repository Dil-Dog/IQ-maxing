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
// a skill in one word, then one dot per game: an arrow has moved, a full dot is steady, an open one is too early to tell
const skillState = rs => { const k = skillReport(rs); return { up: k.up.length, down: k.down.length, level: k.level.length, open: rs.length - k.up.length - k.down.length - k.level.length, unplayed: rs.every(r => !r.s) }; };
function skillVerdict(k) {
  if (k.up && k.down) return ["up", `${k.up} up, ${k.down} down`];
  if (k.up || k.down) return k.up ? ["up", plural(k.up, "game") + " up"] : ["down", plural(k.down, "game") + " down"];
  return ["", k.level ? "Steady" : k.unplayed ? "Not played" : "Too early"];
}
function skillPips(k) {
  const pip = (n, html) => html.repeat(n);
  return `<span class="gpips" role="img" aria-label="${[k.up && k.up + " up", k.down && k.down + " down", k.level && k.level + " steady", k.open && k.open + " too early"].filter(Boolean).join(", ")}">${pip(k.up, trArw(true)) + pip(k.down, trArw(false)) + pip(k.level, "<i></i>") + pip(k.open, '<i class="o"></i>')}</span>`;
}
// what the marks mean: only the ones on the tiles above it, in the order they stand there
function pipKey(ks) {
  const marks = [["up", trArw(true), "up"], ["down", trArw(false), "down"], ["level", "<i></i>", "steady"], ["open", '<i class="o"></i>', "too early"]].filter(m => ks.some(k => k[m[0]]));
  return `<p class="pipkey" aria-hidden="true">${marks.map(([k, mark, say]) => `<span class="${k}"><span class="gpips">${mark}</span>${say}</span>`).join("")}</p>`;
}
// skills that moved come first
function skillTiles(rs, total) {
  const all = CATS.map(c => { const mine = rs.filter(r => r.g.cat === c.k); return { c, n: mine.length, k: skillState(mine) }; });
  if (total) all.sort((a, b) => (b.k.up > 0) - (a.k.up > 0) || (b.k.down > 0) - (a.k.down > 0));
  return `<div class="sktop">${all.map(({ c, n, k }) => {
    const [cls, say] = total ? skillVerdict(k) : ["", ""];
    return `<a class="sktile ${cls}" ${total ? `data-jump="skillrows-${c.k}" href="#progress"` : `href="#skill-${c.k}"`}>${catIco(c.k)}<b>${c.name}</b>${total ? `<em>${say}</em>${skillPips(k)}` : `<small>${plural(n, "game")}</small>`}</a>`;
  }).join("")}</div>${total ? pipKey(all.map(x => x.k)) : ""}`;
}
