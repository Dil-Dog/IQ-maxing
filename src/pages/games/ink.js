/* ABOUT THIS FILE
   Ink: the Stroop color test. The word is wet: ink runs out of its letters and gathers at the foot of the display.
   Answer it and it leaves (ink/ink-away.js): right, it falls into the pool; wrong, it is wiped away.
*/
@include pages/games/ink/ink-words.js
@include pages/games/ink/ink-drip.js
@include pages/games/ink/ink-away.js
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
      return `<span class="isr">${w}</span><svg class="iword" viewBox="0 0 300 ${h}" aria-hidden="true"><defs><filter id="ibl" x="-5%" y="-10%" width="110%" height="120%"><feGaussianBlur stdDeviation="1.9"/></filter></defs>${drips.map((d, k) => `<g class="idrip" data-y="${W.d[k][3]}">${lit("idc" + k, d)}</g>`).join("")}${lit("iwl", W.w)}<g class="iall">${lit("iwa", W.w + drips.join(""))}${W.d.map(glint).join("")}</g><g clip-path="url(#iwl)">${inkGloss(W.w, h)}</g><path class="irun" data-x="${x}" data-y="${end}"/></svg><svg class="ipool" viewBox="-150 -14 300 28" style="--x:${(x / 3).toFixed(1)}%" aria-hidden="true">${INK_POOL(greek)}</svg>`;
    };
    const FLASH = 110, MARKS = 170, PLUS = 300; let ok = 0, bad = 0, left = 45, cur, shownAt = 0, rts = [], pts = 0;
    stage.innerHTML = `<div class="timerbar"><i id="it" style="width:100%"></i></div><div class="status" id="is"><b>0 pts</b></div><div class="plate inkbox" data-ask="Tap the ink color, not the word"><div class="inkword" id="iw"></div></div><div class="inkbtns" id="ib">${C.map(c => `<button data-c="${c[0]}">${c[0]}<svg class="inkmark" viewBox="0 0 24 24" aria-hidden="true"><path class="imk-y" d="M4 13l5.500 5.500L20 6"/><path class="imk-n" d="M5 5l14 14M19 5L5 19"/></svg></button>`).join("")}</div>`;
    const iw = $("#iw", stage), is = $("#is", stage), combo = makeCombo(is, PLUS);
    // a thread of ink still joins the longest drip to the pool, however far below it lies on this phone
    // Lab: the puddle lies under that drip, as near as the display's edge allows (104 and 116 = how far it reaches left and right, of 300). Greek pours into a bowl, which keeps its place
    const under = (pool, x) => { const b = iw.parentNode.getBoundingClientRect(), q = pool.getBoundingClientRect(), k = q.width / 300, want = Math.max(b.left + 5 + 104 * k, Math.min(b.right - 5 - 116 * k, x)); pool.style.left = parseFloat(getComputedStyle(pool).left) + want - q.left - q.width / 2 + "px"; };
    const thread = () => { const r = $(".irun", iw), a = $(".iword", iw).getBoundingClientRect(), pool = $(".ipool", iw); if (!a.width) { ctx.t(thread, 60); return r; } if (document.documentElement.dataset.skin !== "greek") under(pool, a.left + r.dataset.x * a.width / 300); const b = pool.getBoundingClientRect(); const y = (b.top + b.height / 2 - a.top) * 300 / a.width; const ring = $(".iring", iw), at = ((a.left + r.dataset.x * a.width / 300) - b.left - b.width / 2) * 300 / b.width; if (ring) ring.setAttribute("transform", `translate(${at.toFixed(1)} -1)`); r.dataset.pool = y; if (y > r.dataset.y) r.setAttribute("d", `M${r.dataset.x} ${r.dataset.y - 3}V${y.toFixed(1)}`); return r; };
    function next(wait = 0, miss = false) { const w = pick(C); let ink = Math.random() < 0.25 ? w : pick(C.filter(c => c !== w)); cur = ink[0]; iw.innerHTML = wet(w[0]); iw.style.setProperty("color", ink[2], "important"); const run = thread(); FX.a(iw, [{ transform: "translateY(-12px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { delay: miss ? FLASH - 10 : 0, duration: miss ? 70 : 170, fill: "backwards" });
      // on a low phone a long drip would run into the smear of a miss: it waits until that is gone
      const drips = $$(".idrip", iw), late = drips.map(el => miss && run.dataset.pool - el.dataset.y < 40 ? wait - 70 : 0);
      drips.forEach((el, k) => FX.a(el, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 260, delay: late[k] || 40 + k * 40, fill: "backwards" }));
      FX.a($(".iall", iw), [{ opacity: 0 }, { opacity: 1 }], { duration: 50, delay: Math.max(330, ...late.map(t => t + 270)), fill: "backwards" });
      FX.a(run, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 120, delay: Math.max(250, wait - 40, ...late.map(t => t && t + 210)), fill: "backwards" }); if (wait) FX.a($(".ipool", iw), [{ opacity: 0 }, { opacity: 1 }], { duration: 80, delay: wait, fill: "backwards" }); shownAt = performance.now(); }
    // after a miss the key you pressed has a red edge and a cross and the right one a graphite edge and a check (never a whole key in red or green: those are answers here). The marks stand for
    // MARKS ms, until the next word stands there whole and no longer, or they would seem to belong to it; the next tap takes them away at once
    const clean = () => $$(".inkno,.inkyes,.gotit", stage).forEach(x => x.classList.remove("inkno", "inkyes", "gotit")); let dry = 0;
    $("#ib", stage).onclick = e => {
      const b = e.target.closest("[data-c]"); if (!b || performance.now() - shownAt < 150) return; // a double tap must not answer the next word
      const right = b.dataset.c === cur; clean(); clearTimeout(dry);
      if (right) { ok++; SFX.p("stroop.ok", { c: ["RED", "BLUE", "GREEN", "YELLOW"].indexOf(cur), n: combo.n + 1 }); pts += combo.hit(b); FX.yes(b, MARKS); rts.push(performance.now() - shownAt); }
      else { bad++; pts--; SFX.p("stroop.no"); combo.miss(); floatPts(b, "\u22121", PLUS); b.classList.add("inkno"); $(`[data-c="${cur}"]`, stage).classList.add("inkyes"); dry = setTimeout(clean, MARKS); }
      is.innerHTML = `<b>${String(pts).replace("-", "\u2212")} ${ptsWord(pts)}</b>`; next(inkAway(iw.parentNode, right, FLASH), !right);
    };
    ctx.iv(() => { left--; roundClock(stage, left, 45); if (left <= 0) { const avg = rts.length ? Math.round(rts.reduce((a, b) => a + b) / rts.length) : 0; ctx.done(pts, `${ok} right, ${bad} wrong · best streak ${combo.best} · ${avg} ms average`); } }, 1000);
    roundClock(stage, left, 45); next();
  }
});

