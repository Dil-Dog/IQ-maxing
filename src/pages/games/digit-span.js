/* ABOUT THIS FILE
   Digit Span: remember the digits.
*/
/* ---------- Digit Span ---------- */
G({
  id: "span", name: "Digit Span", cat: "memory", dir: "hi",
  blurb: "Digits appear one at a time. Type them back. Backward mode makes you reverse them.",
  how: "Each correct answer adds a digit. You get two tries at each length: miss both and the game ends, as in the standard test. Every game starts at 3 digits.",
  modes: [{ k: "fwd", label: "Forward" }, { k: "back", label: "Backward" }],
  fmt: s => s + " digits", statLabel: "Longest span",
  mount(stage, ctx) {
    const back = ctx.mode === "back"; let len = 3, lives = 2, best = 0, cur = "", run = 0, playing = false, unseen = false;
    stage.innerHTML = `<div class="status" id="ds"></div><div class="digit plate" id="dd"></div><form id="df" class="kform" autocomplete="off" hidden><input class="ans" id="da" inputmode="numeric" aria-label="Digits"><div class="kpad" id="dkp"></div><button class="btn pri">Check</button></form><div class="explain" id="de"></div>`;
    const dd = $("#dd", stage), df = $("#df", stage), da = $("#da", stage), ds = $("#ds", stage), de = $("#de", stage); keypad(da, $("#dkp", stage), { max: 24 });
    function round() {
      const me = ++run, at = (f, ms) => ctx.t(() => { if (me === run) f(); }, ms); playing = true; unseen = document.hidden; dd.textContent = ""; // a restarted try drops the old timers
      cur = ""; for (let k = 0; k < len; k++) { let d; do d = rnd(0, 9); while (cur && +cur[cur.length - 1] === d); cur += d; }
      df.hidden = true; ds.innerHTML = `<b>${len} digits</b> · ${lives === 2 ? "first try" : "second try"}`; ds.className = "status";
      [...cur].forEach((d, k) => { at(() => { dd.textContent = d; SFX.p("span.flap"); FX.a(dd, [{ transform: "perspective(400px) rotateX(-90deg)", opacity: 0.2 }, { transform: "perspective(400px) rotateX(12deg)", offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 280 }); }, 600 + k * 1000); at(() => dd.textContent = "", 600 + k * 1000 + 750); });
      at(() => { playing = false; df.hidden = false; da.value = ""; da.focus(); dd.textContent = "?"; de.textContent = back ? "Type them in reverse order" : "Type them in order"; }, 600 + len * 1000);
    }
    // the app went to the background while digits were showing: new digits for the same try
    ctx.away(() => { if (playing) unseen = true; }, () => { if (unseen) round(); });
    df.onsubmit = e => {
      e.preventDefault(); if (!da.value.replace(/\D/g, "")) { da.focus(); return; } const want = back ? [...cur].reverse().join("") : cur;
      const ok = da.value.replace(/\D/g, "") === want; df.hidden = true; dd.textContent = "";
      SFX.p(ok ? "span.ok" : "span.no"); if (ok) FX.pop(ds, 1.12); else FX.shake(ds);
      if (ok) { best = len; len++; lives = 2; ds.textContent = "Correct"; ds.className = "status good"; de.textContent = ""; }
      else { lives--; ds.textContent = `It was ${want}`; ds.className = "status bad"; }
      let extra = 0;
      if (!ok) { const you = da.value.replace(/\D/g, ""), n = Math.max(want.length, you.length), st = FX.ok() ? 110 : 0;
        de.innerHTML = `<div class="dcmp"><span class="dl">Answer</span><div>${[...want].map(d => `<i>${d}</i>`).join("")}</div><span class="dl">You</span><div>${Array.from({ length: n }, (_, k) => `<i class="${you[k] === want[k] ? "y" : "n"}">${you[k] || "·"}</i>`).join("")}</div></div>`;
        const rows = $$(".dcmp div", de); rows.forEach((row, ri) => $$("i", row).forEach((el, k) => FX.a(el, [{ transform: "perspective(300px) rotateX(-90deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: ri * 120 + k * st, fill: "backwards" })));
        extra = n * st + 1500; }
      if (lives <= 0) { ctx.t(() => ctx.done(best, `Missed both tries at ${len} digits`), 1200 + extra); return; }
      ctx.t(() => { de.textContent = ""; round(); }, 1300 + extra);
    };
    window.IQ_test = { get cur() { return cur; } };
    round();
  }
});

