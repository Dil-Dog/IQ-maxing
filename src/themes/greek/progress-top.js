/* ABOUT THIS FILE
   Greek theme: the top of Progress. The scene from edge to edge with the days this week on its sky, the answer to "am I getting
   better?" cut into a marble tablet under it, then the six skills as one colonnade, a score and a verdict under each column. The words come from Lab's page
   (pages/progress/answer.js), so both looks say the same things. The totals move down to Activity. Looks: progress-top.css.
   A part of greek.js, which lists it.
*/
(() => {
  const before = renderProgress;
  // under a column: the game its skill is judged by, the middle of its last five rounds, the usual range before them and the verdict,
  // all worked out as in Lab's lanes (pages/progress/skill-lanes.js)
  function underColumn(a, rs) {
    const r = skillLead(rs.filter(r => r.g.cat === a.getAttribute("href").replace("#prog-", ""))), em = a.querySelector("em"); if (!em) return;
    if (!r) { em.className = "nil"; em.textContent = "No rounds"; return; }
    const g = r.g, s = r.test || r.s, band = vdBand(g, s), now = r.now ?? vdUsual(g, s), [val, unit] = bigScore(s, now), nb = g.id === "nback" && band;
    // the word stands over "usual 51–54", so "Above usual" is said as "Above"
    const word = r.v === "up" ? trArw(true) + "Up" : r.v === "down" ? trArw(false) + "Down" : band && typeof laneWord === "function" ? laneWord(g, r, lanePlace(g, now, band), band).replace(/^A bit f/, "F").replace(/^A bit s/, "S").replace(/ (usual|moves)$/, "") : band ? "Steady" : r.need ? plural(r.need, "more round") : "Rating";
    em.className = r.v === "up" || r.v === "down" ? r.v : "nil"; em.innerHTML = word;
    em.insertAdjacentHTML("beforebegin", `<small class="gkg">${g.name}</small><strong>${nb ? unit : val}</strong>`);
    if (band) em.insertAdjacentHTML("afterend", `<small class="gku">usual<br>${rtBand(g, band).replace(nb ? val + " " : "", "")}</small>`);
  }
  function top() {
    const prog = document.querySelector("section.prog:not(.lab)"), fig = prog && prog.querySelector(".sisy");
    if (!fig || prog.querySelector(".gkdays")) return;
    const n = Math.min(7, daysThisWeek()), rs = GAMES.map(gameReport), played = rs.some(r => r.all.length);
    prog.classList.add("gktop");
    fig.querySelector(".lab")?.remove(); fig.querySelector(".wrecap")?.remove();
    fig.insertAdjacentHTML("beforeend", `<figcaption class="gkdays"><p><b>${n}</b><i>/</i><span>7</span></p><small>days this week</small></figcaption>`);
    if (!played) return;
    const [head, text] = answerText(rs);
    fig.insertAdjacentHTML("afterend", `<div class="gktablet"><h3>${head}</h3><p>${text}</p></div>`);
    prog.querySelectorAll(".psk").forEach(a => underColumn(a, rs));
    const title = prog.querySelector(".pskills").previousElementSibling;
    if (title && title.matches(".plab")) title.insertAdjacentHTML("beforeend", `<span class="gklevel">1 level = 10 rounds</span>`);
    // totals beside the calendar they add up
    const tiles = prog.querySelector(".ptiles"), grid = prog.querySelector(".heat .ph");
    if (tiles && grid) { tiles.children[2]?.remove(); grid.after(tiles); }
  }
  renderProgress = function () { const r = before.apply(this, arguments); if (document.documentElement.dataset.skin === "greek") top(); return r; };
  if (location.hash === "#progress") renderProgress();
})();
