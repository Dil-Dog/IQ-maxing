/* ABOUT THIS FILE
   Greek theme: the top of Progress. The scene from edge to edge with the days this week on its sky, the answer to "am I getting
   better?" cut into a marble tablet under it, then the six skills as one colonnade, a score and a verdict under each column, the rest on a tap. The words come from Lab's page
   (pages/progress/answer.js), so both looks say the same things. The totals move down to Activity. Looks: progress-top.css.
   A part of greek.js, which lists it.
*/
(() => {
  const before = renderProgress;
  // under a column: the middle of the last five rounds of the game its skill is judged by, and the verdict, all worked out as in
  // Lab's lanes (pages/progress/skill-lanes.js). The game and the middle of the rounds before come on a tap (plaque)
  const told = {};
  function underColumn(a, rs) {
    const k = a.getAttribute("href").replace("#prog-", ""), r = skillLead(rs.filter(r => r.g.cat === k)), em = a.querySelector("em"), skill = CATS.find(c => c.k === k).name; if (!em) return;
    if (!r) { em.className = "nil"; em.textContent = "No rounds"; told[k] = `<b>${skill}</b><span>Not played yet</span>`; return; }
    const g = r.g, s = r.test || r.s, band = vdBand(g, s), now = r.now ?? vdUsual(g, s), [val, unit] = bigScore(s, now), nb = g.id === "nback" && band, score = nb ? unit : val, side = band ? laneSide(g, now, band) : 0;
    const word = r.v === "up" ? trArw(true) + "Up" : r.v === "down" ? trArw(false) + "Down" : band ? laneWord(r, side).replace(" so far", "") : r.need ? plural(r.need, "more round") : "Rating";
    em.className = r.v === "up" || r.v === "down" ? r.v : side ? side > 0 ? "hi" : "lo" : "nil"; em.innerHTML = word;
    em.insertAdjacentHTML("beforebegin", `<strong>${score}</strong>`);
    told[k] = `<b>${g.name}${nb ? ", " + val : ""}</b><span>${band ? `Last five rounds ${score}, usually ${rtNum(g, r.before, nb && Math.floor(r.before) !== Math.floor(now))}` : r.need ? `${plural(r.need, "more round")} to learn your usual` : `Rating ${score}`}</span>`;
  }
  // the plaque under the step: it tells one skill's game and usual score and leads to its games
  const HINT = `<p class="gktap">Tap a skill to compare it with your usual</p>`;
  function plaque(row) {
    const at = document.createElement("div"); at.className = "gkplq"; at.setAttribute("aria-live", "polite"); at.innerHTML = HINT; row.after(at);
    row.addEventListener("click", e => {
      const a = e.target.closest(".psk"); if (!a) return; e.preventDefault(); e.stopPropagation();
      const on = !a.classList.contains("sel"), k = a.getAttribute("href").replace("#prog-", "");
      row.querySelectorAll(".psk").forEach(x => { x.classList.toggle("sel", on && x === a); x.setAttribute("aria-expanded", on && x === a); });
      at.innerHTML = on ? `<a href="#skill-${k}">${told[k]}<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></a>` : HINT;
      if (e.detail !== -1) SFX.p(on ? "ui.more" : "ui.less");
    }, true);
  }
  // a column is as tall as its level: the tallest one fills the height, level 10 at least (time-of-day.js draws them)
  function measure(row) {
    const all = [...row.querySelectorAll(".gkcol")], lv = all.map(c => parseInt(c.querySelector("small").textContent.replace(/\D/g, ""), 10) || 0), top = Math.max(10, ...lv);
    all.forEach((c, i) => c.style.setProperty("--f", lv[i] / top));
  }
  function top() {
    const prog = document.querySelector("section.prog:not(.lab)"), fig = prog && prog.querySelector(".sisy");
    if (!fig || prog.querySelector(".gkdays")) return;
    const n = Math.min(7, daysThisWeek()), rs = GAMES.map(gameReport), played = rs.some(r => r.all.length);
    prog.classList.add("gktop");
    fig.querySelector(".lab")?.remove(); fig.querySelector(".wrecap")?.remove();
    fig.insertAdjacentHTML("beforeend", `<figcaption class="gkdays"><p><b>${n}</b><i>/</i><span>7</span></p><small>days this week</small></figcaption>`);
    if (!played) { prog.classList.add("gknew"); return; }
    const [head, text] = answerText(rs);
    fig.insertAdjacentHTML("afterend", `<div class="gktablet"><h3>${head}</h3><p>${text}</p></div>`);
    const row = prog.querySelector(".pskills"), cols = [...prog.querySelectorAll(".psk")], title = row.previousElementSibling;
    cols.forEach(a => { a.setAttribute("role", "button"); a.setAttribute("aria-expanded", false); underColumn(a, rs); });
    plaque(row); setTimeout(() => measure(row));
    // the step says what a column's height is; the heading says what the scores under it are
    if (title && title.matches(".plab")) title.insertAdjacentHTML("beforeend", `<span class="gklevel">Scores: last five rounds</span>`);
    row.insertAdjacentHTML("beforeend", `<p class="gkstep">Column height: rounds played, 10 a level</p>`);
    // one skill is open from the start: the one that moved, else the first you have played
    (row.querySelector(".psk:has(em.up)") || row.querySelector(".psk:has(strong)"))?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: -1 }));
    // totals beside the calendar they add up
    const tiles = prog.querySelector(".ptiles"), grid = prog.querySelector(".heat .ph");
    if (tiles && grid) { tiles.children[2]?.remove(); grid.after(tiles); }
  }
  renderProgress = function () { const r = before.apply(this, arguments); if (document.documentElement.dataset.skin === "greek") top(); return r; };
  if (location.hash === "#progress") renderProgress();
})();
