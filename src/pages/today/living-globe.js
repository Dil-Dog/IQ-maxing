/* ABOUT THIS FILE
   Today: living globe and the over-drag Easter egg.
*/
/* v61: living globe on Today + over-drag Easter egg */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const liven = () => {
    document.querySelectorAll(".h2inst .rg").forEach(rg => {
      const g = rg.querySelector(".gsv");
      if (g && !g.classList.contains("liv")) {
        g.classList.add("liv");
        const first = g.querySelector("ellipse");
        for (let k = 0; k < 3; k++) { const e = document.createElementNS(NS, "ellipse"); e.setAttribute("class", "mer"); e.setAttribute("cx", 50); e.setAttribute("cy", 50); e.setAttribute("rx", 40); e.setAttribute("ry", 40); first.parentNode.insertBefore(e, first); }
        g.querySelectorAll('circle[r="2.6"]').forEach(c => { if (c.getAttribute("fill") && c.getAttribute("fill").includes("red")) c.classList.add("lit"); });
      }
      if (!rg.querySelector(".sat")) { const s = document.createElement("i"); s.className = "sat"; s.setAttribute("aria-hidden", "true"); rg.appendChild(s); }
    });
  };
  new MutationObserver(liven).observe(document.documentElement, { childList: true, subtree: true });
  liven();

  /* Easter egg: keep dragging up past the end of the page */
  const egg = document.createElement("div"); egg.id = "egg"; egg.setAttribute("aria-hidden", "true");
  egg.innerHTML = `<div><svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M38 22h44M42 22v10c-10 4-16 12-16 24v66c0 8 6 14 14 14h40c8 0 14-6 14-14V56c0-12-6-20-16-24V22"/>
    <path d="M30 20h60" stroke-width="5" stroke-linecap="round"/>
    <path d="M28 78h64" stroke-opacity=".35"/>
    <g class="brain" stroke-width="1.8"><path d="M44 96c-6-1-9-7-6-12-3-5 1-11 6-11 1-6 9-8 13-4 4-4 12-3 14 2 6-1 10 5 8 10 4 4 2 11-4 12-1 5-7 8-12 6-3 4-10 4-13 0-4 2-9 0-6-3z" fill="var(--panel)"/><path d="M60 72v28M50 82c3 2 6 2 10 0M62 88c4 2 8 1 10-2" stroke-opacity=".6"/></g>
    <circle class="bub" cx="48" cy="112" r="2.5"/><circle class="bub" cx="70" cy="116" r="2"/><circle class="bub" cx="58" cy="118" r="3"/><circle class="bub" cx="78" cy="110" r="1.6"/>
    <path class="zap" d="M92 40l8-6-4 8 8-4" stroke="var(--red)" stroke-width="2.4" stroke-linecap="round"/><path class="zap" d="M26 44l-8-4 6 6-8-2" stroke="var(--red)" stroke-width="2.4" stroke-linecap="round"/>
  </svg><div class="cap">Specimen 001 · <b>your brain</b><br>it wants a game, not more scrolling</div></div>`;
  document.body.appendChild(egg);
  const MAX = 250, TRIG = 130, DEAD = 70;
  let y0 = null, d = 0, fired = false, hold = null;
  const atEnd = () => document.documentElement.classList.contains("pin") || innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const wrap = () => document.querySelector(".wrap");
  const tabH = () => { const t = document.getElementById("tabbar"); return t && getComputedStyle(t).display !== "none" ? t.getBoundingClientRect().height : 0; };
  const set = v => {
    d = v; const w = wrap(); if (w) w.style.transform = v ? `translateY(${-v}px)` : "";
    egg.style.bottom = tabH() + "px"; egg.style.setProperty("--d", v + "px");
    if (v > TRIG && !fired) { fired = true; egg.classList.add("on"); try { Sound.play("good"); } catch (e) {} if (navigator.vibrate) navigator.vibrate(12); }
  };
  const release = () => {
    y0 = null; if (!d) return;
    const w = wrap(); const back = () => { if (w) { w.classList.remove("pulling"); w.classList.add("snap"); } egg.classList.add("snap"); set(0); fired = false; setTimeout(() => { if (w) w.classList.remove("snap"); egg.classList.remove("snap", "on"); }, 600); };
    clearTimeout(hold); back();
  };
  const ok = () => !App.current && document.documentElement.dataset.scr === "home" && !reduced;
  addEventListener("touchstart", e => { if (ok() && atEnd() && e.touches.length === 1) y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchmove", e => {
    if (y0 == null) return; const raw = y0 - e.touches[0].clientY;
    if (raw <= DEAD || !atEnd()) { if (d) set(0); return; }
    clearTimeout(hold); const w = wrap(); if (w) { w.classList.remove("snap"); w.classList.add("pulling"); }
    set(MAX * (1 - Math.exp(-(raw - DEAD) / 200)));
  }, { passive: true });
  addEventListener("touchend", release, { passive: true });
  addEventListener("touchcancel", release, { passive: true });
  let acc = 0, wt = null;
  addEventListener("wheel", e => {
    if (!ok() || !atEnd() || e.deltaY <= 0) return; acc += e.deltaY; const w = wrap(); if (w) w.classList.add("pulling");
    set(MAX * (1 - Math.exp(-Math.max(0, acc - 2 * DEAD) / 400))); clearTimeout(wt); wt = setTimeout(() => { acc = 0; release(); }, 180);
  }, { passive: true });
})();

