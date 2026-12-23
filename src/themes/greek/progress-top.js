/* ABOUT THIS FILE
   Greek theme: the top of Progress. The scene from edge to edge with the days this week on its sky, the answer to "am I getting
   better?" cut into a marble tablet under it, then the six skills as one colonnade. The words come from Lab's page
   (pages/progress/answer.js), so both looks say the same things. The totals move down to Activity. Looks: progress-top.css.
   A part of greek.js, which lists it.
*/
(() => {
  const before = renderProgress;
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
    // each column says how its games are doing, worked out the same way as the tablet
    prog.querySelectorAll(".psk").forEach(a => {
      const cat = a.getAttribute("href").replace("#prog-", ""), k = skillReport(rs.filter(r => r.g.cat === cat)), em = a.querySelector("em");
      const [cls, say] = k.up.length ? ["up", trArw(true) + k.up.length + " up"] : k.down.length ? ["down", trArw(false) + k.down.length + " down"] : ["nil", k.level.length ? "Steady" : k.wait.length ? "Too early" : "No rounds"];
      em.className = cls; em.innerHTML = say;
    });
    // totals beside the calendar they add up
    const tiles = prog.querySelector(".ptiles"), grid = prog.querySelector(".heat .ph");
    if (tiles && grid) { tiles.children[2]?.remove(); grid.after(tiles); }
  }
  renderProgress = function () { const r = before.apply(this, arguments); if (document.documentElement.dataset.skin === "greek") top(); return r; };
  if (location.hash === "#progress") renderProgress();
})();
