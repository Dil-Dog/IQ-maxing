/* ABOUT THIS FILE
   Progress: summary first, details on demand. This file continues the code from the file listed just before it in src/app.html.
*/
  /* ---------- Progress: summary first, details on demand ---------- */
  const NORM_KEYS = () => Object.keys(NORMS);
  function compactProgress() {
    const prog = document.querySelector("section.prog"); if (!prog || prog.dataset.v73) return;
    prog.dataset.v73 = 1;
    // 1. game cards: stats only; the chart opens on tap
    prog.querySelectorAll(".pcard.pg").forEach(card => {
      card.classList.add("fold");
      const t = document.createElement("button");
      t.type = "button"; t.className = "pmore"; t.setAttribute("aria-expanded", "false");
      t.setAttribute("aria-label", "Show chart for " + (card.querySelector("h4") || {}).textContent);
      t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      card.appendChild(t);
    });
    // 2. percentiles: one line per test, curve on tap; method + sources folded away
    const norms = prog.querySelector("#norms");
    if (norms) {
      const ph = norms.querySelector(".ph h3"); if (ph) ph.textContent = "Percentiles";
      const curves = norms.querySelector(".ncurves");
      norms.querySelectorAll(".ncurve").forEach(nc => {
        const sp = nc.querySelector(":scope > span"), m = sp && sp.textContent.match(/(\d+)(st|nd|rd|th) percentile/);
        const name = nc.querySelector(":scope > b");
        const head = document.createElement("button");
        head.type = "button"; head.className = "nhead"; head.setAttribute("aria-expanded", "false");
        head.innerHTML = `<b>${name ? name.innerHTML : ""}</b><em class="${m ? "" : "nil"}">${m ? m[1] + "<small>" + m[2] + "</small>" : "–"}</em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        if (name) name.remove();
        nc.prepend(head); nc.classList.add("fold");
      });
      const about = document.createElement("div"); about.className = "nabout";
      const keep = [...norms.children].filter(x => !x.classList.contains("ph") && x !== curves);
      about.innerHTML = `<button type="button" class="nab" aria-expanded="false">How percentiles work · sources</button><div class="nbody"></div>`;
      const body = about.querySelector(".nbody"); keep.forEach(x => body.appendChild(x));
      norms.appendChild(about);
      norms.insertAdjacentHTML("afterbegin", "");
      // percentiles sit right under the skill overview: summary before detail
      const sk = prog.querySelector(".pskills"); if (sk) sk.insertAdjacentElement("afterend", norms);
    }
    // 3. section labels so the page reads top-down
    const lab = (el, txt) => { if (el) el.insertAdjacentHTML("beforebegin", `<h3 class="plab">${txt}</h3>`); };
    lab(prog.querySelector(".pskills"), "Skills");
    lab(prog.querySelector(".pcat"), "Every game");
  }
  function redraw(card) {
    try {
      const g = gameById(card.dataset.g2), ser = progSeries(g), s = ser[+(card.dataset.si || 0)];
      if (s) progChart(card.querySelector(".pch"), s, PROG_DIR(g));
    } catch (e) {}
  }
  document.addEventListener("click", e => {
    const prog = e.target.closest && e.target.closest("section.prog[data-v73]"); if (!prog) return;
    const ab = e.target.closest(".nab");
    if (ab) { const w = ab.parentElement, on = !w.classList.contains("open"); w.classList.toggle("open", on); ab.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less"); return; }
    const nh = e.target.closest(".nhead");
    if (nh) { const c = nh.parentElement, on = !c.classList.contains("open"); c.classList.toggle("open", on); nh.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less"); return; }
    const card = e.target.closest(".pcard.pg.fold"); if (!card) return;
    if (e.target.closest(".psel button")) { if (card.classList.contains("open")) requestAnimationFrame(() => redraw(card)); return; }
    if (e.target.closest(".pch")) return; // scrubbing the chart
    const on = !card.classList.contains("open");
    card.classList.toggle("open", on);
    const b = card.querySelector(".pmore"); if (b) { b.setAttribute("aria-expanded", on); b.setAttribute("aria-label", (on ? "Hide" : "Show") + " chart for " + (card.querySelector("h4") || {}).textContent); }
    if (on) redraw(card);
    SFX.p(on ? "ui.more" : "ui.less");
  });
  // skill tiles still jump to their section
  const rp0 = renderProgress;
  renderProgress = function () { const r = rp0.apply(this, arguments); try { compactProgress(); } catch (e) { console.error(e); } return r; };
})();
