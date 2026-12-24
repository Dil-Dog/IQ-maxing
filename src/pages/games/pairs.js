/* ABOUT THIS FILE
   Pairs: match the cards.
*/
/* ---------- Pairs ---------- */
@include pages/games/card-faces.js
// the back of a card: a pale metal rim round a dark enamel field, on it one planet of foil dots with a small dot of the accent color at its middle. The planet is a stencil
// (--planet; the small cards of 6×6 have fewer, larger dots); every back is the same picture: themes/lab/screens/pairs-look.css
const cardBack = `<i class="foil"></i><i class="core"></i>`;
const cardPlanet = () => cardPlanet.made = cardPlanet.made || [[9, 7], [6, 10]].map(([rows, big]) => {
  let d = ""; // rows of dots round a ball seen from the front: they crowd and shrink toward its rim
  for (let r = 0; r < rows; r++) {
    const a = (r + .5) / rows * Math.PI, y = -Math.cos(a), w = Math.sin(a), n = Math.max(3, Math.round(w * rows * 2));
    for (let k = 0; k < n; k++) { const b = (k + (r % 2 ? .5 : 0)) / n * 2 * Math.PI, x = w * Math.sin(b), z = w * Math.cos(b); if (z > .12 && Math.hypot(x, y) > .2) d += `<path d="M${(50 + x * 45).toFixed(1)} ${(50 + y * 45).toFixed(1)}h0" stroke-width="${(big * (.4 + .6 * z)).toFixed(1)}"/>`; }
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#000" stroke-linecap="round">${d}</svg>`)}")`;
});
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
    stage.style.setProperty("--planet", cardPlanet()[N > 16 ? 1 : 0]); const pg = $("#pg", stage), ps = $("#ps", stage);
    const face = i => cardFace(kinds[deck[i]].s, kinds[deck[i]].c), caught = [], /* the pile of pairs won. Its colors need names of their own: a hidden pile must not take the cards' */ cue = makeCue(ps), tray = () => { cue(found === N / 2 ? "all found" : "pairs found", `${found} of ${N / 2}`, found === N / 2 ? "good" : ""); cue.foot("caught", N / 2, k => caught[k] === undefined ? "" : ["on", `<span>${cardFace(kinds[caught[k]].s, kinds[caught[k]].c).replace(/\bha(?=\d)|(?<=url\(#)ha/g, "hc")}</span>`]); }; tray();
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

