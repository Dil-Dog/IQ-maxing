/* ABOUT THIS FILE
   Ink: the Stroop color test. The word is wet: ink runs out of its letters and gathers at the foot of the display.
*/
@include pages/games/ink/ink-words.js
@include pages/games/ink/ink-drip.js
/* ---------- Ink (Stroop) ---------- */
G({
  id: "stroop", name: "Ink", cat: "speed", dir: "hi",
  blurb: "Name the ink color, not the word. RED written in blue is blue. Tests focus and impulse control.",
  how: "Tap the color of the letters. 45 seconds. Streaks multiply your points; a wrong answer costs a point and the streak.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const C = [["RED", "#E5242B", "#FF4A4F"], ["BLUE", "#2563EB", "#5B8DFF"], ["GREEN", "#15925A", "#2FBF7A"], ["YELLOW", "#E8B400", "#FFD23F"]];
    // a word: letters and drips as one wet shape, and under the longest drip a puddle on the display's floor
    const wet = w => {
      const greek = document.documentElement.dataset.skin === "greek", W = INK_WORDS[greek ? "greek" : "lab"][w], h = W.h, [, , x, end] = W.d.reduce((a, b) => b[3] > a[3] ? b : a), drips = W.d.map(d => inkDrip(d, h));
      // light from above on wet ink: a soft shade inside the lower edges and a hair of white on the upper ones. The middle of every stroke stays exactly
      // the answer's color
      const lit = (id, p) => `<clipPath id="${id}"><path d="${p}"/></clipPath><path d="${p}"/><g clip-path="url(#${id})"><path class="itop" d="${p}"/><path class="ilow" d="${p}" transform="translate(0 2.1)"/><path class="imid" d="${p}" transform="translate(0 -1.7)"/></g>`;
      // a glint on every drop, each a little different
      const glint = ([, , dx, e, r], k) => { const y = e - r, q = r * .52; return `<path class="igl" d="${[`M${dx - q} ${y - r * 1.15}C${dx - r * .74} ${y - r * .5} ${dx - r * .72} ${y} ${dx - r * .4} ${y + r * .36}`, `M${dx - q} ${y - r * .35}C${dx - r * .66} ${y - r * .05} ${dx - r * .58} ${y + r * .22} ${dx - r * .4} ${y + r * .4}M${dx - q * .9} ${y - r * .95}v.1`, `M${dx - q} ${y - r * .6}C${dx - r * .64} ${y - r * .3} ${dx - r * .66} ${y - r * .1} ${dx - r * .6} ${y + r * .08}`][k % 3]}" stroke-width="${(r * [.24, .22, .3][k % 3]).toFixed(1)}"/>`; };
      // the letters, and drips that can grow; when they have, .iall lies over both: the whole word as one piece, with no seam
      return `<span class="isr">${w}</span><svg class="iword" viewBox="0 0 300 ${h}" aria-hidden="true"><defs><filter id="ibl" x="-5%" y="-10%" width="110%" height="120%"><feGaussianBlur stdDeviation="1.9"/></filter></defs>${drips.map((d, k) => `<g class="idrip">${lit("idc" + k, d)}</g>`).join("")}${lit("iwl", W.w)}<g class="iall">${lit("iwa", W.w + drips.join(""))}${W.d.map(glint).join("")}</g><g clip-path="url(#iwl)">${inkGloss(W.w, h)}</g><path class="irun" data-x="${x}" data-y="${end}"/></svg><svg class="ipool" viewBox="-150 -14 300 28" style="--x:${(x / 3).toFixed(1)}%" aria-hidden="true">${INK_POOL(greek)}</svg>`;
    };
    let ok = 0, bad = 0, left = 45, cur, shownAt = 0, rts = [], pts = 0;
    stage.innerHTML = `<div class="timerbar"><i id="it" style="width:100%"></i></div><div class="status" id="is"><b>0 pts</b></div><div class="plate inkbox" data-ask="Tap the ink color, not the word"><div class="inkword" id="iw"></div></div><div class="inkbtns" id="ib">${C.map(c => `<button data-c="${c[0]}">${c[0]}</button>`).join("")}</div>`;
    const iw = $("#iw", stage), is = $("#is", stage), combo = makeCombo(is);
    // a thread of ink still joins the longest drip to the pool, however far below it lies on this phone
    const thread = () => { const r = $(".irun", iw), a = $(".iword", iw).getBoundingClientRect(), b = $(".ipool", iw).getBoundingClientRect(); if (!a.width) { ctx.t(thread, 60); return r; } const y = (b.top + b.height / 2 - a.top) * 300 / a.width; const ring = $(".iring", iw), at = ((a.left + r.dataset.x * a.width / 300) - b.left - b.width / 2) * 300 / b.width; if (ring) ring.setAttribute("transform", `translate(${at.toFixed(1)} -1)`); if (y > r.dataset.y) r.setAttribute("d", `M${r.dataset.x} ${r.dataset.y - 3}V${y.toFixed(1)}`); return r; };
    function next() { const w = pick(C); let ink = Math.random() < 0.25 ? w : pick(C.filter(c => c !== w)); cur = ink[0]; iw.innerHTML = wet(w[0]); iw.style.setProperty("color", ink[2], "important"); const run = thread(); FX.a(iw, [{ transform: "translateY(-12px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 170 }); $$(".idrip", iw).forEach((el, k) => FX.a(el, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 260, delay: 40 + k * 40, fill: "backwards" })); FX.a($(".iall", iw), [{ opacity: 0 }, { opacity: 1 }], { duration: 50, delay: 330, fill: "backwards" }); FX.a(run, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 120, delay: 250, fill: "backwards" }); shownAt = performance.now(); }
    // right: the next drop lands harder, its pool jumps. The word itself is left alone, for it is already the next question
    const splash = () => { const at = document.documentElement.dataset.skin === "greek" ? y => `translateX(-50%) translateY(${(y - 1) * 7}px)` : y => `translateX(-50%) scale(${1 + (y - 1) * .25},${y})`; // the Greek bowl takes the drop with a dip
      FX.a($(".ipool", iw), [{ transform: at(.4) }, { transform: at(1.7), offset: .45 }, { transform: at(.85), offset: .75 }, { transform: at(1) }], { duration: 320, easing: "ease-out" }); };
    // the key is a stamp: it leaves a ring of black ink on the page, always black, which dries away
    const print = b => { const m = document.createElement("i"), off = () => m.remove(); m.className = "inkmark"; m.style.cssText = `left:${b.offsetLeft}px;top:${b.offsetTop}px;width:${b.offsetWidth}px;height:${b.offsetHeight}px`; b.parentNode.append(m);
      m.animate(FX.ok() ? [{ transform: "scale(.96)", opacity: 1 }, { transform: "none", opacity: 1, offset: .2 }, { transform: "none", opacity: .9, offset: .5 }, { transform: "none", opacity: 0 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: 620 }).finished.then(off, off); };
    $("#ib", stage).onclick = e => {
      const was = cur, b = e.target.closest("[data-c]"); if (!b || performance.now() - shownAt < 150) return; print(b); // a double tap must not answer the next word
      if (b.dataset.c === cur) { ok++; SFX.p("stroop.ok", { c: ["RED", "BLUE", "GREEN", "YELLOW"].indexOf(b.dataset.c), n: combo.n + 1 }); pts += combo.hit(b); FX.yes(b); rts.push(performance.now() - shownAt); } else { bad++; pts--; SFX.p("stroop.no"); combo.miss(); iw.classList.remove("flash-bad"); void iw.offsetWidth; iw.classList.add("flash-bad"); const rb = $(`[data-c="${cur}"]`, $("#ib", stage)), col = getComputedStyle(iw).color; if (rb) { rb.style.setProperty("--ic", col); rb.classList.remove("inkans"); void rb.offsetWidth; rb.classList.add("inkans"); clearTimeout(rb.off); rb.off = setTimeout(() => rb.classList.remove("inkans"), 700); FX.ring(rb, col, 1.2, 420); } }
      is.innerHTML = `<b>${String(pts).replace("-", "\u2212")} ${ptsWord(pts)}</b>`; next(); if (b.dataset.c === was) splash();
    };
    ctx.iv(() => { left--; roundClock(stage, left, 45); if (left <= 0) { const avg = rts.length ? Math.round(rts.reduce((a, b) => a + b) / rts.length) : 0; ctx.done(pts, `${ok} right, ${bad} wrong · best streak ${combo.best} · ${avg} ms average`); } }, 1000);
    roundClock(stage, left, 45); next();
  }
});

