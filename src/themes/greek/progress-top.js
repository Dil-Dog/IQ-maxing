/* ABOUT THIS FILE
   Greek theme: the top of Progress. The scene from edge to edge with the days this week on its sky, the answer to "am I getting
   better?" cut into a marble tablet under it, then the six skills as one colonnade: a score on
   each column, and its height is that score against your own usual one; a column that clearly moved carries by how much on its capital. The rest comes on a tap. The words come from Lab's page
   (pages/progress/answer.js), so both looks say the same things. The totals move down to Activity. Looks: progress-top.css.
   A part of greek.js, which lists it.
*/
(() => {
  const before = renderProgress;
  // under a column: the middle of the last five rounds of the game its skill is judged by, and the verdict, all worked out as in
  // Lab's lanes (pages/progress/skill-lanes.js). The game and the middle of the rounds before come on a tap (plaque)
  const told = {}, high = {}; // high = how tall a column is, 0 to 1; USUAL is your usual score; null = no usual score yet
  const USUAL = .42;
  // The rule for a height, from r.at (how far the last five rounds stand from your usual, 1 = the edge of your normal range; pages/progress/verdicts.js):
  // inside the range a column ends close to the line, at most .12 off it, so ordinary ups and downs look ordinary; past the edge it stands at least .4 off, and up to .56 at
  // 1.7 times the range. Below the line there is less room, so the same steps are .72 as long. The order of two scores is never changed
  const tall = r => { const s = Math.sign(r.at), far = Math.abs(r.at), off = far >= 1 ? .4 + .16 * Math.min(1, (far - 1) / .7) : vdLean(r) ? .12 : .1 * far; return USUAL + s * off * (s < 0 ? .72 : 1); };
  function underColumn(a, rs) {
    const k = a.getAttribute("href").replace("#prog-", ""), r = skillLead(rs.filter(r => r.g.cat === k)), em = a.querySelector("em"), skill = CATS.find(c => c.k === k).name; if (!em) return;
    if (!r) { em.className = "nil"; em.textContent = "No rounds"; high[k] = null; told[k] = `<b>${skill}</b><span>Not played yet</span>`; return; }
    const g = r.g, s = r.test || r.s, band = vdBand(g, s), now = r.now ?? vdUsual(g, s), [val, unit] = bigScore(s, now), nb = g.id === "nback" && band, score = nb ? unit : val, side = band ? vdLean(r) : 0;
    // a column that moved carries the size of the change on its capital, "+20" or "−3.5s" (the gain of Lab's lanes, laneGain); the word under it says which way that is
    const gain = band && /^(up|down)$/.test(r.v) ? laneGain(g, r) : "", pairs = g.id === "pairs", less = /faster|fewer/.test(gain), more = /slower|more$/.test(gain), size = gain && (less ? "−" : more ? "+" : "") + gain.split(" ")[0];
    if (size) a.dataset.gain = size;
    const word = r.v === "up" ? trArw(true) + (less ? pairs ? "Fewer" : "Faster" : "Up") : r.v === "down" ? trArw(false) + (more ? pairs ? "More" : "Slower" : "Down") : band ? "Usual" : r.need ? plural(r.need, "more round") : "Rating";
    em.className = r.v === "up" || r.v === "down" ? r.v : "nil"; em.innerHTML = word;
    high[k] = band ? tall(r) : null; a.dataset.score = score;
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
  // a column (drawn by time-of-day.js) is as tall as its score is good: your usual one reaches the line behind all six, better stands above it.
  // Its label becomes the score, not a level nobody can explain
  function measure(row) {
    row.querySelectorAll(".psk").forEach(a => {
      const c = a.querySelector(".gkcol"), k = a.getAttribute("href").replace("#prog-", ""), t = c && c.querySelector("small"); if (!t) return;
      t.textContent = a.dataset.score || ""; c.removeAttribute("aria-label"); c.classList.toggle("stump", high[k] == null); c.style.setProperty("--f", high[k] ?? 0);
      if (a.dataset.gain) { c.classList.add("told"); t.insertAdjacentHTML("afterend", `<u class="gkgain">${a.dataset.gain}</u>`); }
    });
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
    fig.insertAdjacentHTML("afterend", `<div class="gktablet"><h3 style="--n:${head.replace(/<br>/, "").length}">${head}</h3><p>${text}</p></div>`);
    const row = prog.querySelector(".pskills"), cols = [...prog.querySelectorAll(".psk")], title = row.previousElementSibling;
    cols.forEach(a => { a.setAttribute("role", "button"); a.setAttribute("aria-expanded", false); underColumn(a, rs); });
    plaque(row);
    // the heading says what the scores are and what the line is, the step says how to read a column
    if (title && title.matches(".plab")) title.insertAdjacentHTML("beforeend", `<span class="gklevel"><i></i>your usual</span>`);
    row.insertAdjacentHTML("beforeend", `<p class="gkstep">Last five rounds, taller is better</p><i class="gkline" aria-hidden="true"></i>`);
    // one skill is open from the start: the one that moved, else the first you have played
    setTimeout(() => { measure(row); (row.querySelector(".psk:has(em.up)") || row.querySelector(".psk[data-score]"))?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: -1 })); });
    // totals beside the calendar they add up
    const tiles = prog.querySelector(".ptiles"), grid = prog.querySelector(".heat .ph");
    if (tiles && grid) { tiles.children[2]?.remove(); grid.after(tiles); }
  }
  renderProgress = function () { const r = before.apply(this, arguments); if (document.documentElement.dataset.skin === "greek") top(); return r; };
  if (location.hash === "#progress") renderProgress();
})();
