/* ABOUT THIS FILE
   Digit Span: remember the digits. While they show the keys are away (.spdeal) and the digit has the whole room; on your turn the keys come up.
   After a right answer the row grows into the room the keys leave, and on a low flight of stairs at its foot, one step for each length, the white tread hops one step up (.dsup, themes/lab/screens/digit-stairs.css).
   After a wrong one the wrong flaps turn to the right digit, and what you typed drops into a second row under them (.dstold, themes/lab/screens/digit-told.css).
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
    stage.innerHTML = `<div class="status" id="ds"></div><div class="plate qbox"><div class="say" id="de"></div><div class="dig" id="dd"></div><div class="sppips" id="dn" aria-hidden="true"></div><div class="dsladder" id="dl" aria-hidden="true"></div></div><form id="df" class="kform" autocomplete="off" hidden><input class="ans" id="da" inputmode="numeric" aria-label="Digits"><div class="kpad" id="dkp"></div><button class="btn pri">Check</button></form>`;
    const dd = $("#dd", stage), df = $("#df", stage), da = $("#da", stage), ds = $("#ds", stage), de = $("#de", stage), dn = $("#dn", stage), dl = $("#dl", stage); keypad(da, $("#dkp", stage), { max: 24 });
    // a cell for each digit asked for; what you type fills them
    const cells = (s, cls = () => "", tag = () => "") => `<div class="dcells" style="--n:${Math.max(len, s.length)}">${Array.from({ length: Math.max(len, s.length) }, (_, k) => `<i class="${(s[k] || " ") !== " " ? cls(k) || "f" : k === s.length ? "cur" : ""}">${s[k] || ""}${k === s.length ? '<b class="spcar"></b>' : ""}${tag(k)}</i>`).join("")}</div>`;
    // the digit stands on a counter's flap: the top half of the plate falls and shows the new one. "" = a blank plate
    const flap = d => {
      const half = (c, x) => `<span class="${c}"><b>${x}</b></span>`; dd.innerHTML = `<div class="flap">${half("t", d)}${half("u", d)}${d && FX.ok() ? half("t leaf", "") + half("u leaf", "") : ""}<i class="spfloor"></i></div>`;
      const [top, low] = $$(".leaf", dd); if (!top) return;
      const o = { duration: 200, easing: "ease-in", fill: "forwards" };
      FX.a(top, [{ transform: "rotateX(0)" }, { transform: "rotateX(-90deg)", offset: 0.5 }, { transform: "rotateX(-90deg)" }], o); FX.a(low, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.51 }, { opacity: 0 }], o);
      FX.a($("span.u", dd), [{ transform: "rotateX(90deg)" }, { transform: "rotateX(90deg)", offset: 0.5 }, { transform: "none" }], o);
    };
    // how many digits have shown, a lamp for each: the same row as Echo Grid's
    const pips = on => { dn.innerHTML = Array.from({ length: len }, (_, k) => `<i${k < on ? ' class="on"' : ""}></i>`).join(""); };
    // a flap turns like the big one: the old half above falls out of the way, then the new one lies down over the old half below. cls: what it was (w: white, else dark)
    const turn = (el, cls = "", wait = 0) => { if (!el || !FX.ok()) return; [0, 1].forEach(k => { const u = document.createElement("u"); u.className = cls; el.appendChild(u); FX.a(u, [{ transform: "none" }, { transform: "scaleY(0)" }], { duration: 80, delay: wait + k * 80, easing: k ? "ease-out" : "ease-in", fill: "both" }); }); ctx.t(() => $$("u", el).forEach(u => u.remove()), wait + 175); };
    // the stairs of lengths: the ones you have, the white tread (<u>) on the one you are at, and "Best" on your longest so far (it goes up with you). won: the step just earned
    const had = (S().stats[statKey("span", ctx.mode)] || {}).best || 0;
    const ladder = (words = "Length", won = 0) => { const from = Math.max(3, len - 5), top = had && Math.max(had, best); dl.innerHTML = `<small>${words}</small>${Array.from({ length: 7 }, (_, k) => { const n = from + k; return `<i class="${n === won ? "won" : n <= best ? "got" : n === len ? "now" : ""}" style="--k:${k}">${n === top ? "<em>Best</em>" : ""}${n === len ? `<u>${won ? `<b>${won}</b>` : ""}</u>` : ""}<b>${n}</b></i>`; }).join("")}`; };
    // the tread hops from the step just earned onto the next length: a short crouch, an arc over the edge, one small bounce; the old number fades as it leaves, the new one shows when it lands
    const climb = () => { const u = $("u", dl), was = $(".won", dl); if (!u || !was || !was.offsetHeight) return; const x = was.offsetLeft - u.parentNode.offsetLeft, y = was.offsetTop - u.parentNode.offsetTop, o = { duration: 460, delay: 240, easing: "linear", fill: "backwards" }, at = (tx, ty, sy, offset, easing) => ({ transform: `translate(${tx}px,${ty}px) scaleY(${sy})`, offset, easing });
      FX.a(u, [at(x, y, 1, 0, "ease-out"), at(x, y + 4, 0.8, 0.14, "cubic-bezier(.2,.7,.5,1)"), at(x * 0.45, -26, 1.06, 0.42, "cubic-bezier(.5,0,.8,.4)"), at(0, 3, 0.82, 0.66, "ease-out"), at(0, -7, 1, 0.82, "ease-in"), at(0, 0, 1, 1)], o); FX.a($("b", u), [{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], o); FX.a($(".now>b", dl), [{ opacity: 0 }, { opacity: 0, offset: 0.62 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }], o); };
    let typed = 0; const show = typedInto(da, v => { if (playing || df.hidden) return; const t = v.replace(/\D/g, ""), more = t.length > typed; typed = t.length; dd.innerHTML = cells(t); if (more) { const f = $$(".dcells i", dd); turn(f[t.length - 1], "w"); turn(f[t.length]); } });
    function round() {
      const me = ++run, at = (f, ms) => ctx.t(() => { if (me === run) f(); }, ms); playing = true; unseen = document.hidden; flap(""); sayAsk(de, "Remember the digits"); pips(0); ladder(); // a restarted try drops the old timers
      cur = ""; for (let k = 0; k < len; k++) { let d; do d = rnd(0, 9); while (cur && +cur[cur.length - 1] === d); cur += d; }
      df.hidden = true; stage.classList.remove("dstold", "dsup"); stage.classList.add("spdeal"); ds.innerHTML = `<b>${len} digits</b>${lives === 2 ? "" : " · second try"}`; ds.className = "status";
      [...cur].forEach((d, k) => { at(() => { flap(d); pips(k + 1); SFX.p("span.flap"); }, 600 + k * 1000); at(() => flap(""), 600 + k * 1000 + 750); });
      at(() => { playing = false; stage.classList.remove("spdeal"); df.hidden = false; FX.a(df, [{ transform: "translateY(72px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)" }); da.value = ""; typed = 0; show(); da.focus(); sayAsk(de, back ? "Type them in reverse order" : "Type them in order"); }, 600 + len * 1000);
    }
    // the app went to the background while digits were showing: new digits for the same try
    ctx.away(() => { if (playing) unseen = true; }, () => { if (unseen) round(); });
    df.onsubmit = e => {
      e.preventDefault(); if (!da.value.replace(/\D/g, "")) { da.focus(); return; } const want = back ? [...cur].reverse().join("") : cur;
      const ok = da.value.replace(/\D/g, "") === want; df.hidden = true;
      const near = [...want].filter((d, k) => d === da.value.replace(/\D/g, "")[k]).length; // how many stand in their place, in the order asked for
      SFX.p(ok ? "span.ok" : "span.no"); sayVerdict(de, ok, ok ? "Correct" : `Not quite: ${near} of ${want.length} in place`, ok ? `Next: ${len + 1} digits` : "");
      if (ok) { dd.innerHTML = cells(want, () => "y"); $$(".dcells i", dd).forEach((el, k) => turn(el, "w", k * 40)); best = len; len++; lives = 2;
        const row = $(".dcells", dd), mid = () => { const r = row.getBoundingClientRect(); return [r.top + r.height / 2, r.height]; }, [y, h] = mid(); stage.classList.add("dsup"); ladder("Length", best); const [y2, h2] = mid();
        // the keys have left: the row grows into their room, from where and how large it was
        if (h2 > h + 4) FX.a(row, [{ transform: `translateY(${y - y2}px) scale(${Math.max(0.6, h / h2)})` }, { transform: "scale(1.03)", offset: 0.7 }, { transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.7,.3,1)" });
        FX.a(dl, [{ transform: "translateY(24px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180, easing: "cubic-bezier(.2,.8,.2,1)" }); climb(); } else lives--;
      let extra = 0;
      if (!ok) { const you = da.value.replace(/\D/g, ""), n = Math.max(want.length, you.length), st = FX.ok() ? 110 : 0;
        const miss = k => you[k] !== want[k];
        const top = () => $(".dcells i", dd).getBoundingClientRect().top, was = top(); stage.classList.add("dstold"); ladder(lives > 0 ? `One more try at ${len}` : best ? `Longest: ${best} digits` : `${len} digits, both tries missed`);
        dd.innerHTML = cells(want.padEnd(n), k => miss(k) ? "y" : "f", k => `<b class="sptag${miss(k) ? " n" : ""}">${you[k] || "–"}</b>`); $(".dcells", dd).classList.add("sptold");
        const f = $$(".dcells i", dd); FX.a($(".dcells", dd), [{ translate: `0 ${was - top()}px` }, { translate: "none" }], { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)" }); // the row glides to the middle of the case, whose lower part the keys have left
        f[0].insertAdjacentHTML("beforeend", "<small>It was</small>"); f[0].insertAdjacentHTML("beforeend", '<small class="u">You typed</small>'); FX.a($("small.u", dd), [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 200, fill: "backwards" });
        // one after the other: the card you typed drops down from behind the flap and, where it was wrong, the flap turns to the right digit
        f.forEach((el, k) => { if (miss(k)) turn(el, "w", k * st); FX.a($(".sptag", el), [{ transform: "translateY(calc(-100% - var(--drop)))" }, { transform: "none" }], { duration: 240, delay: k * st, easing: "cubic-bezier(.3,.7,.3,1)", fill: "backwards" }); });
        extra = n * st + 1500; }
      if (lives <= 0) { ctx.t(() => ctx.done(best, `Missed both tries at ${len} digits`), 1200 + extra); return; }
      ctx.t(round, 1300 + extra);
    };
    window.IQ_test = { get cur() { return cur; } };
    round();
  }
});

