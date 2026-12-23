/* ABOUT THIS FILE
   Results screens fit one phone screen (Dylan 2026-12-18: nothing inside a game scrolls, results included).
   When a round's results panel would run past the bottom, it tightens step by step (html[data-fit] 1-7, styles in
   results-fit.css): mode keys and best chip hide, the norm text shortens to one line with its Sources link beside the percentile,
   then the ring, bell curve and notes shrink until it fits. Late arrivals (the online leaderboard line) re-check it.
   Ported from the "your usual range" demo (app-src/usual-range/fit.js), v170.
*/
(() => {
  const H = document.documentElement;
  const topOf = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
  // how far the results run past the screen. The Lab page is measured by its last row of keys and the padding below it: its parts move
  // while they come in, and scrollHeight would count that movement
  const over = () => {
    const pn = document.querySelector(".panel.result"); if (!pn) return 0;
    if (!pn.matches(".rpage")) return Math.max(topOf(pn) + pn.offsetHeight + 12, H.scrollHeight) - innerHeight;
    let pad = 0; for (let e = pn; e; e = e.parentElement) pad += parseFloat(getComputedStyle(e).paddingBottom) || 0;
    const last = pn.lastElementChild; return Math.ceil(topOf(last) + last.offsetHeight + Math.max(12, pad) - innerHeight);
  };
  const tighten = pn => { const was = +(H.dataset.fit || 0); let lv = was; while (lv < 7 && over() > 0) H.dataset.fit = ++lv; if (pn && lv !== was) fitScore(pn); }; // a smaller ring needs a smaller score
  function fit(pn) {
    if (pn.dataset.fit) return; pn.dataset.fit = 1;
    H.classList.add("res");
    const pc = pn.querySelector(".pctl:not(.me):not(.nil)");
    if (pc) { const sp = pc.querySelector("span"), sm = pc.querySelector("small"), a = sm && sm.querySelector("a");
      if (sp) sp.textContent = sp.textContent.split(". ")[0] + ".";
      // the Sources link moves up beside the percentile, so it stays even when the notes below are hidden
      const b = pc.querySelector("b"); if (a && b) { a.textContent = "Sources"; a.className = "msrc"; b.append(" ", a); } if (sm) sm.remove(); }
    tighten(); fitScore(pn);
    if (window.ResizeObserver) new ResizeObserver(() => { if (pn.isConnected) tighten(pn); }).observe(pn);
  }
  // the score keeps to one line inside a smaller ring: shrink its font to the final text's width
  function fitScore(pn) {
    const g = App.current, el = pn.querySelector("#scoreN"), wrap = pn.querySelector(".scorewrap"); if (!g || !el || !wrap || pn.matches(".rpage")) return; // the Lab page sizes its own score
    const st = S().stats[statKey(g.id, modeOf(g))], h = st && st.hist[st.hist.length - 1]; if (!h) return;
    const probe = el.cloneNode(); probe.textContent = g.fmt(h[1]); probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap"; wrap.appendChild(probe);
    let fs = parseFloat(getComputedStyle(probe).fontSize); const room = wrap.offsetWidth * (H.dataset.skin === "greek" ? 0.6 : 0.8); // Greek: inside the laurel wreath
    while (probe.offsetWidth > room && fs > 14) { fs -= 1; probe.style.fontSize = fs + "px"; }
    probe.remove(); el.style.fontSize = fs + "px";
  }
  const clear = () => { H.classList.remove("res"); delete H.dataset.fit; };
  new MutationObserver(() => { const pn = document.querySelector(".panel.result:not([data-fit])"); if (pn) requestAnimationFrame(() => fit(pn)); else if (!document.querySelector(".panel.result")) { if (H.classList.contains("res")) clear(); } }).observe(document.body, { childList: true, subtree: true });
})();
