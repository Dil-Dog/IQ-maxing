/* ABOUT THIS FILE
   Progress, every game as one row: icon, name, last 12 rounds as a line, usual score and a verdict.
   Games that clearly changed come first; the rest is folded by skill. Tapping a row opens its chart with Best, Last, Rounds and the mode buttons.
   A part of progress-lab.js.
*/
// a score without its unit ("16 moves" gives ["16", "moves"]); N-Back shows its level only
function rowScore(g, s, v) {
  const t = s.fmt(v).split(" · ")[0], m = t.match(/^(\S*\d\S*) ([a-z]+)$/i);
  return m ? [m[1], m[2] === "pts" ? "points" : m[2]] : [t, ""];
}
function gameRowHtml(r) {
  const g = r.g;
  if (!r.s) return `<div class="prow new"><button class="prhead" data-play="${g.id}"><span class="gi">${gameIco(g.id)}</span><span class="nm"><b>${g.name}</b><small>Not played yet</small></span><span class="playlab">Play</span></button></div>`;
  const s = r.s, [val, unit] = rowScore(g, s, r.value), hist = rankHist(g, s.hist.slice(-12)), one = r.all.length === 1 && /^All rounds$/.test(s.label);
  const best = s.best != null ? `best ${rowScore(g, s, s.best)[0]}${unit && unit !== "points" ? " " + unit : ""}` : "";
  const sub = r.rating ? "Rating" + (r.gain == null ? "" : `, ${r.gain < 0 ? "−" : "+"}${Math.abs(r.gain)} in 30 days`) : [one ? "" : s.label, best].filter(Boolean).join(", ") || `${s.plays} round${s.plays === 1 ? "" : "s"}`; // no best: cleared when the rules changed
  const day = PROG_DAY.format(vdLast(s)), rush = r.test ? r.test.label.replace("Puzzle ", "") + " " : "";
  const say = r.stale ? `<em>${day}</em>` : r.v === "up" ? `<em class="up">${trArw(true)}${PROG_DIR(g) === "lo" ? "better" : "up"}</em>` : r.v === "down" ? `<em class="down">${trArw(false)}${rush}down</em>` : r.v === "level" ? `<em>steady</em>` : r.v === "wait" ? `<em>${r.need} more round${r.need === 1 ? "" : "s"}</em>` : "";
  return `<div class="prow${r.stale ? " stale" : ""}" data-row="${g.id}" data-si="${r.all.indexOf(s)}"><button class="prhead" aria-expanded="false"><span class="gi">${gameIco(g.id)}</span><span class="nm"><b>${g.name}</b><small>${sub[0].toUpperCase() + sub.slice(1)}</small></span>${hist.length > 1 ? spark(hist, g.dir, "currentColor") : "<i></i>"}<span class="sc"><b>${val}</b>${say}</span></button><div class="prmore" hidden></div></div>`;
}
function gameRowsHtml(rs) {
  const moved = rs.filter(r => r.v === "up").concat(rs.filter(r => r.v === "down")), first = moved.length ? `<div class="rowpanel moved">${moved.map(gameRowHtml).join("")}</div>` : "";
  const folds = CATS.map(c => { const mine = rs.filter(r => r.g.cat === c.k); return `<div class="skfold" id="skillrows-${c.k}"><button class="skhead" aria-expanded="false">${catIco(c.k)}<b>${c.name}</b><span>${plural(mine.length, "game")}</span><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="skrows" hidden>${mine.map(gameRowHtml).join("")}</div></div>`; }).join("");
  return `<section class="everyg"><h3>Every game</h3><p class="cap">Your usual score: the middle of your last five rounds.</p>${first}<div class="rowpanel">${folds}</div></section>`;
}
function toggleSkill(fold, on = fold.querySelector(".skrows").hidden) {
  fold.querySelector(".skrows").hidden = !on; fold.querySelector(".skhead").setAttribute("aria-expanded", on);
}
function drawRow(row) {
  const g = gameById(row.dataset.row), all = progSeries(g), i = +row.dataset.si, s = all[i], box = row.querySelector(".prmore");
  const last = s.hist[s.hist.length - 1][1];
  box.innerHTML = `${all.length > 1 ? `<div class="psel">${all.map((x, j) => `<button data-s="${j}" aria-pressed="${j === i}">${x.label}</button>`).join("")}</div>` : ""}
    <dl><div><dt>Best</dt><dd>${s.best == null ? "–" : s.fmt(s.best)}</dd></div><div><dt>Last</dt><dd>${s.fmt(last)}</dd></div><div><dt>Rounds</dt><dd>${s.plays}</dd></div></dl>
    <div class="pch"></div><button class="playgame" data-play="${g.id}">Play ${g.name}</button>`;
  progChart(box.querySelector(".pch"), s, PROG_DIR(g));
}
function toggleRow(row) {
  const head = row.querySelector(".prhead"), box = row.querySelector(".prmore"), on = box.hidden;
  box.hidden = !on; row.classList.toggle("open", on); head.setAttribute("aria-expanded", on);
  if (on) drawRow(row);
  SFX.p(on ? "ui.more" : "ui.less");
}
