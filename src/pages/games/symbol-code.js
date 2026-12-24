/* ABOUT THIS FILE
   Symbol Code (the SDMT, 90 seconds). Your answer is stamped: a press comes up from under the belt, prints your digit on the card's foot, and the belt
   takes it away. The symbol is never covered. After a miss the symbol's own column in the key lights up for a moment.
*/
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
  how: "Each symbol in the key has a digit. Tap or type the digit for the symbol in the box. A wrong answer moves on to the next symbol, as on the paper test. 90 seconds; your score is how many you get right. (Before version 133 a wrong answer let you try again, so older bests can be a few points higher.)",
  fmt: s => s + " correct", statLabel: "Most correct",
  mount(stage, ctx) {
    const lvl = 1, N = 9;
    let map = shuffle([...Array(N).keys()]), queue = [], ok = 0, bad = 0, got = 0, left = 90, hidden = false, last = -1, shownAt = 0, rts = [], lastD = 0, lastAt = 0, gone = [];
    const glyphs = shuffle([...Array(9).keys()]).slice(0, N); // which drawings this game uses
    stage.innerHTML = `<div class="timerbar"><i id="ct" style="width:100%"></i></div><div class="status" id="cs2"></div><div class="plate qbox cboard ontray"><div class="ckey" id="ck" style="grid-template-columns:repeat(${N},minmax(0,1fr))"></div><div class="cstrip" id="cq"></div></div><div class="pad cpad keytray" id="cp"></div><div class="explain" id="ce"></div>`;
    const ck = $("#ck", stage), cq = $("#cq", stage), cp = $("#cp", stage), cs2 = $("#cs2", stage), ce = $("#ce", stage), combo = { hit: () => 1, miss() {}, n: 0, best: 0 };
    cp.innerHTML = [...Array(N).keys()].map(d => `<button data-d="${d + 1}">${d + 1}</button>`).join("");
    // map[digit-1] = glyph slot shown above that digit
    const drawKey = () => { ck.innerHTML = map.map((g, d) => `<div class="kc" data-d="${d + 1}">${codeSVG(glyphs[g], "5.5 5.5 29 29")}<b>${d + 1}</b></div>`).join(""); ck.classList.toggle("hid", hidden); };
    const newSym = () => { let g; do g = rnd(0, N - 1); while (g === last); last = g; return g; };
    const drawQ = slide => {
      cq.innerHTML = `<div class="ctrail">${gone.join("")}</div>` + queue.map((g, i) => `<div class="cs${i ? " nx" : ""}">${codeSVG(glyphs[g])}</div>`).join("") + `<i class="cram${gone.length ? gone[gone.length - 1].includes("cpv y") ? " y" : " n" : ""}"></i>`;
      if (slide) stamp();
      shownAt = performance.now();
    };
    // the press is up after 40 ms and down again at 130. Then the belt moves: the next symbol stands in the gate after 170 ms, as it did before there was a press
    const stamp = () => {
      const cur = $(".cs", cq).getBoundingClientRect(), Q = $$(".cs", cq), box = e => e.getBoundingClientRect(), mid = r => r.left + r.width / 2, opt = { duration: 130, delay: 40, easing: FX.E, fill: "backwards" }, R = Q.map(box);
      const card = $(".cpv:not(.old,.out)", cq), foot = $("b", card).offsetHeight * cur.height / card.offsetHeight, ram = $(".cram", cq), rest = getComputedStyle(ram).transform, hit = cur.bottom - foot + 3 - box(cq).top - ram.offsetTop;
      FX.a(ram, [{ transform: rest, easing: "ease-in" }, { transform: `translateY(${hit}px)`, offset: .31 }, { transform: `translateY(${hit}px)`, offset: .4, easing: "ease-out" }, { transform: rest }], { duration: 130, easing: "linear" });
      $$(".cpv", cq).forEach(el => {
        const out = el.matches(".out");
        if (out || el.matches(".old")) { FX.a(el, [{ transform: `translateX(${el.offsetWidth * (out ? .4 : 1) + 4}px)`, opacity: 1 }, { opacity: 1, offset: .7 }, { transform: out ? "translateX(-60%)" : "none", opacity: out ? 0 : 1 }], opt); return; }
        // the card you answered: jumped by the press, printed, then off to the left with the rest of the belt
        const to = box(el), at = `translateX(${mid(cur) - mid(to)}px) scale(${cur.height / to.height})`;
        FX.a(el, [{ transform: `translateY(-5px) ${at}` }, { transform: "none" }], opt);
        FX.a($("b", el), [{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], { duration: 40, easing: "linear" });
      });
      Q.forEach((q, k) => { const from = R[k + 1] || { left: R[k].left + 34, width: R[k].width * .8 }; FX.a(q, [{ transform: `translateX(${mid(from) - mid(R[k])}px) scale(${from.width / R[k].width})` }, { transform: "none" }], opt); });
    };
    // the symbol you just answered goes left as a card, your digit stamped on it, struck through if it was wrong; the two before it move on, the oldest under the roller
    const done = (ok, d) => gone = [...gone.slice(-2).map(c => c.replace("cpv old ", "cpv out ").replace(/cpv (?=[yn])/, "cpv old ")), `<div class="cpv ${ok ? "y" : "n"}">${codeSVG(glyphs[queue[0]])}<b>${ok ? d : `<s>${d}</s>`}</b></div>`];
    // a miss: the column with the right digit is marked in the key, only while the missed card is on its way (the next symbol is never the same one, so it tells nothing about it)
    const told = want => { const kc = ck.children[want - 1]; $$(".told", ck).forEach(x => x.classList.remove("told")); kc.classList.add("told"); clearTimeout(ck.off); ck.off = setTimeout(() => kc.classList.remove("told"), 300); };
    const stat = () => cs2.innerHTML = `<b>${ok} correct</b>`;
    const reveal = ms => { if (!hidden) return; ck.classList.remove("hid"); ctx.t(() => { if (hidden) ck.classList.add("hid"); }, ms); };
    function input(d) {
      if (left <= 0 || d < 1 || d > N) return;
      // the next symbol is never the same one, so the same digit again within 150 ms is a double tap
      const now = performance.now(); if (d === lastD && now - lastAt < 150) return; lastD = d; lastAt = now;
      const want = map.indexOf(queue[0]) + 1, btn = cp.children[d - 1];
      if (d === want) {
        ok++; rts.push(performance.now() - shownAt); got += combo.hit(cq, lvl); SFX.p("coding.ok", { d, n: combo.n });
        const kc = ck.children[d - 1]; kc.classList.remove("flash"); void kc.offsetWidth; kc.classList.add("flash"); FX.yes(btn, 180);
        done(true, d); queue.shift(); queue.push(newSym()); drawQ(true);
      } else {
        bad++; combo.miss(); SFX.p("coding.no"); btn.classList.remove("flash-bad"); void btn.offsetWidth; btn.classList.add("flash-bad"); clearTimeout(btn.off); btn.off = setTimeout(() => btn.classList.remove("flash-bad"), 260); reveal(1800);
        // like the paper SDMT, a wrong answer uses up that symbol and the next one comes up
        told(want); done(false, d); queue.shift(); queue.push(newSym()); drawQ(true);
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
    ctx.iv(() => {
      left--; t++; roundClock(stage, left, 90);
      if (lvl >= 3 && t % 30 === 0 && left > 0) reshuffle();
      if (lvl >= 4 && t === 15) { hidden = true; ck.classList.add("hid"); SFX.p("coding.hide"); ce.textContent = "The key is hidden now. A mistake shows it briefly."; ctx.t(() => ce.textContent = "", 2600); }
      if (left <= 0) {
        const acc = ok / Math.max(1, ok + bad), avg = rts.length ? Math.round(rts.reduce((a, b) => a + b) / rts.length) : 0;
        
        ctx.done(ok, `${ok} right, ${bad} wrong · ${avg} ms each`, { raw: ok });
      }
    }, 1000);
    queue = [newSym(), newSym(), newSym(), newSym()]; drawKey(); drawQ(false); stat(); roundClock(stage, left, 90);
    $$(".kc", ck).forEach((el, i) => FX.a(el, [{ transform: "translateY(-10px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: i * 40, fill: "backwards" }));
    window.IQ_test = { get want() { return map.indexOf(queue[0]) + 1; }, input, lvl };
  }
});

