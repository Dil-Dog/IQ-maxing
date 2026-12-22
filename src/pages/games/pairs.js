/* ABOUT THIS FILE
   Pairs: match the cards.
*/
/* ---------- Pairs ---------- */
G({
  id: "pairs", name: "Pairs", cat: "memory", dir: "lo",
  blurb: "Flip two cards at a time and find every matching pair in as few moves as you can.",
  how: "Tap two cards. Matches stay face up.",
  modes: [{ k: "16", label: "4×4" }, { k: "36", label: "6×6" }],
  fmt: s => s + " moves", statLabel: "Fewest moves",
  mount(stage, ctx) {
    const N = +ctx.mode, side = Math.sqrt(N);
    const SH = ["circle", "square", "triangle", "diamond", "hexagon", "star"];
    const kinds = shuffle(SH.flatMap(s => [0, 1, 2].map(c => ({ s, c })))).slice(0, N / 2);
    const deck = shuffle(kinds.flatMap((k, i) => [i, i]));
    const state = deck.map(() => 0); let open = [], moves = 0, found = 0, lock = false, flipBack = null, lockAt = 0;
    const count = () => `<b>${moves} move${moves === 1 ? "" : "s"}</b> · ${found} of ${N / 2} pairs`;
    stage.innerHTML = `<div class="status" id="ps"><b>0 moves</b> · 0 of ${N / 2} pairs</div><div class="pairs" id="pg" style="grid-template-columns:repeat(${side},1fr);width:min(92vw,${side * 82}px)"></div>`;
    const pg = $("#pg", stage), ps = $("#ps", stage);
    const face = i => `<svg viewBox="0 0 100 100">${shape(kinds[deck[i]].s, 50, 50, 34, COLORS[kinds[deck[i]].c], true)}</svg>`;
    pg.innerHTML = deck.map((_, i) => `<button data-i="${i}" aria-label="card ${i + 1}"><span class="in"><span class="bk"></span><span class="fr">${face(i)}</span></span></button>`).join("");
    const els = $$("button", pg);
    pg.onclick = e => {
      const b = e.target.closest("[data-i]"); if (!b) return; const i = +b.dataset.i;
      // two cards that don't match stay up for a moment: a double tap must not close them or pick one of them again
      if (lock) { if (flipBack && performance.now() - lockAt > 350 && !open.includes(i)) flipBack(); else return; }
      if (state[i] || open.includes(i)) return;
      open.push(i); SFX.p("pairs.flip"); b.classList.add("up");
      if (open.length === 2) {
        moves++; ps.innerHTML = count();
        const [a, c] = open;
        if (deck[a] === deck[c]) { state[a] = state[c] = 1; found++; open = []; ctx.t(() => { els[a].classList.add("got"); els[c].classList.add("got"); SFX.p("pairs.match"); FX.pop(els[a], 1.1); FX.pop(els[c], 1.1); FX.ring(els[a], "#1FAA69", 1.4); FX.ring(els[c], "#1FAA69", 1.4); }, 300); ps.innerHTML = count(); if (found === N / 2) { ctx.t(() => SFX.p("pairs.win"), 380); ctx.t(() => FX.wave(els, els[c], 35, [{ transform: "none" }, { transform: "translateY(-10px)", offset: 0.4 }, { transform: "none" }], { duration: 420 }), 380); ctx.t(() => ctx.done(moves), 1000); } }
        else { lock = true; lockAt = performance.now(); ctx.t(() => { SFX.p("pairs.miss"); FX.shake(els[a]); FX.shake(els[c]); }, 520); const fb = flipBack = () => { if (flipBack !== fb) return; SFX.p("pairs.flipback"); [a, c].forEach(k => els[k].classList.remove("up")); open = []; lock = false; flipBack = null; }; ctx.t(fb, 1000); }
      }
    };
  }
});

