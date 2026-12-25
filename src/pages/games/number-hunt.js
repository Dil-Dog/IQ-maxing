/* ABOUT THIS FILE
   Number Hunt: the Schulte table. One black case with 25 thick keys in it, and over them, glowing, the number to find.
   A found key turns green, goes down and stays down, dark: height tells what is done. Over it the next number stands there at once. A wrong key: it turns red with a cross and
   jams half way down, a red cross with their number stands beside the count, and the big "Find 4" gives a short knock, as bright as before; it stays, for that is still what to do. The 25th key stays green, and from it all keys come up again, in gold, in one wave (--w: how far a key is from it), while your time
   stands in place of the big number at once (told): it never counts up, for every number on the way would be a false time. The golden board and the time then stand still 0.7 s (lookBack) before they go to the result (huntEnd, number-hunt-end.js). Looks: number-sheet.css, number-lit.css, number-shaped.css; Greek: play-sheet.css.
*/
/* ---------- Number Hunt (Schulte table) ---------- */
@include pages/games/number-hunt-end.js
G({
  id: "schulte", name: "Number Hunt", cat: "speed", dir: "lo",
  blurb: "Tap 1 to 25 in order as fast as you can. Keep your eyes centered to train peripheral vision.",
  how: "Find and tap each number in order. The timer starts as soon as the numbers appear. After three wrong taps in a row, the next number is shown.",
  fmt: s => s.toFixed(1) + "s", statLabel: "Best time",
  mount(stage, ctx) {
    const nums = shuffle([...Array(25).keys()].map(x => x + 1)); let next = 1, start = performance.now(), wrong = 0 /* in a row */, slips = 0 /* in all */;
    // the number you want, and left of it "Find". Under it the deck: every number is a
    // key (its cap is drawn by CSS from data-n); the button's own text is for screen readers
    stage.innerHTML = `<div class="status" id="hs"></div>
<div class="hcount"><span class="hfind"><small>Find</small></span><b></b></div>
<div class="hsheet" id="hg">${nums.map(x => `<button data-n="${x}" ><span>${x}</span></button>`).join("")}</div>`;
    const hs = $("#hs", stage), hg = $("#hg", stage), count = $(".hcount", stage), big = count.children[1], secs = () => ((performance.now() - start) / 1000).toFixed(1);
    // Cinzel, the Greek figures, has capitals only: there the unit is a letter it lacks, so a small one of the next font is drawn
    const unit = "\u2009" + (document.documentElement.dataset.skin === "greek" ? "\u0455" : "s");
    const say = () => { hs.dataset.clock = secs() + unit; hs.style.setProperty("--qp", (next - 1) / 25); hs.innerHTML = `<b>${next - 1} of 25</b>${slips ? `<span class="sdmiss"><i></i>${slips}<s> wrong tap${slips === 1 ? "" : "s"}</s></span>` : ""}`; };
    // a class that plays an animation once: taken off, and put on again even when it was still there
    const play = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el["_" + cls]); el["_" + cls] = setTimeout(() => el.classList.remove(cls), ms); };
    // found: the next number stands there at once, so a quick player never reads an old one; only the key itself is green
    const roll = () => {
      if (next > 25) return; big.textContent = next;
      if (next > 1) FX.solo(big, [{ opacity: .7, transform: "scale(1.05)" }, { opacity: 1, transform: "none" }], { duration: 130 });
    };
    const not = () => { // the wrong key: "Find 5" gives one short knock, as a thing hit from below: it does not change and does not dim
      count.style.overflow = "hidden"; [big, $(".hfind", count)].forEach(e => FX.solo(e, [{ transform: "none" }, { transform: "translateY(9px)", offset: .3 }, { transform: "translateY(-4px)", offset: .65 }, { transform: "none" }], { duration: 180, easing: "ease-out" }));
    };
    // the end: your time, at once; the line above stays as it was
    const told = t => {
      count.classList.add("all"); if (t >= 100) count.classList.add("long"); $("small", count).textContent = "Time";
      big.innerHTML = `${t.toFixed(1)}<small>sec</small>`; FX.solo(big, [{ opacity: .6, transform: "scale(1.06)" }, { opacity: 1, transform: "none" }], { duration: 160 });
    };
    roll(); say();
    // the clock runs from the moment the numbers stand there (Dylan, 2026-12-25), so looking for the 1 counts too; while the tile still grows into the game (wiping, motion.js) it waits at 0.0
    ctx.iv(() => { if (wiping && next === 1) start = performance.now(); if (next <= 25) say(); }, 100);
    hg.onclick = e => {
      const b = e.target.closest("[data-n]"); if (!b) return; const v = +b.dataset.n; if (v < next) return; // already found: a double tap is not a mistake
      if (v !== next) { // it stays up
        wrong++; slips++; say(); SFX.p("schulte.no"); play(b, "bad", 620);
        not();
        const nb = $(`[data-n="${next}"]`, hg); if (nb && wrong >= 3) { wrong = 0; play(nb, "want", 800); FX.ring(nb, "#1FAA69", 1.5, 520); } return;
      }
      wrong = 0; SFX.p("schulte.hit", next); b.classList.remove("bad", "want"); b.classList.add("done"); if (next === 25) b.classList.add("last"); next++; roll();
      if (next > 25) { // the time is taken now; the wave only plays it out
        const t = Math.round((performance.now() - start) / 100) / 10; say(); hs.dataset.clock = t.toFixed(1) + unit; SFX.p("schulte.done");
        const all = [...hg.children], at = all.indexOf(b); all.forEach((x, i) => x.style.setProperty("--w", Math.hypot(i % 5 - at % 5, (i / 5 | 0) - (at / 5 | 0)).toFixed(2)));
        told(t); hg.lookBack = () => 720; hg.ownWay = huntEnd; hg.classList.add("full"); ctx.t(() => { const w = hg.offsetWidth, h = hg.offsetHeight; ctx.done(t, slips ? `${slips} wrong tap${slips === 1 ? "" : "s"}` : undefined); if (!FX.ok()) huntStill(stage, hg, w, h); }, FX.ok() ? 690 : 0);
      } else say();
    };
  }
});

