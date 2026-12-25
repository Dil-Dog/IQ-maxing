/* ABOUT THIS FILE
   Symbol Code (the SDMT, 90 seconds). The next symbol moves under the lens the moment you answer. The one you answered is a card on the left, and a press
   from under the belt sets a plate with its digit on the card's foot: green when you were right; after a miss your digit is on it first, struck through in red, then the right one in the green outline of a shown answer, and the symbol's own
   column in the key lights up for a moment. At 0:00 the lens says Time. The plate rides on top of the press, so neither symbol nor digit is ever covered.
*/
@include pages/games/symbol-code-wheel.js
@include pages/games/symbol-code-dial.js
@include pages/games/symbol-code-end.js
/* ---------- Symbol Code (coding) ---------- */
const CODE_GL = [
  `<circle cx="20" cy="20" r="12"/><circle cx="20" cy="20" r="2.6" class="f"/>`, `<path d="M20 7L33 31H7z"/>`, `<path d="M20 7v26M7 20h26"/>`,
  `<path d="M7 24c4.600-10 8.400-10 13 0s8.400 10 13 0"/>`, `<path d="M8 28L20 12l12 16"/>`, `<rect x="8" y="8" width="24" height="24"/><path d="M8 32L32 8"/>`,
  `<path d="M9 8h22L9 32h22z"/>`, `<path d="M9 9v10a11 11 0 0 0 22 0V9"/>`, `<path d="M20 8v24M10 32h20M12 16h16"/>`,
];
const codeSVG = (k, box = "4 4 32 32") => `<svg viewBox="${box}" aria-hidden="true">${CODE_GL[k]}</svg>`;
G({
  id: "coding", name: "Symbol Code", cat: "speed", dir: "hi",
  blurb: "Translate symbols into digits with the key as fast as you can. Works like the Symbol Digit Modalities Test: 9 symbols, 90 seconds.",
  how: "Each symbol in the key has a digit. Tap or type the digit for the symbol under the lens. A wrong answer moves on to the next symbol, as on the paper test. 90 seconds; your score is how many you get right. (Before version 133 a wrong answer let you try again, so older bests can be a few points higher.)",
  fmt: s => s + " correct", statLabel: "Most correct",
  mount(stage, ctx) {
    const lvl = 1, N = 9;
    let map = shuffle([...Array(N).keys()]), queue = [], ok = 0, bad = 0, got = 0, left = 90, hidden = false, last = -1, shownAt = 0, rts = [], lastD = 0, lastAt = 0, gone = [], tale = []; // tale: every answer of the round in order: [drawing, the digit you gave, right?]
    const glyphs = shuffle([...Array(9).keys()]).slice(0, N); // which drawings this game uses
    stage.innerHTML = `<div class="timerbar"><i id="ct" style="width:100%"></i></div><div class="status" id="cs2"></div><div class="plate qbox cboard ontray"><div class="ckey" id="ck" style="grid-template-columns:repeat(${N},minmax(0,1fr))"></div><div class="cstrip" id="cq"></div></div><div class="pad cpad keytray" id="cp"></div><div class="explain" id="ce"></div>`;
    const ck = $("#ck", stage), cq = $("#cq", stage), cp = $("#cp", stage), cs2 = $("#cs2", stage), ce = $("#ce", stage), combo = { hit: () => 1, miss() {}, n: 0, best: 0 };
    cp.innerHTML = [...Array(N).keys()].map(d => `<button data-d="${d + 1}">${d + 1}</button>`).join("");
    // map[digit-1] = glyph slot shown above that digit
    const drawKey = () => { ck.innerHTML = map.map((g, d) => `<div class="kc" data-d="${d + 1}">${codeSVG(glyphs[g], "5.5 5.5 29 29")}<b>${d + 1}</b></div>`).join(""); ck.classList.toggle("hid", hidden); };
    const newSym = () => { let g; do g = rnd(0, N - 1); while (g === last); last = g; return g; };
    const drawQ = slide => {
      cq.innerHTML = `<i class="cram"></i><div class="ctrail">${gone.join("")}</div>` + queue.map((g, i) => `<div class="cs${i ? " nx" : ""}">${codeSVG(glyphs[g])}</div>`).join("");
      if (slide) stamp();
      shownAt = performance.now();
    };
    // the card you answered is in its place, clear of the lens, within 55 ms (the one before it is gone at once, so two never overlap however fast you are), the plate is on it after 120, and the press goes down again. The belt has moved on at once: you can answer
    // the next symbol before any of this is over
    const stamp = () => {
      const card = $(".cpv", cq), ram = $(".cram", cq), rest = getComputedStyle(ram).transform, c = card.getBoundingClientRect(), up = c.bottom - cq.getBoundingClientRect().top - ram.offsetTop, from = ram.offsetHeight - 11 - up, opt = (duration, more) => ({ duration, easing: "linear", fill: "backwards", ...more });
      FX.a(card, [{ transform: "scale(.9)", opacity: .2, easing: "ease-out" }, { transform: "none", opacity: 1, offset: .3 }, { transform: "none", offset: .66 }, { transform: "translateY(-4px)", offset: .74, easing: "ease-out" }, { transform: "none" }], opt(180));
      FX.a($("b", card), [{ transform: `translateY(${from}px)` }, { transform: `translateY(${from}px)`, offset: .3, easing: "ease-in" }, { transform: "none" }], opt(120));
      FX.a(ram, [{ transform: rest }, { transform: rest, offset: .17, easing: "ease-in" }, { transform: `translateY(${up}px)`, offset: .57 }, { transform: `translateY(${up}px)`, opacity: 1, offset: .66, easing: "ease-in" }, { transform: rest, opacity: 0 }], opt(210));
      $$(".cs.nx", cq).forEach(q => FX.a(q, [{ transform: `translateX(${q.offsetWidth + 6}px)` }, { transform: "none" }], opt(110, { easing: FX.E })));
      // under the lens: the new symbol comes in from the right with the queue and grows as it passes the rim
      FX.a($(".cs svg", cq), [{ transform: "translateX(58%) scale(.62)" }, { transform: "none" }], opt(100, { easing: FX.E }));
    };
    // the symbol you just answered stands on the left with its digit
    // a miss: the column with the right digit is marked in the key, only while the missed card is on its way (the next symbol is never the same one, so it tells nothing about it)
    const told = want => { const kc = ck.children[want - 1]; kc.classList.add("told"); clearTimeout(ck.off); ck.off = setTimeout(() => kc.classList.remove("told"), 300); };
    const done = (ok, d, yours) => { tale.push([glyphs[queue[0]], yours || d, ok]); gone = [`<div class="cpv ${ok ? "y" : "n"}">${codeSVG(glyphs[queue[0]])}<b>${ok ? d : `<s>${yours}</s><u>${d}</u>`}</b></div>`]; };
    const stat = () => cs2.innerHTML = `<b>${ok} correct</b>`;
    const reveal = ms => { if (!hidden) return; ck.classList.remove("hid"); ctx.t(() => { if (hidden) ck.classList.add("hid"); }, ms); };
    function input(d) {
      if (left <= 0 || d < 1 || d > N) return;
      // the next symbol is never the same one, so the same digit again within 150 ms is a double tap
      const now = performance.now(); if (d === lastD && now - lastAt < 150) return; lastD = d; lastAt = now;
      $$(".flash-bad,.gotit", cp).forEach(b => b.classList.remove("flash-bad", "gotit")); $$(".told", ck).forEach(k => k.classList.remove("told")); // what the last answer left goes with this tap
      const want = map.indexOf(queue[0]) + 1, btn = cp.children[d - 1];
      if (d === want) {
        ok++; rts.push(performance.now() - shownAt); got += combo.hit(cq, lvl); SFX.p("coding.ok", { d, n: combo.n });
        const kc = ck.children[d - 1]; kc.classList.remove("flash"); void kc.offsetWidth; kc.classList.add("flash"); FX.yes(btn, 260);
        done(true, d); queue.shift(); queue.push(newSym()); drawQ(true); floatPts(cq, "+1", 300);
      } else {
        bad++; combo.miss(); SFX.p("coding.no"); void btn.offsetWidth; btn.classList.add("flash-bad"); clearTimeout(btn.off); btn.off = setTimeout(() => btn.classList.remove("flash-bad"), 260); reveal(1800);
        // like the paper SDMT, a wrong answer uses up that symbol and the next one comes up
        told(want); done(false, want, d); queue.shift(); queue.push(newSym()); drawQ(true);
      }
      stat();
    }
    function reshuffle() {
      const cur = map.slice(); do map = shuffle(map.slice()); while (map.every((g, i) => g === cur[i]));
      SFX.p("coding.shuffle"); drawKey(); if (hidden) reveal(4000);
      $$(".kc", ck).forEach((el, i) => FX.a(el, [{ transform: "perspective(300px) rotateY(90deg)" }, { transform: "none" }], { duration: 320, delay: i * 30, fill: "backwards" }));
      ce.textContent = "The key changed."; ctx.t(() => ce.textContent = "", 2200);
    }
    cp.onclick = e => { const b = e.target.closest("[data-d]"); if (b) input(+b.dataset.d); };
    ctx.key(e => { if (/^[1-9]$/.test(e.key)) input(+e.key); });
    let t = 0;
    // the end of a round without an answer (results-handover.js asks once it is saved): a short beat under the lens, then the machine is gone before the dial comes
    const box = $(".cboard", stage); box.lookBack = () => { const c = getComputedStyle(box); ["--lz", "--cvh", "--cvf", "--gp"].forEach(v => box.style.setProperty(v, c.getPropertyValue(v))); /* a low phone has its own sizes while playing: the machine keeps them on its way out */ $(".cs", cq).innerHTML = `<b class="tup">Time</b>`; box.classList.add("timeup"); return 560; };
    box.ownWay = old => { const h = $(".gbar h2"); setTimeout(() => { old.remove(); if (h) h.style.opacity = ""; }, 190); }; // it stands until the dial comes, then it is gone at once
    ctx.iv(() => {
      left--; t++; roundClock(stage, left, 90);
      if (lvl >= 3 && t % 30 === 0 && left > 0) reshuffle();
      if (lvl >= 4 && t === 15) { hidden = true; ck.classList.add("hid"); SFX.p("coding.hide"); ce.textContent = "The key is hidden now. A mistake shows it briefly."; ctx.t(() => ce.textContent = "", 2600); }
      if (left <= 0) {
        const mid = rts.sort((a, b) => a - b)[rts.length >> 1]; // the middle one of the times to a right answer: one long pause does not change it
        const still = !FX.ok() && tale.length && codeWheel(tale, map.map(g => glyphs[g])); codeEnd(stage, tale, map.map(g => glyphs[g])); // the end, made of these answers (symbol-code-end.js)
        ctx.done(ok, `${ok} right, ${bad} wrong${rts.length > 4 ? ` · typical answer ${(mid / 1000).toFixed(1)} s` : ""}`, { raw: ok }); if (still) codeStill(stage, still);
      }
    }, 1000);
    queue = [newSym(), newSym(), newSym(), newSym()]; drawKey(); drawQ(false); stat(); roundClock(stage, left, 90);
    $$(".kc", ck).forEach((el, i) => FX.a(el, [{ transform: "translateY(-10px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: i * 40, fill: "backwards" }));
    window.IQ_test = { get want() { return map.indexOf(queue[0]) + 1; }, input, lvl };
  }
});

