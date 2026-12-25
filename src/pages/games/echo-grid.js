/* ABOUT THIS FILE
   Echo Grid: the Corsi block-tapping memory test.
*/
/* ---------- Echo Grid (Corsi block span) ---------- */
// Follows the Corsi block-tapping task as run on a tablet in eCorsi (Brunetti et al. 2014): 9 squares,
// a new pattern every try with no square used twice, 500 ms flashes one per second, start at 2,
// two tries per length (either one right moves you up), stop after both tries at a length are missed.
G({
  id: "sequence", name: "Echo Grid", cat: "memory", dir: "hi",
  blurb: "Watch the squares flash, then tap them in the same order. A new pattern each time, one square longer after every success.",
  how: "Works like the Corsi block test. Starts at 2 squares, one flash a second. Each length gives you two tries with new patterns: get either one right to move up, miss both and the game ends. Your score is the longest pattern you repeated.",
  fmt: s => s + " squares", statLabel: "Longest",
  mount(stage, ctx) {
    // .egbed and .egfloor: the bed the squares lie in and the floor under the machine (themes/lab/screens/echo-case.css)
    let seq = [], len = 2, tries = 0, best = 0, pos = 0, input = false, run = 0, playing = false, unseen = false;
    stage.innerHTML = `<div class="status" id="qs">Watch closely</div><div class="pgrid" id="qg" style="grid-template-columns:repeat(3,1fr)">${Array.from({ length: 9 }, (_, k) => `<button data-k="${k}" aria-label="square ${k + 1}"></button>`).join("")}<i class="egbed" aria-hidden="true"></i><i class="egfloor" aria-hidden="true"></i></div>`;
    const qg = $("#qg", stage), qs = $("#qs", stage), cue = makeCue(qs), cells = $$("button", qg);
    // the stage, with nine places for panes (the longest pattern) and one numbered pane in use for each step of this one: on = how many have shown or been tapped. It never says which squares.
    // The small line explains the game in the first round; after that the big word and the panes are enough
    const say = (small, big, on, cls = "") => { cue(!best && !tries ? small : "", big, cls); cue.foot("lamps", 9, j => j >= seq.length ? "off" : cls === "bad" && j === on ? "miss" : [j < on ? "on" : "", String(j + 1)]); };
    // the replay after a miss: in white light, not the accent color, which here would look like the mistake. The words turn to "Watch again", the panes light one by one with the squares, and each square keeps its number (echo-again.css)
    const replay = n => say("This was the order", "Watch again", n, "egshow again");
    // on your turn the squares rise and turn into keys
    const turn = on => { input = on; qg.classList.toggle("yours", on); };
    function round() {
      const me = ++run, at = (f, ms) => ctx.t(() => { if (me === run) f(); }, ms); unseen = document.hidden; // a restarted try drops the old timers
      cells.forEach(c => { c.classList.remove("lit", "bad", "won", "wastap"); const t = c.querySelector(".eno"); if (t) c.removeChild(t); });
      seq = shuffle([...Array(9).keys()]).slice(0, len); pos = 0; turn(false);
      qs.innerHTML = tries ? `<b>${len} squares</b> · second try` : `<b>${len} squares</b><span class="cq"> · watch</span>`; say("Remember the order", "Watch", 0, "egshow"); qs.className = "status";
      const w = 600, on = 500, ioi = 1000; playing = true;
      seq.forEach((k, j) => { at(() => { say("Remember the order", "Watch", j + 1, "egshow"); cells[k].classList.add("lit"); SFX.p("sequence.note", k); }, w + j * ioi); at(() => cells[k].classList.remove("lit"), w + j * ioi + on); });
      at(() => { turn(true); playing = false; qs.innerHTML = `<b>${len} squares</b><span class="cq"> · your turn</span>`; say("Same order", "Your turn", 0); }, w + (len - 1) * ioi + on);
    }
    // the app went to the background while the squares were flashing: show a new pattern for the same try
    ctx.away(() => { if (playing) unseen = true; }, () => { if (unseen) round(); });
    qg.onclick = e => {
      const b = e.target.closest("[data-k]"); if (!b || !input) return; const k = +b.dataset.k;
      if (pos && k === seq[pos - 1]) return; // the second half of a double tap (no square is used twice)
      b.classList.add("lit"); if (k === seq[pos]) SFX.p("sequence.note", k); FX.pop(b, 0.9, 170); ctx.t(() => { b.classList.remove("lit"); if (input) { b.classList.add("ember"); ctx.t(() => b.classList.remove("ember"), 300); } }, 180);
      if (k !== seq[pos]) { turn(false); tries++; SFX.p("sequence.no"); FX.shake(qg); b.classList.add("bad");
        const last = tries >= 2; qs.innerHTML = `<b>${len} squares</b><span class="rdk"> · ${last ? "Missed twice. The pattern:" : "Wrong. Here's the pattern"}</span>`; qs.className = "status"; say("Here is the pattern", "Not quite", pos, "bad");
        const bad = b, gap = FX.ok() ? 420 : 0; ctx.t(() => { bad.classList.replace("bad", "wastap"); cells.forEach(c => c.classList.remove("lit")); }, 700); // "Not quite" and the red square stand for 0.7 s, then the cross stays, fainter, during the replay: where you tapped beside where it was
        seq.forEach((kk, j) => ctx.t(() => { const c = cells[kk]; replay(j + 1); c.classList.add("lit");
          let t = c.querySelector(".eno"); if (!t) { t = document.createElement("span"); t.className = "eno"; c.appendChild(t); }
          const i = document.createElement("i"); i.textContent = j + 1; t.appendChild(i); t.dataset.n = t.children.length;
          SFX.p("sequence.note", kk); FX.pop(c, 1.06, 220); ctx.t(() => c.classList.remove("lit"), Math.max(200, gap - 120)); }, 700 + j * gap));
        const after = 700 + seq.length * gap + 1500;
        if (last) ctx.t(() => ctx.done(best, `Missed both tries at ${len} squares`), after);
        else ctx.t(round, after);
        return; }
      pos++; say("Same order", "Your turn", pos); if (pos === seq.length) { input = false; best = len; tries = 0; qs.innerHTML = `<b>${len} squares</b><span class="rdk"> · Correct</span>`; qs.className = "status good"; say(len < 9 ? `Next: ${len + 1} squares` : "The longest there is", "Correct", len, "good"); cells.forEach(c => c.classList.remove("lit", "ember")); seq.forEach(k => cells[k].classList.add("won")); // the whole pattern stands in green
        ctx.t(() => SFX.p("sequence.ok"), 160); FX.wave(cells, b, 40, FX.tint(FX.GOOD, 0.45));
        if (len >= 9) { ctx.t(() => ctx.done(9, "All 9 squares: the longest possible span"), 900); return; }
        len++; ctx.t(round, 700); }
    };
    window.IQ_test = { get seq() { return seq; } };
    round();
  }
});

