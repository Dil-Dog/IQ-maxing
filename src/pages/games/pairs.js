/* ABOUT THIS FILE
   Pairs: match the cards.
*/
/* ---------- Pairs ---------- */
// the back of a card: a planet of dots in a thin frame, as on Today, with one dot in the accent color
const cardBack = (() => {
  const sizes = ["", "", ""];
  for (let i = 0; i < 150; i++) {
    const y = 1 - (i + .5) / 75, r = Math.sqrt(1 - y * y), lo = i * 2.39996, x = r * Math.sin(lo), z = r * Math.cos(lo), land = Math.sin(lo * 2 + .6) * Math.cos(Math.asin(y) * 3) > .2;
    if (z > .08 && x * x + y * y > .05) sizes[z < .4 ? 0 : land ? 2 : 1] += `M${(45 + x * 31).toFixed(1)} ${(60 + y * 31).toFixed(1)}h0`;
  }
  return `<svg viewBox="0 0 90 120" aria-hidden="true"><rect x="6.5" y="6.5" width="77" height="107" rx="5"/>${sizes.map((d, k) => `<path d="${d}" stroke-width="${[1.6, 2.4, 3.8][k]}"/>`).join("")}<circle cx="45" cy="60" r="4.5"/></svg>`;
})();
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
    const count = () => `<b>${moves} move${moves === 1 ? "" : "s"}</b><span class="cq"> · ${found} of ${N / 2} pairs</span>`;
    stage.innerHTML = `<div class="status" id="ps"><b>0 moves</b><span class="cq"> · 0 of ${N / 2} pairs</span></div><div class="pairs" id="pg" style="grid-template-columns:repeat(${side},1fr);width:min(92vw,${side * 82}px)"></div>`;
    const pg = $("#pg", stage), ps = $("#ps", stage);
    // a face is an enamel badge: its rim catches the light above and falls into shade below, with its own side under it. A small one in two corners
    const at = (k, c, r = 42, y = 50) => shape(kinds[k].s, 50, y, r, c, true), mix = (c, p, t) => `color-mix(in srgb,${c} ${p}%,${t})`;
    const badge = k => { const c = COLORS[kinds[k].c]; return at(k, mix(c, 52, "#000"), 42, 55) + at(k, mix(c, 70, "#fff")) + `<svg y="50" width="100" height="50" viewBox="0 50 100 50">${at(k, mix(c, 72, "#000"))}</svg>` + at(k, c, 34); };
    const draw = k => `<svg viewBox="0 0 100 104">${badge(k)}</svg>`, pip = (k, tf) => `<g class="pip" transform="${tf}">${at(k, COLORS[kinds[k].c])}</g>`;
    const face = i => `<svg viewBox="0 0 90 126">${pip(deck[i], "translate(6 6) scale(.15)")}${pip(deck[i], "translate(84 120) rotate(180) scale(.15)")}<g transform="translate(13 30) scale(.64)">${badge(deck[i])}</g></svg>`, caught = [], cue = makeCue(ps), tray = () => { cue(found === N / 2 ? "All pairs found" : "Pairs found", found, found === N / 2 ? "good" : ""); cue.foot("caught", N / 2, k => caught[k] === undefined ? "" : ["on", draw(caught[k])]); }; tray();
    pg.innerHTML = deck.map((_, i) => `<button data-i="${i}" aria-label="card ${i + 1}"><span class="in"><span class="bk">${cardBack}</span><span class="fr">${face(i)}</span></span></button>`).join("");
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
        if (deck[a] === deck[c]) { state[a] = state[c] = 1; found++; open = []; caught.push(deck[a]); ctx.t(tray, 300); ctx.t(() => { els[a].classList.add("got"); els[c].classList.add("got"); SFX.p("pairs.match"); [a, c].forEach(k => { FX.solo(els[k], [{ transform: "none" }, { transform: "translateY(-8px)", offset: 0.4 }, { transform: "none" }], { duration: 260 }); FX.a(els[k].querySelector(".fr"), FX.tint(FX.GOOD, 0.34), { duration: 280 }); }); }, 300); ps.innerHTML = count(); if (found === N / 2) { ctx.t(() => SFX.p("pairs.win"), 380); ctx.t(() => FX.wave(els, els[c], 30, [{ transform: "none" }, { transform: "translateY(-8px)", offset: 0.4 }, { transform: "none" }], { duration: 260 }), 480); ctx.t(() => ctx.done(moves), 1000); } }
        else { lock = true; lockAt = performance.now(); ctx.t(() => { SFX.p("pairs.miss"); FX.shake(els[a]); FX.shake(els[c]); }, 520); const fb = flipBack = () => { if (flipBack !== fb) return; SFX.p("pairs.flipback"); [a, c].forEach(k => els[k].classList.remove("up")); open = []; lock = false; flipBack = null; }; ctx.t(fb, 1000); }
      }
    };
  }
});

