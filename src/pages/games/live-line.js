/* ABOUT THIS FILE
   The live line: the one line right under a game's name, in the same place in every game. LiveLine.tidy() takes whatever a game wrote on it
   ("Question 3/12 · <b>2 correct</b> · level 1") and sets the live number first and large, its unit small, and the rest after it in quiet words.
   At most two values stand on it. Your best is at its right end until your first answer, then the mark on the bar takes over (race-bar.js); beside a mode key it stays. Class "rdk" = words only a computer shows, because a phone tells them another way (the lamps, the board).
   Words that no longer fit give way. A game only writes its status line; nothing here changes what it says.
   Looks: themes/lab/screens/live-line.css. Listed by readouts.js.
*/
const LiveLine = {
  // "0 of 25" → a large 0, a small "of 25". rollCount() has already put its number in a span
  number(b) {
    if ($(".rdn", b)) return;
    const first = b.firstElementChild; if (first && first.tagName === "SPAN") { first.classList.add("rdn"); return; }
    const m = /^([−\d.:]+)(.*)$/.exec(b.textContent); if (!m) return;
    const n = document.createElement("span"); n.className = "rdn"; n.textContent = m[1]; b.replaceChildren(n, m[2]);
  },
  tidy(line) {
    const b = $("b", line); if (!b) return this.room(line);
    if ($(".rdn", b) && $(":scope>.rdr", line)) return this.room(line);
    [...line.children].forEach(c => { if (c.textContent.trim() === "·") c.textContent = "\u2003"; });
    this.number(b); if (b.parentNode !== line) return this.room(line);
    const put = [], word = (t, tight) => { const s = document.createElement("span"); s.className = tight ? "rdr rdu" : "rdr"; s.textContent = t; put.push(s); };
    let after = false;
    [...line.childNodes].forEach(n => {
      if (n === b) { after = true; return; }
      if (n.nodeType === 3) { const sep = !after || /^\s*·/.test(n.data); n.data.split("·").map(t => t.trim()).filter(Boolean).forEach((t, k) => word(t, !sep && !k)); n.remove(); return; }
      if (after && n.firstChild && n.firstChild.nodeType === 3) n.firstChild.data = n.firstChild.data.replace(/^\s*·\s*/, "");
    });
    if (!put.length) { const s = document.createElement("span"); s.className = "rdr"; put.push(s); }
    line.prepend(b); put.forEach(s => line.append(s)); this.room(line);
  },
  // keep clear of the best score, and of the mode key beside it. Beside a mode key the best stands only where everything else on the line fits too: whole ("Best 14 moves"),
  // else without its unit ("Best 14"), else not at all; and once it had to go it stays away for the round. "bst0" to "bst2" on .gwrap says which. A clock always gets room for 10:00
  room(line) {
    const m = $("#gmeta"), k = $(".mlab"), w = $(".gwrap"); if (!w || !line.isConnected) return;
    const key = [m ? m.textContent : "", k ? k.textContent : "", line.textContent.length, (line.dataset.clock || "").length, innerWidth].join("|"); if (line._room === key) return; line._room = key;
    const c = m && !$(".chip+.chip", m) && $(".chip", m), keyW = k && k.offsetWidth ? k.offsetWidth + 12 : 0, set = n => { [0, 1, 2].forEach(x => w.classList.toggle("bst" + x, keyW > 0 && x === n)); };
    let n = w.classList.contains("bst0") ? 0 : w.classList.contains("bst1") ? 1 : 2; set(n);
    const x = line.getBoundingClientRect();
    if (keyW && c && x.width) { // Mate Finder's line is not this one
      const at = getComputedStyle(line, "::before"), clock = line.dataset.clock ? Math.max(75, parseFloat(at.width) || 0) + 16 : 0;
      const words = [...line.children].reduce((a, e) => a + (e.offsetWidth ? e.offsetWidth + parseFloat(getComputedStyle(e).marginLeft) : 0), 0);
      while (n && clock + words + 16 + c.offsetWidth + keyW > x.width) set(--n);
    }
    line.style.setProperty("--rdx", (c && c.offsetWidth ? c.offsetWidth + 10 : 0) + keyW + "px");
  },
  // a new round. race = the mark for your best on the bar, told whenever the line changes
  watch(stage, race) {
    const w = $(".gwrap"), nums = l => (l.textContent.match(/\d+/g) || []).join(); let was = null; w.classList.remove("rdgo", "bst0", "bst1");
    stage._line = l => { this.tidy(l); if (was === null) was = nums(l); else if (nums(l) !== was) w.classList.add("rdgo"); if (race) race(l); };
    const go = () => { const l = $(":scope>.status", stage); if (l) stage._line(l); }; go();
    if (stage._live) return; stage._live = 1; new MutationObserver(go).observe(stage, { childList: true, subtree: true });
  }
};
