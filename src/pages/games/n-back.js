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
    let i = -1, resp = false, hits = 0, miss = 0, fa = 0, cr = 0, missedLast = false;
    stage.innerHTML = `<div class="status" id="ne"><b>0 of ${T}</b> squares</div><div class="nbar"><i></i></div><div class="nbx"><i id="nc" hidden></i><div class="pgrid" id="ng" style="grid-template-columns:repeat(3,1fr);--nbn:${N}">${Array.from({ length: 9 }, () => `<button tabindex="-1" aria-hidden="true"></button>`).join("")}${Array.from({ length: N }, (_, k) => `<i class="nbback" style="--k:${N - k}"><b></b><b></b><b></b></i>`).join("")}</div><div class="gsay" id="ns"></div></div><div class="row"><button class="btn pri" id="nm" disabled>Match</button></div>`;
    const cells = $$("#ng button", stage), nm = $("#nm", stage), ns = $("#ns", stage), cue = makeCue($("#nc", stage)); const ago = `${N} step${N > 1 ? "s" : ""} ago`;
    // .nbx (themes/lab/screens/nback.css): "1-BACK", the line of words (the whole rule until the first square), the nine lamps, and behind their deck one more deck for each step back (.nbback). How far the round is stands in the readouts. Under it the Match key
    const words = (t, cls = "") => { ns.innerHTML = t; ns.className = "gsay " + cls; };
    const ask = () => i < 0 ? words(`<span>Same square as <b>${ago}</b>? Tap Match</span>`) : words(i < N ? "Remember this square" : `Same square as ${ago}?`);
    cue("", `${N}-BACK`); ask();
    function respond() {
      if (i < N || resp || i >= T) return; resp = true;
      const tgt = seq[i] === seq[i - N];
      SFX.p(tgt ? "nback.ok" : "nback.no"); if (tgt) nbFit(); else { FX.shake(nm); nbTag(seq[i - N], `${N} ago`); } tgt ? words("Correct", "good") : words("No match there", "bad"); nm.classList.add(tgt ? "ok" : "no");
    }
    // right: the board from N steps ago rises behind the lamps, green, and drops back into its place. All of it lights, so it tells nothing about where a square was
    function nbFit() { const old = $(".nbback", stage); if (!old || !old.offsetWidth || !FX.ok()) { FX.ring(nm, "#1FAA69", 1.3); return; } old.classList.add("fits"); FX.solo(old, [{ translate: "0 0", easing: "cubic-bezier(.2,.8,.3,1)" }, { translate: "0 -16px", offset: .45, easing: "cubic-bezier(.6,0,.9,.5)" }, { translate: "0 2px", offset: .85 }, { translate: "0 0" }], { duration: 380, easing: "linear" }); ctx.t(() => old.classList.remove("fits"), 380); }
    function nbTag(k, txt) { const c = cells[k]; if (!c) return; $$(".nbt", stage).forEach(x => x.remove()); const t = document.createElement("span"); t.className = "nbt"; t.textContent = txt; c.appendChild(t); FX.ring(c, "#8A8A92", 1.3, 520); FX.a(c, FX.tint("140,140,150", 0.45), { duration: 700 }); ctx.t(() => t.remove(), 820); }
    // a square goes dark: one more turn lies behind you, so every deck behind the lamps moves one place back (all alike, they show nothing about where it was)
    function nbStep() { if (FX.ok()) $$(".nbback", stage).forEach(b => b.offsetWidth && FX.solo(b, [{ translate: "0 var(--stp)", scale: "1.05 1" }, { translate: "0 0", scale: "1 1" }], { duration: 280, easing: "cubic-bezier(.3,.7,.3,1)" })); }
    nm.onclick = respond;
    ctx.key(e => { if (e.code === "Space" || e.key === "f" || e.key === "F") { e.preventDefault(); respond(); } });
    function score() {
      missedLast = false;
      if (i >= N) { const tgt = seq[i] === seq[i - N]; if (tgt && resp) hits++; else if (tgt) { miss++; missedLast = true; } else if (resp) fa++; else cr++; }
    }
    // accuracy = matches caught out of matches plus false alarms (pressing nothing scores 0%, not 70%)
    function trial() {
      score(); i++;
      if (i >= T) { const acc = Math.round(hits / Math.max(1, hits + miss + fa) * 100); const err = miss + fa, nx = err < 3 ? Math.min(8, N + 1) : err > 5 ? Math.max(1, N - 1) : N; LVL().nback = nx; ctx.done(N + acc / 101, `${hits} of ${hits + miss} matches, ${fa} false alarm${fa === 1 ? "" : "s"}. ` + (nx > N ? `Level up to ${nx}-back` : nx < N ? `Next round eases to ${nx}-back` : `Next round stays at ${nx}-back`)); return; }
      resp = false; nm.classList.remove("ok", "no"); nm.disabled = i < N; // nothing to match until there is a square to compare with
      // a miss is only shown once its turn is over: the whole 3 seconds count, as in the research version (v178)
      if (missedLast) { const me = i; words("Missed a match", "bad"); SFX.p("nback.no"); ctx.t(() => { if (i === me && !resp) ask(); }, 1100); } else ask();
      stage.style.setProperty("--nbp", (i + 1) / T); $("#ne", stage).innerHTML = `<b>${i + 1} of ${T}</b> squares`;
      cells.forEach((c, k) => c.classList.toggle("lit", k === seq[i])); FX.ring(cells[seq[i]], "var(--red)", 1.45, 760); SFX.p("nback.ping");
      ctx.t(() => { cells.forEach(c => c.classList.remove("lit")); if (!$(".nbback.fits", stage)) nbStep(); }, 500);
      ctx.t(trial, 3000);
    }
    // the app went to the background: squares went by unseen, so this round starts over
    ctx.away(() => {}, () => { App.clean(); App.start(App.current); });
    window.IQ_test = { seq, N, get i() { return i; } };
    ctx.t(trial, 1200);
  }
});

