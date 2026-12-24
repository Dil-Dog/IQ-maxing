/* ABOUT THIS FILE
   Chess Coach: the coach's words always fit their place, in a game and in a lesson, so the board never has to shrink for them.
   When there is a lot to say, first the list of moves steps aside, then the words get a size or two smaller, and what still
   doesn't fit waits behind a More key. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= the coach's words fit ================= */
    let wordsKey = "", saidIn = null, saidH = 0;
    function fitWords() {
      const p = $("#cctxt", stage) || $("#lest", stage) || $(".lesq>.coachcard p", stage); if (!p) return;
      const say = p.closest(".ccoach,.coachcard"), box = p.closest(".ccpanel") || say, words = p.parentElement; // words: the text and anything under it
      if (!say.clientHeight) return; // hidden behind the how-to card
      const key = [p.innerHTML, ($("#ccact", stage) || {}).innerHTML, stage.clientWidth, stage.clientHeight, Math.min(7, $$("#ccmv>span", stage).length)].join("|");
      if (key === wordsKey && p.dataset.fit) return;
      wordsKey = key; p.dataset.fit = 1; fitNow(p, say, box, words);
      const h = box.offsetHeight; if (saidIn === box && p.id === "cctxt" && innerWidth < 700 && saidH && Math.abs(h - saidH) > 8) grow(box, say, saidH / h); saidIn = box; saidH = h;
    }
    // in a game his box is low while he has one line, and rises over the line of moves when he explains: its plate stretches up from its foot, then the words stand on it
    function grow(box, say, from) {
      FX.a(box, [{ transform: `scaleY(${from})` }, { transform: "none" }], { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)" });
      FX.a(say, [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: 240 });
    }
    // the newest moves in view; one that would be cut at the left edge stays out until you swipe
    function lastMoves(el) {
      el.scrollLeft = el.scrollWidth; el.scrollTop = el.scrollHeight; const x = el.getBoundingClientRect().left;
      if (el.scrollLeft) $$("span", el).forEach(s => s.classList.toggle("cut", s.getBoundingClientRect().left < x)); el.ontouchstart = el.onwheel = () => $$(".cut", el).forEach(s => s.classList.remove("cut"));
    }
    function fitNow(p, say, box, words) {
      const room = () => { const cs = getComputedStyle(say); return say.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - words.offsetHeight; };
      box.classList.remove("nomv", "ovk", "t1", "t2", "ccopenw"); if (say.classList.contains("alert")) box.classList.add("nomv", "ovk"); // "Hold on" waits for an answer: his card has the room of the moves and of the keys
      p.classList.remove("ccclip"); p.style.maxHeight = ""; $(".ccmore", say)?.remove();
      if (p.id !== "cctxt") say.classList.toggle("short", p.textContent.length <= (innerHeight >= 800 ? 240 : 110)); // a few words are said large (a game sets this itself)
      say.classList.toggle("lead", !!$("#ccmv.none", stage) && say.classList.contains("short")); // nobody has moved yet: he has the whole card (score-sheet.css)
      if (room() < 0) say.classList.remove("lead");
      if (room() < 0) say.classList.remove("short");
      if (room() < 0) box.classList.add("nomv");
      if (room() < 0) box.classList.add("t1");
      if (room() < 0) box.classList.add("t2");
      const mv = $("#ccmv", stage); if (mv) lastMoves(mv); // the newest move stays in view when the sheet changes size
      if (room() >= 0) return;
      p.insertAdjacentHTML("afterend", `<button type="button" class="ccmore" aria-expanded="false">More</button>`);
      const line = parseFloat(getComputedStyle(p).lineHeight);
      p.classList.add("ccclip"); p.style.maxHeight = Math.max(1, Math.floor((p.offsetHeight + room()) / line + .02)) * line + "px";
      $(".ccmore", say).onclick = e => { e.stopPropagation(); const on = box.classList.toggle("ccopenw"); e.currentTarget.textContent = on ? "Less" : "More"; e.currentTarget.setAttribute("aria-expanded", on); };
    }
    new MutationObserver(fitWords).observe(stage, { childList: true, subtree: true, characterData: true });
    new ResizeObserver(fitWords).observe(stage);
    document.fonts?.ready.then(() => { wordsKey = ""; fitWords(); });
