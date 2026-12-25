/* ABOUT THIS FILE
   Chess Coach review: who stands better, as words, a thin bar and a graph, and small helpers for the step-through screen.
   Part of coach.js, listed there just before review.js.
*/
    const RV_IC = { play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" stroke-linejoin="round"/></svg>` };
    // who stands better, in words. s: the score from your side
    function rvWords(s, name) {
      const p = ccWin(ccCp(s)), who = how => p > 50 ? `You're ${how}` : `${name} is ${how}`;
      if (ccMate(s)) { const k = ccMateIn(s); return !k ? "Checkmate" : s > 0 ? `You have mate in ${k}` : `${name} has mate in ${k}`; }
      const d = Math.abs(p - 50); return d < 3 ? "Even" : who(d < 10 ? "slightly better" : d < 30 ? "better" : "winning");
    }
    // the wide key says what it does now
    const rvNextKey = (start, quick, end) => start ? `Start${RV_IC.play}` : quick ? `Skip${RV_IC.play}` : end ? `Summary` : `Next${CC_IC.next}`;
    // who was better over the game. Above the middle line is you; tap to jump to a move
    function rvGraph(ev, you, at, cls, name) {
      const W = 320, H = 64, n = ev.length, M = H / 2; if (n < 2) return "";
      const y = s => { const w = ccWin(ccCp(you === "w" ? s : -s)); return 5 + (1 - w / 100) * (H - 10); }, x = i => i / (n - 1) * W;
      const area = `M0 ${M}L${ev.map((s, i) => `${x(i).toFixed(1)} ${y(s).toFixed(1)}`).join("L")}L${W} ${M}z`;
      const hits = ev.slice(1).map((s, i) => `<rect data-gi="${i}" x="${(x(i + 1) - W / (n - 1) / 2).toFixed(1)}" y="0" width="${(W / (n - 1)).toFixed(1)}" height="${H}" fill="transparent"/>`).join("");
      const pos = i => `left:${(x(i) / W * 100).toFixed(2)}%;top:${(y(ev[i]) / H * 100).toFixed(1)}%`;
      // a dot on each move worth a look, the most serious first; one that would lie on another is left out
      const marks = ["blunder", "miss", "mistake", "brilliant", "only"], kept = at >= 0 ? [at] : [];
      const dots = marks.flatMap(k => cls.flatMap((c, i) => c === k ? [i] : [])).map(i => {
        if (kept.some(j => Math.abs(x(i) - x(j)) < 12)) return "";
        kept.push(i); return `<i style="${pos(i + 1)};background:${CC_CLS[cls[i]].c}"></i>`;
      }).join("");
      // move numbers, about five of them, at round numbers
      const full = Math.ceil((n - 1) / 2), step = [5, 10, 20, 25, 50, 100].find(s => full / s <= 5) || 100;
      let ax = `<span style="left:0">1</span>`; for (let m = step; m < full - step / 4; m += step) ax += `<span style="left:${(x(2 * m - 1) / W * 100).toFixed(1)}%">${m}</span>`;
      return `<div class="ccgraph"><div class="plot"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Who was better over the game">
        <clipPath id="rvup"><rect width="${W}" height="${M}"/></clipPath><clipPath id="rvdn"><rect y="${M}" width="${W}" height="${M}"/></clipPath>
        <path d="${area}" class="up" clip-path="url(#rvup)"/><path d="${area}" class="dn" clip-path="url(#rvdn)"/><path d="M0 ${M}H${W}" class="mid"/>${at >= 0 ? `<path d="M${x(at + 1)} 0V${H}" class="at"/>` : ""}${hits}</svg><b class="side">You</b><b class="side them">${esc(name)}</b>${dots}${at >= 0 ? `<i class="now" style="${pos(at + 1)}"></i>` : ""}</div>
        <div class="ax" aria-hidden="true">${ax}<span class="end" style="left:100%">${full}</span></div></div>`;
    }
    // a long comment in a small card: first the words get smaller, then the best line goes
    // a comment of a few words is said large, one sentence larger still, so his card is never half empty; a long one steps down until it fits
    function rvFit(rv) {
      const over = () => rv.scrollHeight > rv.clientHeight + 1, p = rv.querySelector("p:not(.hd)");
      rv.classList.remove("f00"); const len = p ? p.textContent.length : 999;
      for (const [c, most] of [["f0", 90], ["f00", 60]]) if (len <= most && !over()) { rv.classList.add(c); if (over()) rv.classList.remove(c); }
      for (const c of ["f1", "f2", "f3"]) if (over()) rv.classList.add(c);
    }
    // the list of moves lies over the comment until you pick a move or close it
    function rvList(stage, tap) {
      const l = $("#rvlist", stage), b = $(".rvk.ls", stage); if (!l || !b) return;
      l.hidden = !(tap && l.hidden); b.setAttribute("aria-expanded", String(!l.hidden)); b.innerHTML = l.hidden ? CC_IC.list : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
      const on = !l.hidden && $("#ccml button.on", stage); if (on) $("#ccml", stage).scrollTop = on.offsetTop - 60;
    }
    // the coach's story: a long one shows its first lines and a key for the rest
    function rvStory(stage) {
      const p = $(".cc-sum .coachcard p", stage); p.classList.add("cut"); if (p.scrollHeight <= p.clientHeight + 4) { p.classList.remove("cut"); return; }
      p.insertAdjacentHTML("afterend", `<button class="rvmore">Read more</button>`); p.nextElementSibling.onclick = e => { e.stopPropagation(); p.classList.remove("cut"); e.target.remove(); };
    }
