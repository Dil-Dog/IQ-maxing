/* ABOUT THIS FILE
   Progress, every game as one row: icon, name, its line (miniTrace, games-list/round-trace.js), usual score and
   how far that is from earlier rounds. Games that clearly changed come first, under "Clearly up" or "Down"; the rest is folded by skill. Tapping a row opens its chart with Best, Last, Rounds and the mode buttons.
   A part of progress-lab.js.
*/
// a score without its unit ("16 moves" gives ["16", "moves"]); N-Back gives its level
function rowScore(g, s, v) {
  const t = s.fmt(v).split(" · ")[0], m = t.match(/^(\S*\d\S*) ([a-z]+)$/i);
  return m ? [m[1], m[2] === "pts" ? "points" : m[2]] : [t, ""];
}
function gameRowHtml(r) {
  const g = r.g;
  if (!r.s) return `<div class="prow new"><button class="prhead" data-play="${g.id}"><span class="gi">${gameIco(g.id)}</span><span class="nm"><b>${g.name}</b><small>Not played yet</small></span><span class="playlab">Play</span></button></div>`;
  const s = r.s, [val, unit] = rowScore(g, s, r.value), one = r.all.length === 1 && /^All rounds$/.test(s.label);
  const best = s.best != null ? `best ${rowScore(g, s, s.best)[0]}${unit && unit !== "points" ? " " + unit : ""}${g.id === "nback" ? ", " + s.fmt(s.best).split(" · ")[1] : ""}` : "";
  const sub = r.rating ? "Rating" + (r.gain == null ? "" : `, ${r.gain < 0 ? "−" : "+"}${Math.abs(r.gain)} in 30 days`) : [one ? "" : s.label, best].filter(Boolean).join(", ") || `${s.plays} round${s.plays === 1 ? "" : "s"}`; // no best: cleared when the rules changed
  const day = PROG_DAY.format(vdLast(s)), rush = r.test ? r.test.label.replace("Puzzle ", "") + " " : "";
  const say = r.stale ? `<em>${day}</em>` : r.v === "up" ? `<em class="up">${rush}${vdGap(g, r)}</em>` : r.v === "down" ? `<em class="down">${rush}${vdGap(g, r)}</em>` : r.v === "level" ? `<em>${rush}steady</em>` : r.v === "wait" ? `<em>${r.need} more round${r.need === 1 ? "" : "s"}</em>` : "";
  return `<div class="prow${r.stale ? " stale" : ""}" data-row="${g.id}" data-si="${r.all.indexOf(s)}"><button class="prhead" aria-expanded="false"><span class="gi">${gameIco(g.id)}</span><span class="nm"><b>${g.name}</b><small>${sub[0].toUpperCase() + sub.slice(1)}</small></span>${miniTrace(g, s)}<span class="sc"><b>${val}</b>${say}</span></button><div class="prmore" hidden></div></div>`;
}
// a closed skill says where its games stand: "1 up, 2 steady, 1 too early"
function skillSays(rs) {
  const k = skillState(rs); if (k.unplayed) return "Not played";
  return [k.up && `<em class="up">${k.up} up</em>`, k.down && `<em class="down">${k.down} down</em>`, k.level && k.level + " steady", k.open && k.open + " too early"].filter(Boolean).join(", ");
}
function gameRowsHtml(rs) {
  const group = (name, l) => l.length ? `<h4>${name}<span>compared with earlier rounds</span></h4><div class="rowpanel">${l.map(gameRowHtml).join("")}</div>` : "";
  const first = group("Clearly up", rs.filter(r => r.v === "up")) + group("Down", rs.filter(r => r.v === "down"));
  const folds = CATS.map(c => { const mine = rs.filter(r => r.g.cat === c.k); return `<div class="skfold" id="skillrows-${c.k}"><button class="skhead" aria-expanded="false">${catIco(c.k)}<b>${c.name}</b><span>${skillSays(mine)}</span><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="skrows" hidden>${mine.map(gameRowHtml).join("")}</div></div>`; }).join("");
  return `<section class="everyg"><h3>Every game</h3><p class="cap">The score is the middle of your last five rounds.</p>${first}${first ? "<h4>By skill</h4>" : ""}<div class="rowpanel">${folds}</div></section>`;
}
function toggleSkill(fold, on = fold.querySelector(".skrows").hidden) {
  fold.querySelector(".skrows").hidden = !on; fold.querySelector(".skhead").setAttribute("aria-expanded", on);
}
function drawRow(row) {
  const g = gameById(row.dataset.row), all = progSeries(g), i = +row.dataset.si, s = all[i], box = row.querySelector(".prmore");
  const last = s.hist[s.hist.length - 1][1];
  box.innerHTML = `${all.length > 1 ? `<div class="psel">${all.map((x, j) => `<button data-s="${j}" aria-pressed="${j === i}">${x.label}</button>`).join("")}</div>` : ""}
    <dl><div><dt><i class="ring" aria-hidden="true"></i>Best</dt><dd>${s.best == null ? "–" : s.fmt(s.best)}</dd></div><div><dt><i class="pt5" aria-hidden="true"></i>Last</dt><dd>${s.fmt(last)}</dd></div><div><dt>Rounds</dt><dd>${s.plays}</dd></div></dl>
    <div class="pch"></div><button class="playgame" data-play="${g.id}">Play ${g.name}</button>`;
  progChart(box.querySelector(".pch"), s, PROG_DIR(g));
}
function toggleRow(row) {
  const head = row.querySelector(".prhead"), box = row.querySelector(".prmore"), on = box.hidden;
  box.hidden = !on; row.classList.toggle("open", on); head.setAttribute("aria-expanded", on);
  if (on) drawRow(row);
  SFX.p(on ? "ui.more" : "ui.less");
}
