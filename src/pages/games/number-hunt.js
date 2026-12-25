/* ABOUT THIS FILE
   Number Hunt: the Schulte table. One black panel of lamps: 25 lit keys, and over them, glowing, the number to find.
   A found key flares green and goes out, so the panel grows dark and only what is still to find shines; over it the old number flares green and the next one lights up. A wrong key: it turns red, the
   big number flickers and "Not 20" stands beside it. The 25th key stays on, green, and from it all lamps come on in one wave (--w: how far a lamp is from it), while the big number runs up
   to your time (spin). Looks: number-sheet.css, number-lit.css; Greek: play-sheet.css.
*/
/* ---------- Number Hunt (Schulte table) ---------- */
G({
  id: "schulte", name: "Number Hunt", cat: "speed", dir: "lo",
  blurb: "Tap 1 to 25 in order as fast as you can. Keep your eyes centered to train peripheral vision.",
  how: "Find and tap each number in order. Timer starts on your first tap. After three wrong taps in a row, the next number is shown.",
  fmt: s => s.toFixed(1) + "s", statLabel: "Best time",
  mount(stage, ctx) {
    const nums = shuffle([...Array(25).keys()].map(x => x + 1)); let next = 1, start = 0, wrong = 0;
    // the number you want, with a place on its right for what a wrong tap says. Under it the lamps: every number is a
    // key (its light is drawn by CSS from data-n); the button's own text is for screen readers
    stage.innerHTML = `<div class="status" id="hs"></div>
<div class="hcount"><small>Find</small><b></b><span class="hnot" aria-hidden="true"></span></div>
<div class="hsheet" id="hg">${nums.map(x => `<button data-n="${x}" ><span>${x}</span></button>`).join("")}</div>`;
    const hs = $("#hs", stage), hg = $("#hg", stage), count = $(".hcount", stage), big = count.children[1], bad = $(".hnot", stage), secs = () => ((start ? performance.now() - start : 0) / 1000).toFixed(1);
    const say = () => { hs.dataset.clock = secs() + "\u2009s"; hs.style.setProperty("--qp", (next - 1) / 25); hs.innerHTML = `<b>${next - 1} of 25</b>`; };
    // a class that plays an animation once: taken off, and put on again even when it was still there
    const play = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el["_" + cls]); el["_" + cls] = setTimeout(() => el.classList.remove(cls), ms); };
    const calm = () => { clearTimeout(bad._t); bad.classList.remove("on"); };
    // found: the old number flares green for a moment, then the next one lights up
    const show = () => { count.classList.remove("lit"); big.textContent = next; };
    const roll = () => {
      calm(); if (next > 25) return; if (next === 1 || !FX.ok()) { show(); return; }
      clearTimeout(big._t); big.textContent = next - 1; count.classList.add("lit"); FX.solo(big, [{ transform: "scale(1.07)" }, { transform: "none" }], { duration: 80 });
      big._t = setTimeout(() => { show(); FX.solo(big, [{ opacity: .55 }, { opacity: 1, offset: .4 }, { opacity: .8, offset: .6 }, { opacity: 1 }], { duration: 130 }); }, 80);
    };
    const not = v => { // the wrong key: the number to find flickers, it does not change
      bad.textContent = "Not " + v; bad.classList.add("on"); clearTimeout(bad._t); bad._t = ctx.t(calm, 900);
      FX.solo(big, [[1, 0], [.45, -5], [1, 4], [.6, -2], [1, 0]].map(([o, x]) => ({ opacity: o, transform: `translateX(${x}px)` })), { duration: 300 });
    };
    // the end: the number runs up through the seconds and stops at your time
    const spin = t => {
      const N = FX.ok() ? 12 : 1; clearTimeout(big._t); count.classList.remove("lit"); count.classList.add("all"); if (t >= 100) count.classList.add("long"); $("small", count).textContent = "Time";
      const step = k => { big.innerHTML = `${(t * k / N).toFixed(1)}<small>sec</small>`; if (k < N) ctx.t(() => step(k + 1), 42); }; step(1);
    };
    roll(); say();
    hg.onclick = e => {
      const b = e.target.closest("[data-n]"); if (!b) return; const v = +b.dataset.n; if (v < next) return; // already found: a double tap is not a mistake
      if (v !== next) { // it stays lit
        wrong++; SFX.p("schulte.no"); play(b, "bad", 620);
        not(v);
        const nb = $(`[data-n="${next}"]`, hg); if (nb && wrong >= 3) { wrong = 0; play(nb, "want", 800); FX.ring(nb, "#1FAA69", 1.5, 520); } return;
      }
      if (next === 1) { start = performance.now(); ctx.iv(() => { if (next <= 25) say(); }, 100); }
      wrong = 0; SFX.p("schulte.hit", next); b.classList.remove("bad", "want"); b.classList.add("done"); if (next === 25) b.classList.add("last"); next++; roll();
      if (next > 25) { // the time is taken now; the wave and the big number only play it out
        const t = Math.round((performance.now() - start) / 100) / 10; say(); hs.dataset.clock = t.toFixed(1) + "\u2009s"; SFX.p("schulte.done");
        const all = [...hg.children], at = all.indexOf(b); all.forEach((x, i) => x.style.setProperty("--w", Math.hypot(i % 5 - at % 5, (i / 5 | 0) - (at / 5 | 0)).toFixed(2)));
        spin(t); hg.classList.add("full"); ctx.t(() => ctx.done(t), FX.ok() ? 690 : 0);
      } else say();
    };
  }
});

