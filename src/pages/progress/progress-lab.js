/* ABOUT THIS FILE
   Puts the Progress screen together for the Lab look: statue, answer, skills, one big chart, percentiles, activity.
   The Greek look keeps the older page (progress.js), so its boxes and sky stay as they are.
   This file lists its own parts below.
*/
@include pages/progress/answer.js
@include pages/progress/percentile-rows.js
@include pages/progress/activity-weeks.js
@include pages/progress/big-chart.js
(() => {
  const greekPage = renderProgress, greek = () => document.documentElement.dataset.skin === "greek";
  function labPage() {
    const total = Object.values(S().stats).reduce((a, s) => a + s.plays, 0), rs = GAMES.map(gameReport), next = dayInfo().next;
    const [head, text] = total ? answerText(rs) : ["No rounds yet", "Play one and the stone starts to fill. Each day you play this week turns another seventh of it red."];
    $("#app").innerHTML = App.header() + `<div class="gbar tabhead"><h2>Progress</h2>${gearKey()}</div>
      <section class="prog lab${total ? "" : " fresh"}">${statueTop()}<div class="answer"><h3>${head}</h3><p>${text}</p>${total ? "" : `<button class="firstplay" data-play="${next.id}">Play ${next.name}</button>`}</div>
      ${skillTiles(rs, total)}${total ? bigChartHtml(rs) + percentilesHtml() + activityHtml(total) : ""}</section>`;
    applyTheme(); enter(); drawBig(); requestAnimationFrame(drawBig); /* again once the page has its final width */ const pick = $(".bigc select"); if (pick) pick.onchange = () => { BIG.id = pick.value; BIG.i = null; drawBig(); SFX.p("ui.pick"); };
    SisyArt.fill($(".sisy.free"), Math.min(7, daysThisWeek()));
    if (pendingNorms) { pendingNorms = false; const n = document.getElementById("norms"); if (n) setTimeout(() => n.scrollIntoView(), 60); }
    $("#app").onclick = e => {
      if (navClick(e)) return;
      const at = s => e.target.closest(s), play = at("[data-play]"); if (play) { go(play.dataset.play, play); return; }
      const mode = at(".bigc .psel button"); if (mode) { BIG.i = +mode.dataset.s; drawBig(); return; }
      const norm = at("[data-norm]"); if (norm) { normCurve(norm); return; }
      const every = at(".nall button"); if (every) { const ul = every.closest("ul"); ul.classList.remove("cut"); ul.querySelector(".hid button")?.focus({ preventScroll: true }); SFX.p("ui.more"); return; }
      const more = at(".nmore"); if (more) { const b = more.nextElementSibling, on = b.hidden; b.hidden = !on; more.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less"); return; }
    };
  }
  renderProgress = function () { return greek() ? greekPage.apply(this, arguments) : labPage(); };
  let w = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; drawBig(); } });
  // changing the look while Progress is open draws the right page for it
  new MutationObserver(() => { const p = document.querySelector("section.prog"); if (p && p.classList.contains("lab") === greek()) renderProgress(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin"] });
})();
