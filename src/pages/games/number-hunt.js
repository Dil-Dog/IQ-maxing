/* ABOUT THIS FILE
   Number Hunt: the Schulte table. A board of 25 raised keys under a counter whose roller turns to the next number.
   A found key turns green, tips over and drops into the dark, a lid slides over its slot, and one tooth more lights in the ring round the counter (number-ring.js): 25 close it. The 25th key stays,
   green, and from it green slabs come up in one wave (--w: how far a slot is from it), while the roller spins up to your time (spin). Looks: number-sheet.css, number-roller.css; Greek: play-sheet.css.
*/
@include pages/games/number-ring.js
/* ---------- Number Hunt (Schulte table) ---------- */
G({
  id: "schulte", name: "Number Hunt", cat: "speed", dir: "lo",
  blurb: "Tap 1 to 25 in order as fast as you can. Keep your eyes centered to train peripheral vision.",
  how: "Find and tap each number in order. Timer starts on your first tap. After three wrong taps in a row, the next number is shown.",
  fmt: s => s.toFixed(1) + "s", statLabel: "Best time",
  mount(stage, ctx) {
    const nums = shuffle([...Array(25).keys()].map(x => x + 1)); let next = 1, start = 0, wrong = 0;
    // the counter: the number you want on a roller as wide as its window, two pins pointing at it. Under it the board: every number is a
    // key (drawn by CSS from data-n) that stands over a slot; the button's own text is for screen readers
    stage.innerHTML = `<div class="status" id="hs"></div>
<div class="hcount"><div class="hwin"><div class="hroll"><i></i><b></b><i></i></div><small>Find</small><u class="hpin"></u><u class="hpin r"></u></div></div>
<div class="hsheet" id="hg">${nums.map(x => `<button data-n="${x}" ><span>${x}</span></button>`).join("")}</div>`;
    const hs = $("#hs", stage), hg = $("#hg", stage), count = $(".hcount", stage), roller = $(".hroll", stage), tooth = numberRing(count), secs = () => ((start ? performance.now() - start : 0) / 1000).toFixed(1);
    const say = () => { hs.dataset.clock = secs() + "\u2009s"; hs.style.setProperty("--qp", (next - 1) / 25); hs.innerHTML = `<b>${next - 1} of 25</b>`; };
    // a class that plays an animation once: taken off, and put on again even when it was still there
    const play = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el["_" + cls]); el["_" + cls] = setTimeout(() => el.classList.remove(cls), ms); };
    const roll = () => {
      [next - 1 || "", next > 25 ? "All 25 found" : next, next < 25 ? next + 1 : ""].forEach((n, k) => roller.children[k].textContent = n);
      if (next === 1) return;
      FX.solo(roller, [{ transform: "translateY(33.33%)", easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "translateY(-2.5%)", offset: .62 }, { transform: "translateY(1%)", offset: .84 }, { transform: "none" }], { duration: 190 });
      play(count, "clack", 200);
    };
    // the end: the roller runs up through the seconds and stops at your time
    const spin = t => {
      const N = 8, rows = [25, ...[...Array(N)].map((_, k) => (t * (k + 1) / N).toFixed(1))], strip = document.createElement("div");
      strip.className = t < 100 ? "hspin" : "hspin long"; strip.innerHTML = rows.map((r, k) => `<b>${r}${k ? "<small>sec</small>" : ""}</b>`).join(""); count.classList.add("all"); $("small", count).textContent = "Time"; roller.after(strip); roller.remove();
      const end = `translateY(-${N * 100}%)`; strip.style.transform = end;
      FX.a(strip, [{ transform: "none", easing: "cubic-bezier(.45,.1,.3,1)" }, { transform: `translateY(-${N * 100 + 9}%)`, offset: .84, easing: "ease-out" }, { transform: end }], { duration: 620 });
    };
    roll(); say();
    hg.onclick = e => {
      const b = e.target.closest("[data-n]"); if (!b) return; const v = +b.dataset.n; if (v < next) return; // already found: a double tap is not a mistake
      if (v !== next) { // the key does not go down, and the roller jams
        wrong++; SFX.p("schulte.no"); play(b, "bad", 320);
        FX.solo(roller, [0, -7, 5, -4, 2, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 260, easing: "ease-out" });
        const nb = $(`[data-n="${next}"]`, hg); if (nb && wrong >= 3) { wrong = 0; play(nb, "want", 800); FX.ring(nb, "#1FAA69", 1.5, 520); } return;
      }
      if (next === 1) { start = performance.now(); ctx.iv(() => { if (next <= 25) say(); }, 100); }
      wrong = 0; SFX.p("schulte.hit", next); b.classList.remove("bad", "want"); b.classList.add("done"); if (next === 25) b.classList.add("last"); next++; roll(); tooth(next - 1);
      if (next > 25) { // the time is taken now; the wave and the roller only play it out
        const t = Math.round((performance.now() - start) / 100) / 10; say(); hs.dataset.clock = t.toFixed(1) + "\u2009s"; SFX.p("schulte.done");
        const all = [...hg.children], at = all.indexOf(b); all.forEach((x, i) => x.style.setProperty("--w", Math.hypot(i % 5 - at % 5, (i / 5 | 0) - (at / 5 | 0)).toFixed(2)));
        spin(t); hg.classList.add("full"); ctx.t(() => ctx.done(t), FX.ok() ? 690 : 0);
      } else say();
    };
  }
});

