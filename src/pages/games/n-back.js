/* ABOUT THIS FILE
   N-Back (Jaeggi 2008 timing).
*/
/* ---------- N-Back ---------- */
// how long a match can be called, in ms from when its square lit: the whole turn, as in the research version. Less than 3000 leaves room to show a missed match (obj.miss) before the next square lights
const NB_ASK = 3000, NB_TELL = 900; // NB_TELL: how long a missed match is told, in the dark after the next square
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
    let i = -1, resp = false, hits = 0, miss = 0, fa = 0, cr = 0, missedLast = false, shut = false, t0 = 0; const tale = [], slips = []; // tale: the matches of the round, in order: their turn and square, and if they were caught; slips: every Match that was none (its square, and the square of then). For the end alone, not saved
    // t0: when this turn began
    stage.innerHTML = `<div class="status" id="ne"><b>0 of ${T}</b> squares</div><div class="nbar"><i></i></div><div class="nbx"><i id="nc" hidden></i><div class="nbs" id="ng" data-n="${N}" aria-hidden="true">${NbObj.html(N)}</div><div class="gsay" id="ns"></div></div><div class="row"><button class="btn pri" id="nm" disabled>Match</button></div>`;
    const ng = $("#ng", stage), nm = $("#nm", stage), ns = $("#ns", stage), cue = makeCue($("#nc", stage)); const ago = `${N} step${N > 1 ? "s" : ""} ago`, obj = NbObj.make(ng, N, ctx);
    // .nbx (themes/lab/screens/nback.css): "1-BACK" and the line of words, under them the object (.nbs, nback-block.js): it shows the square, keeps the last N turns, always blank, and acts out the answer.
    // Under the name a row of small lamps (roundLamps), one for each square: a match you caught turns green, a match missed is an empty red frame, a Match that was none is full red. At its end your best level. Below, the Match key
    const lamps = roundLamps(stage, T);
    const showBest = () => { const had = S().stats[statKey("nback", ctx.mode)]; if (had && had.best != null) ctx.meta(`<span class="chip">Best <b>${Math.floor(had.best)}-back</b></span>`); };
    showBest();
    const words = (t, cls = "") => { ns.innerHTML = t; ns.className = "gsay " + cls; };
    const ask = () => i < 0 ? words(`<span>Same square as <b>${ago}</b>? Tap Match</span>`) : words(i < N ? "Remember this square" : `Same square as ${ago}?`);
    cue("", `${N}-BACK`); ask();
    // the answer goes all at once, right or wrong, with the plate: the words, the color of the key; until the next square there is nothing to press
    const told = () => { nm.classList.remove("ok", "no"); nm.disabled = true; words(i < T - 1 ? "Next square coming" : "That was the last square"); };
    function respond() {
      if (i < N || resp || shut || i >= T) return; resp = true;
      const tgt = seq[i] === seq[i - N];
      lamps.set(i, tgt); SFX.p(tgt ? "nback.ok" : "nback.no"); if (!tgt) FX.shake(nm); obj.answer(seq[i], seq[i - N], 3000 - (performance.now() - t0), told); tgt ? words("Correct", "good") : words("No match there", "bad"); nm.classList.add(tgt ? "ok" : "no");
    }
    nm.onclick = respond;
    ctx.key(e => { if (e.code === "Space" || e.key === "f" || e.key === "F") { e.preventDefault(); respond(); } });
    function score() {
      missedLast = false;
      if (i >= N) { const tgt = seq[i] === seq[i - N]; if (tgt) tale.push({ i, sq: seq[i], got: resp }); if (tgt && resp) hits++; else if (tgt) { miss++; missedLast = true; } else if (resp) { fa++; slips.push({ i, sq: seq[i], was: seq[i - N] }); } else cr++; }
    }
    // in the dark, where the eye is free: the lowest plate of the stack turns over and says it. Match, pressed meanwhile, goes first: the plate is back at once (obj.answer)
    function tellMiss() { SFX.p("nback.no"); obj.missed(NB_TELL); }
    // only with a shorter NB_ASK: the match was not called in time, and the object shows it until just before the next square
    function late() {
      if (resp || shut || i < N || seq[i] !== seq[i - N]) return;
      shut = true; lamps.set(i, false); SFX.p("nback.no"); nm.disabled = true; words("Missed a match", "bad"); obj.miss(seq[i], 3000 - (performance.now() - t0), told);
    }
    // the results are drawn over the finished round (results-handover.js): first the object shows the round once more; it says how long that takes
    ng.lookBack = () => { nm.parentNode.classList.add("nbgone"); nm.classList.remove("ok", "no"); nm.disabled = true; words(`${hits} of ${hits + miss} caught`, miss + fa ? "" : "good"); return obj.end(tale, slips); };
    ng.tapOn = 350; // a tap goes on to the result at once
    ng.land = obj.land; ng.dusk = obj.dusk; // and when it has landed in the dial; just before the page changes
    // accuracy = matches caught out of matches plus false alarms (pressing nothing scores 0%, not 70%)
    function trial() {
      score(); const waited = i >= N && !resp && !missedLast; if (missedLast) lamps.gap(i); else if (waited) lamps.wait(i); else if (!resp) lamps.past(i); i++;
      if (i >= T) { const acc = Math.round(hits / Math.max(1, hits + miss + fa) * 100); const err = miss + fa, nx = err < 3 ? Math.min(8, N + 1) : err > 5 ? Math.max(1, N - 1) : N; LVL().nback = nx;
        // the note: large the matches caught, under it each mistake with its mark (.nbkey: the key to the dial's ring); the score in % stands in the dial. After a poor round the finished board has said how many were caught, so what comes next is large instead
        const key = (c, n, t, on) => `<i class="nbkey ${n ? c : ""}"></i>${n || (on ? "no" : "No")}\u00a0${t}`, marks = (miss ? key("gap", miss, "missed") + ", " : "") + key("no", fa, `false\u00a0alarm${fa === 1 ? "" : "s"}`, miss), poor = nx < N || hits * 2 < hits + miss, big = t => `<b class="nbsum">${t}</b>`,
          next = nx > N ? "" /* the headline says it: results-page.js */ : nx < N ? `Next round eases to\u00a0${nx}-back` : `Next round stays at\u00a0${nx}-back`, how = poor ? big(next) + marks : big(`${hits}\u00a0of\u00a0${hits + miss}\u00a0caught`) + marks + (next && "<br>" + next), parts = [...Array(hits).fill("ok"), ...Array(miss).fill("gap"), ...Array(fa).fill("no")];
        ctx.done(N + acc / 101, how, { up: nx > N && nx, parts }); showBest(); return; }
      obj.clear(); t0 = performance.now(); resp = shut = false; nm.classList.remove("ok", "no"); nm.disabled = i < N; // nothing to match until there is a square to compare with
      // a miss is certain only once its turn is over: the whole 3 seconds count, as in the research version (v178). By then the next square is lit and must be remembered, so nothing speaks but its small lamp in the row.
      // It is told when that light has gone out (tellMiss)
      ask();
      stage.style.setProperty("--nbp", (i + 1) / T); $("#ne", stage).innerHTML = `<b>${i + 1} of ${T}</b> squares${miss ? ` · ${miss} missed` : ""}`; /* a wide window has no row of lamps: the count says it */ lamps.at(i);
      // the new square stands at once and whole; everything that is older moves one place back, the same way every turn
      obj.turn(i, seq[i]); if (waited) obj.waited(i - 1); /* after turn(), which sets all lamps to rest */ SFX.p("nback.ping");
      ctx.t(() => { obj.dark(); ns.classList.add("nbhush"); if (missedLast && !resp) tellMiss(); }, 500); // the question steps back with the light
      if (NB_ASK < 3000) ctx.t(late, NB_ASK);
      ctx.t(trial, 3000);
    }
    // the app went to the background: squares went by unseen, so this round starts over
    ctx.away(() => {}, () => { App.clean(); App.start(App.current); });
    window.IQ_test = { seq, N, get i() { return i; } };
    ctx.t(trial, 1200);
  }
});

