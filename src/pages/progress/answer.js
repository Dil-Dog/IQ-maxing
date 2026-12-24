/* ABOUT THIS FILE
   The top of Progress: the freed Sisyphus statue with days this week, the one-line answer to "am I getting
   better?". The verdicts come from verdicts.js. The six skills under it are in skill-lanes.js, listed at the end.
   A part of progress-lab.js.
*/
function statueTop() {
  const n = Math.min(7, daysThisWeek());
  return `<figure class="sisy free" aria-label="Sisyphus statue: the stone is ${n} of 7 parts red, one for each day trained this week">
    <div class="days"><p><b>${n}</b><i>/</i><span>7</span></p><small>days this week</small></div>${SisyArt.html}</figure>`;
}
// [headline, the line under it, only the names when games are up and none is down]
function answerText(rs) {
  const k = skillReport(rs), names = l => { const a = l.map(r => `<b>${r.g.name}</b>`); return a.length < 2 ? a.join("") : a.length > 4 ? a.slice(0, 3).join(", ") + ` and ${a.length - 3} more` : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; };
  // one or two that moved: by how much. The same gain a skill page tells
  const gains = k.up.map(r => [r, laneGain(r.g, r)]), tell = k.up.length && k.up.length < 3 && !k.down.length && gains.every(x => x[1]);
  if (tell) return [`${plural(k.up.length, "game")} <br>clearly up`, `${gains.map(([r, n]) => `<b>${r.g.name}</b> <span class="ansg">${n}</span>`).join(" and ")}.`, names(k.up)];
  if (k.up.length) return [`${plural(k.up.length, "game")} <br>clearly up`, `${names(k.up)} beat your earlier rounds.${k.down.length ? ` ${names(k.down)} ${k.down.length === 1 ? "is" : "are"} down.` : ""}`, k.down.length ? "" : names(k.up)];
  if (k.down.length) return [`${plural(k.down.length, "game")} <br>clearly down`, `${names(k.down)} fell below your earlier rounds.`];
  if (k.level.length) return ["All at <br>your usual", "No game has moved beyond your normal ups and downs."];
  return ["Still learning <br>your usual", `${VD_NEED} rounds of one game in one mode sets it. After that, this page says when you clearly improve.`];
}
@include pages/progress/skill-lanes.js
