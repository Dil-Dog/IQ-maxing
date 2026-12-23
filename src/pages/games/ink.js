/* ABOUT THIS FILE
   Ink: the Stroop color test. The word is wet: ink runs out of its letters and gathers at the foot of the display.
*/
@include pages/games/ink/ink-words.js
/* ---------- Ink (Stroop) ---------- */
G({
  id: "stroop", name: "Ink", cat: "speed", dir: "hi",
  blurb: "Name the ink color, not the word. RED written in blue is blue. Tests focus and impulse control.",
  how: "Tap the color of the letters. 45 seconds. Streaks multiply your points; a wrong answer costs a point and the streak.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const C = [["RED", "#E5242B", "#FF4A4F"], ["BLUE", "#2563EB", "#5B8DFF"], ["GREEN", "#15925A", "#2FBF7A"], ["YELLOW", "#E8B400", "#FFD23F"]];
    // the pool: its color on the wet glass round it, the ink, the same hair of light on its far edge, and a soft reflection of the thread
    const POOLP = "M-62 3C-66-5-44-9-22-8-8-12 16-11 27-7 48-9 64-3 58 3 66 8 40 12 20 10 4 14-18 13-30 10-46 12-60 9-62 3Z";
    const POOL = `<defs><radialGradient id="ipg"><stop offset=".45" stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient><clipPath id="ipl"><path d="${POOLP}"/></clipPath></defs><ellipse cx="4" cy="4" rx="104" ry="21" fill="url(#ipg)"/><path d="${POOLP}"/><g class="ilit" clip-path="url(#ipl)"><path d="${POOLP}"/><path d="${POOLP}" transform="translate(.3 1.3)"/></g><path class="igl" d="M-44 .5C-34-3-22-3.600-14-3.500M-7-3.700L-4-3.800"/><path d="M78 5C78 1 94 1 94 5 94 9 78 9 78 5Z"/><path class="igl" d="M82 3.800C84 3 87 3 88 3.100"/>`;
    // a word: its letters, the drips, and under the longest one a small pool on the display's floor
    const wet = w => {
      const W = INK_WORDS[document.documentElement.dataset.skin === "greek" ? "greek" : "lab"][w], [, x, end] = W.d.reduce((a, b) => b[2] > a[2] ? b : a);
      // light from above on wet ink: a hair of white on every upper edge, a glint on each drip. The ink itself stays one flat color
      const lit = (id, p, dy) => `<clipPath id="${id}"><path d="${p}"/></clipPath><g class="ilit" clip-path="url(#${id})"><path d="${p}"/><path d="${p}" transform="translate(.5 ${dy})"/></g>`;
      const glint = ([, dx, e]) => `<path class="igl" d="M${dx - 3.2} ${e - 15}C${dx - 5.2} ${e - 11} ${dx - 5} ${e - 8} ${dx - 3.6} ${e - 6}"/>`;
      return `<span class="isr">${w}</span><svg class="iword" viewBox="0 0 300 ${W.h}" aria-hidden="true"><path d="${W.w}"/>${lit("iwl", W.w, 1.5)}<path class="igl" d="${(W.g || []).map(x => `M${x} 5.4h7M${x + 11.5} 5.4h.1`).join("")}"/>${W.d.map(d => `<g class="idrip"><path d="${d[0]}"/>${glint(d)}</g>`).join("")}<path class="irun" data-x="${x}" data-y="${end}"/></svg><svg class="ipool" viewBox="-150 -14 300 28" style="--x:${(x / 3).toFixed(1)}%" aria-hidden="true">${POOL}</svg>`;
    };
    let ok = 0, bad = 0, left = 45, cur, shownAt = 0, rts = [], pts = 0;
    stage.innerHTML = `<div class="timerbar"><i id="it" style="width:100%"></i></div><div class="status" id="is"><b>0 pts</b></div><div class="plate inkbox" data-ask="Tap the ink color, not the word"><div class="inkword" id="iw"></div></div><div class="inkbtns" id="ib">${C.map(c => `<button data-c="${c[0]}">${c[0]}</button>`).join("")}</div>`;
    const iw = $("#iw", stage), is = $("#is", stage), combo = makeCombo(is);
    // a thread of ink still joins the longest drip to the pool, however far below it lies on this phone
    const thread = () => { const r = $(".irun", iw), a = $(".iword", iw).getBoundingClientRect(), b = $(".ipool", iw).getBoundingClientRect(), y = (b.top + b.height / 2 - a.top) * 300 / a.width; if (y > r.dataset.y) r.setAttribute("d", `M${r.dataset.x} ${r.dataset.y - 3}V${y.toFixed(1)}`); return r; };
    function next() { const w = pick(C); let ink = Math.random() < 0.25 ? w : pick(C.filter(c => c !== w)); cur = ink[0]; iw.innerHTML = wet(w[0]); iw.style.setProperty("color", ink[2], "important"); const run = thread(); FX.a(iw, [{ transform: "translateY(-12px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 170 }); $$(".idrip", iw).forEach((el, k) => FX.a(el, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 260, delay: 40 + k * 40, fill: "backwards" })); FX.a(run, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 120, delay: 250, fill: "backwards" }); shownAt = performance.now(); }
    $("#ib", stage).onclick = e => {
      const b = e.target.closest("[data-c]"); if (!b || performance.now() - shownAt < 150) return; // a double tap must not answer the next word
      if (b.dataset.c === cur) { ok++; SFX.p("stroop.ok", { c: ["RED", "BLUE", "GREEN", "YELLOW"].indexOf(b.dataset.c), n: combo.n + 1 }); pts += combo.hit(b); FX.yes(b); rts.push(performance.now() - shownAt); } else { bad++; pts--; SFX.p("stroop.no"); combo.miss(); iw.classList.remove("flash-bad"); void iw.offsetWidth; iw.classList.add("flash-bad"); const rb = $(`[data-c="${cur}"]`, $("#ib", stage)), col = getComputedStyle(iw).color; if (rb) { rb.style.setProperty("--ic", col); rb.classList.remove("inkans"); void rb.offsetWidth; rb.classList.add("inkans"); clearTimeout(rb.off); rb.off = setTimeout(() => rb.classList.remove("inkans"), 700); FX.ring(rb, col, 1.2, 420); } }
      is.innerHTML = `<b>${String(pts).replace("-", "\u2212")} pts</b>`; next();
    };
    ctx.iv(() => { left--; roundClock(stage, left, 45); if (left <= 0) { const avg = rts.length ? Math.round(rts.reduce((a, b) => a + b) / rts.length) : 0; ctx.done(pts, `${ok} right, ${bad} wrong · best streak ${combo.best} · ${avg} ms average`); } }, 1000);
    roundClock(stage, left, 45); next();
  }
});

