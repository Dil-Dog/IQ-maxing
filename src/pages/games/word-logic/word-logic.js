/* ABOUT THIS FILE
   Word Logic: verbal reasoning game. The words are solid caps. Analogies: two pairs, each joined by a steel link; the last link lies open
   until your answer drops into its socket; then the plates close up on a bar that names the link (opposites, part and whole). A wrong pick is told what it really is. Odd one out: the five words are enamel plates that hang on chains from a rod, and the keys themselves; the odd one falls out, the line above says why, the four hang on together and the rod becomes the sign with their name.
   Looks: themes/lab/screens/word-plates.css, word-name.css and word-strap.css. The link: word-joins.js; the strap and the name bar: word-strap.js; the pause after an answer: word-turn.js; the reason: word-reason.js; the end: word-end.js.
*/
@include pages/games/word-logic/word-joins.js
@include pages/games/word-logic/word-strap.js
@include pages/games/word-logic/word-turn.js
@include pages/games/word-logic/word-ring.js
@include pages/games/word-logic/word-end.js
@include pages/games/word-logic/word-reason.js
const VB = {};
for (const m in VB_SRC) VB[m] = VB_SRC[m].map((s, t) => s.trim().split("\n").map((l, i) => {
  const p = l.split("|"); const id = m + t + "." + i;
  return m === "analogy" ? { id, q: p[0].split(" "), ans: p[1], ds: p[2].split(" "), why: p[3], no: p[4].split("/"), name: p[5] } : { id, fit: p[0].split(" "), ans: p[1], why: p[2], tag: p[3], off: p[4] || wlReason(p[2]) };
}));
G({
  id: "verbal", name: "Word Logic", cat: "verbal", dir: "hi",
  blurb: "Word analogies and odd-one-out puzzles. The words get rarer and the links subtler as you improve.",
  how: "Analogies: A is to B as C is to what? Odd one out: tap the word that doesn't belong. 12 questions. Two right in a row moves you up a level, and higher levels score more.",
  modes: [{ k: "analogy", label: "Analogies" }, { k: "odd", label: "Odd one out" }],
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const odd = ctx.mode === "odd", LV = LVL(), lk = "verbal." + ctx.mode, bank = VB[ctx.mode];
    let tier = 1, run = 0, qi = 0, pts = 0, right = 0, peak = tier, cur, opts, locked = false;
    const names = []; // of every question: the pair (or the odd word), its link (or why it is odd), if you found it, and the word that goes round the score
    const used = new Set(S().vbSeen || []), asked = new Set(), found = new Set(); // this round: no question twice, and no answer twice (two questions have CARROT)
    const keys = `<div class="vopts${odd ? " odd" : ""}" id="vo"></div>`;
    stage.innerHTML = `<div class="status" id="vs"></div><div class="plate qbox ttray${odd ? " wlodd" : ""}"><div class="say" id="ve" aria-live="polite"></div>${odd ? keys : '<div class="vq veq" id="vq" role="img"></div>'}</div>${odd ? "" : keys}`;
    const vs = $("#vs", stage), vq = $("#vq", stage), vo = $("#vo", stage), ve = $("#ve", stage);
    const lamps = roundLamps(stage), turn = wlGoOn(stage, ctx, ve);
    function next() {
      if (qi >= 12) {
        S().vbSeen = [...used].slice(-120);
        if (FX.ok()) wlWall(stage, names);
        ctx.done(pts, `${right} of 12 correct${pts > right ? ` · level ${peak} counts ${peak > 2 ? "triple" : "double"}` : ""}`); if (!FX.ok()) wlRingStill(stage, names); return;
      }
      let pool = bank[tier - 1].filter(x => !used.has(x.id));
      if (!pool.length) { bank[tier - 1].forEach(x => { if (!asked.has(x.id)) used.delete(x.id); }); pool = bank[tier - 1].filter(x => !asked.has(x.id)); if (!pool.length) pool = bank.flat().filter(x => !asked.has(x.id)); }
      const fresh = pool.filter(x => !found.has(x.ans)); if (!fresh.length) fresh.push(...bank.flat().filter(x => !asked.has(x.id) && !found.has(x.ans)));
      cur = pick(fresh); used.add(cur.id); asked.add(cur.id); found.add(cur.ans); locked = false;
      vs.innerHTML = `<b>${pts} ${ptsWord(pts)}</b><span class="rdk"> · Question ${qi + 1}/12</span>`; vs.className = "status"; stage.style.setProperty("--qp", qi / 12); lamps.at(qi);
      opts = shuffle(odd ? [...cur.fit, cur.ans] : [cur.ans, ...cur.ds]); sayAsk(ve, odd ? wlAsk(opts) : "What completes the pair?");
      if (odd) vo.classList.remove("shut", "won");
      else { vq.classList.remove("shut"); const [a, b, c] = cur.q, w = x => `<span class="w"><u>${x}</u></span>`; vq.setAttribute("aria-label", `${a} is to ${b} as ${c} is to what?`);
        vq.innerHTML = `<div class="vp">${w(a)}${WL_LINK}${w(b)}</div><div class="wband"><b class="eq">as</b></div><div class="vp">${w(c)}${WL_LINK.replace("wlk", "wlk open")}<span class="w q" id="vblank"><u>?</u></span></div>`; }
      vo.innerHTML = opts.map((w, i) => `<button data-i="${i}"><span class="k">${i + 1}</span><span class="vw">${w}</span></button>`).join("") + (odd ? wlStrapLinks : "");
      vbFitRoot = stage; vbFit(stage);
      SFX.p("verbal.deal", qi);
      if (vq) $$(".vp", vq).forEach((el, k) => FX.a(el, [{ transform: "translateY(10px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: k * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
      if (odd) wlDeal(vo); else $$("button", vo).forEach((el, k) => FX.a(el, [{ transform: "translateY(14px) scale(.96)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280, delay: 120 + k * 55, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
    }
    function answer(i) {
      if (locked || turn.fresh() || i < 0 || i >= opts.length) return; locked = true;
      const was = tier, b = vo.children[i], ok = opts[i] === cur.ans, name = odd ? wlGroup(cur.why + ".", cur.tag) : cur.name, good = vo.children[opts.indexOf(cur.ans)];
      b.classList.add(ok ? "ok" : "no"); if (!ok) { if (odd) good.classList.add("rvl"); answerTab(b, odd ? cur.tag + " too" : cur.no[cur.ds.indexOf(opts[i])], "bad"); if (!odd) wlTag(b); }
      names.push(odd ? [cur.ans, cur.off, ok, cur.ans] : [`${cur.q[2]} : ${cur.ans}`, name, ok, cur.ans]); if (!odd) vo.classList.add("lock");
      if (ok) {
        right++; pts += tier; run++;
        if (run >= 2 && tier < 3) { tier++; run = 0; peak = Math.max(peak, tier); ctx.t(() => SFX.p("verbal.up"), 260); }
        SFX.p("verbal.ok", tier); floatPts(b, "+" + was);
      } else { run = 0; tier = Math.max(1, tier - 1); SFX.p("verbal.no"); }
      if (odd) wlStrap(vo, good, ok ? null : b, name);
      else { // the right cap leaves its key and drops into the socket, the link shuts over it, and a pair you found rises as one
        const seat = () => { const bl = $("#vblank", vq); $("u", bl).textContent = cur.ans; bl.classList.add(ok ? "ok" : "rvl"); if (!ok) { good.classList.add("rvl"); answerTab(bl); } FX.flyFrom(bl, good, 210, 1 /* solid: it passes over the other keys */); wlLatch(vq, ok, ctx.t, name); };
        if (ok) seat(); else wlMiss(vq, b, opts[i], ctx.t, seat);
      }
      vs.innerHTML = `<b>${pts} ${ptsWord(pts)}</b><span class="rdk"> · Question ${qi + 1}/12</span>`; if (ok) rollCount(vs, pts, ptsWord(pts)); if (tier > was) wlLevelUp(vs, tier);
      sayVerdict(ve, ok, ok ? "Correct" : "Not quite", wlHalves((odd ? wlReason(cur.why) : cur.why) + ".")); wlFitWhy(ve);
      if (!odd) wlGoSign(ok ? b : good, ok);
      lamps.set(qi++, ok); // with the key
      turn.wait(ok, () => { if (qi < 12) vo.classList.remove("lock"); next(); });
    }
    vo.onclick = e => { const b = e.target.closest("[data-i]"); if (b) answer(+b.dataset.i); };
    ctx.key(e => { if (/^[1-5]$/.test(e.key)) answer(+e.key - 1); });
    window.IQ_test = { get cur() { return cur; }, get opts() { return opts; }, get tier() { return tier; }, answer };
    next();
  }
});

