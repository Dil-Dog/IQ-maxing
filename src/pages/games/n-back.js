/* ABOUT THIS FILE
   N-Back (Jaeggi 2008 timing).
*/
/* ---------- N-Back ---------- */
G({
  id: "nback", name: "N-Back", cat: "memory", dir: "hi",
  blurb: "A square lights up each turn. Press Match when it is in the same spot as N turns ago. Trains working memory.",
  how: "Press Match (or the Space bar) when the position repeats from N steps back. A square every 3 seconds and 6 matches per round, as in the research version. Fewer than 3 mistakes moves you up a level, more than 5 moves you down (misses and false alarms both count).",
  fmt: s => `${Math.floor(s)}-back · ${Math.round((s % 1) * 101)}%`, statLabel: "Best level", avg: s => `about ${s.toFixed(1)}-back`,
  // a level only counts as reached at 50% or more: below that a round ranks under the level before it (3-back at 0% is not better than 2-back at 100%)
  rank: s => s % 1 * 101 < 49.5 ? s - 1 : s,
  mount(stage, ctx) {
    const N = LVL().nback || +(S().modes.nback || 1), T = 20 + N;
    // exactly 6 matches in the 20 scored trials, as in Jaeggi 2008 (a random 30% gave anywhere from 2 to 10)
    const tg = new Set(shuffle([...Array(T - N).keys()].map(k => k + N)).slice(0, 6));
    const seq = []; for (let i = 0; i < T; i++) { if (tg.has(i)) seq.push(seq[i - N]); else { let p; do p = rnd(0, 8); while (i >= N && p === seq[i - N]); seq.push(p); } }
    let i = -1, resp = false, hits = 0, miss = 0, fa = 0, cr = 0, missedLast = false, t0 = 0; // t0: when this turn began
    stage.innerHTML = `<div class="status" id="ne"><b>0 of ${T}</b> squares</div><div class="nbar"><i></i></div><div class="nbx" style="--nbn:${N}"><i id="nc" hidden></i><div class="pgrid" id="ng" data-n="${N}" style="grid-template-columns:repeat(3,1fr)">${Array.from({ length: 9 }, () => `<button tabindex="-1" aria-hidden="true"></button>`).join("")}${Array.from({ length: N }, (_, k) => `<i class="nbback" style="--k:${N - k}"><b>${N - k} ago</b></i>`).join("")}<i class="nbfront" aria-hidden="true"><b>Now</b></i><i class="nbslip" aria-hidden="true"></i><i class="nbfloor" aria-hidden="true"></i></div><div class="gsay" id="ns"></div></div><div class="row"><button class="btn pri" id="nm" disabled>Match</button></div>`;
    const ng = $("#ng", stage), cells = $$("#ng button", stage), nm = $("#nm", stage), ns = $("#ns", stage), cue = makeCue($("#nc", stage)); const ago = `${N} step${N > 1 ? "s" : ""} ago`;
    // .nbx (themes/lab/screens/nback.css): "1-BACK" and the line of words, under them a stack of glass plates (nback-glass.css): in front the one with the nine lamps, "Now", behind it one for each step back
    // (.nbback), "1 ago", "2 ago"; .nbfront: its rim, .nbslip: the blank sheet that leaves it at every step, .nbfloor: its reflection. Under the name a row of small lamps (roundLamps), one for each square: a match you caught turns green,
    // a mistake red, at the moment the words say so too. At its end your best level. Below, the Match key
    const lamps = roundLamps(stage, T), had = S().stats[statKey("nback", ctx.mode)];
    if (had && had.best != null) ctx.meta(`<span class="chip">Best <b>${Math.floor(had.best)}-back</b></span>`);
    const words = (t, cls = "") => { ns.innerHTML = t; ns.className = "gsay " + cls; };
    const ask = () => i < 0 ? words(`<span>Same square as <b>${ago}</b>? Tap Match</span>`) : words(i < N ? "Remember this square" : `Same square as ${ago}?`);
    cue("", `${N}-BACK`); ask();
    // the answer goes all at once, with the plate: the words, the color of the key; until the next square there is nothing to press
    const told = () => { nm.classList.remove("ok", "no"); nm.disabled = true; words("Next square coming"); };
    function respond() {
      if (i < N || resp || i >= T) return; resp = true;
      const tgt = seq[i] === seq[i - N];
      lamps.set(i, tgt); SFX.p(tgt ? "nback.ok" : "nback.no"); if (!tgt) FX.shake(nm); NbPlate.show(ng, cells, seq[i], seq[i - N], N, 3000 - (performance.now() - t0), ctx, told); tgt ? words("Correct", "good") : words("No match there", "bad"); nm.classList.add(tgt ? "ok" : "no");
    }
    // a square goes dark: one more turn lies behind you. A blank sheet lifts off the front plate and slides one place back, and every plate behind moves one place back with it (all alike and always blank: they show nothing about where the square was)
    function nbStep() { if (!FX.ok()) return; const s = $(".nbslip", stage), o = { duration: 460, easing: "cubic-bezier(.45,0,.25,1)" }; if (!s || !s.offsetWidth) return;
      const gone = `translateY(calc(-1*var(--stp))) scale(${1 - 2 * Math.min(9, 40 / N) / s.offsetWidth},.95)`; // where the first plate behind stands (--nar: nback.css)
      FX.solo(s, [{ transform: "scale(1.015)", opacity: 0 }, { transform: "scale(1.015)", opacity: 0.74, offset: 0.12 }, { opacity: 0.74, offset: 0.66 }, { opacity: 0.45, offset: 0.9 }, { transform: gone, opacity: 0 }], o);
      $$(".nbback", stage).forEach(b => FX.solo(b, [{ translate: "0 var(--stp)", scale: "1.05 1" }, { translate: "0 0", scale: "1 1" }], o));
    }
    nm.onclick = respond;
    ctx.key(e => { if (e.code === "Space" || e.key === "f" || e.key === "F") { e.preventDefault(); respond(); } });
    function score() {
      missedLast = false;
      if (i >= N) { const tgt = seq[i] === seq[i - N]; if (tgt && resp) hits++; else if (tgt) { miss++; missedLast = true; } else if (resp) fa++; else cr++; }
    }
    // accuracy = matches caught out of matches plus false alarms (pressing nothing scores 0%, not 70%)
    function trial() {
      score(); if (missedLast) lamps.set(i, false); else if (!resp) lamps.past(i); i++;
      if (i >= T) { const acc = Math.round(hits / Math.max(1, hits + miss + fa) * 100); const err = miss + fa, nx = err < 3 ? Math.min(8, N + 1) : err > 5 ? Math.max(1, N - 1) : N; LVL().nback = nx; ctx.done(N + acc / 101, `${hits} of ${hits + miss} matches, ${fa} false alarm${fa === 1 ? "" : "s"}. ` + (nx > N ? `Level up to ${nx}-back` : nx < N ? `Next round eases to ${nx}-back` : `Next round stays at ${nx}-back`)); return; }
      NbPlate.clear(ng); t0 = performance.now(); resp = false; nm.classList.remove("ok", "no"); nm.disabled = i < N; // nothing to match until there is a square to compare with
      // a miss is only shown once its turn is over: the whole 3 seconds count, as in the research version (v178)
      if (missedLast) { const me = i; words("Missed a match", "bad"); SFX.p("nback.no"); ctx.t(() => { if (i === me && !resp) ask(); }, 1100); } else ask();
      stage.style.setProperty("--nbp", (i + 1) / T); $("#ne", stage).innerHTML = `<b>${i + 1} of ${T}</b> squares`; lamps.at(i);
      cells.forEach((c, k) => c.classList.toggle("lit", k === seq[i])); FX.ring(cells[seq[i]], "var(--red)", 1.45, 760); SFX.p("nback.ping");
      ctx.t(() => { cells.forEach(c => c.classList.remove("lit")); if (!NbPlate.on(ng)) nbStep(); }, 500);
      ctx.t(trial, 3000);
    }
    // the app went to the background: squares went by unseen, so this round starts over
    ctx.away(() => {}, () => { App.clean(); App.start(App.current); });
    window.IQ_test = { seq, N, get i() { return i; } };
    ctx.t(trial, 1200);
  }
});

