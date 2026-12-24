/* ABOUT THIS FILE
   Pairs: match the cards.
*/
/* ---------- Pairs ---------- */
@include pages/games/card-faces.js
// the back of a card: two rings of light foil, one laid over the other; what they share is in the accent color. Round them the two circles go on as fine
// engraved lines to the edge of the card. Every back is the same picture under the same light, wherever it lies: themes/lab/screens/pairs-look.css
const prRings = r => `<circle cx="37" cy="40" r="${r}"/><circle cx="37" cy="71" r="${r}"/>`;
const cardBack = `<svg class="prmark" viewBox="0 0 74 111" aria-hidden="true"><g transform="rotate(35 37 55.500)"><g class="prfine">${[32, 40, 48, 56, 64, 72, 80].map(prRings).join("")}</g><g class="prplate">${prRings(24)}</g><path class="prdot" d="M18.700 55.500A24 24 0 0 1 55.300 55.500A24 24 0 0 1 18.700 55.500Z"/><g class="prlow" transform="translate(1 1.300)">${prRings(24)}</g><g class="prfoil">${prRings(24)}</g></g></svg>`;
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
    const count = () => `<b>${moves} move${moves === 1 ? "" : "s"}</b><span class="rdk"> · ${found} of ${N / 2} pairs</span>`;
    stage.innerHTML = `<div class="status" id="ps"><b>0 moves</b><span class="rdk"> · 0 of ${N / 2} pairs</span></div><div class="pairs" id="pg" style="grid-template-columns:repeat(${side},1fr);width:min(92vw,${side * 82}px)"></div>`;
    const pg = $("#pg", stage), ps = $("#ps", stage);
    const face = i => cardFace(kinds[deck[i]].s, kinds[deck[i]].c), caught = [], /* the pile of pairs won. Its colors need names of their own: a hidden pile must not take the cards' */ cue = makeCue(ps), tray = () => { cue(found === N / 2 ? "all found" : "pairs found", `${found} of ${N / 2}`, found === N / 2 ? "good" : ""); cue.foot("caught", N / 2, k => caught[k] === undefined ? "" : ["on", `<span>${cardFace(kinds[caught[k]].s, kinds[caught[k]].c).replace(/\bha(?=\d)|(?<=url\(#)ha/g, "hc")}</span>`]); }; tray();
    // the pair you won flies down from its card into the next seat of the tray
    const land = from => { const to = $$(".caught i.on>span", stage).pop(); if (!to || !to.offsetWidth) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); FX.a(to, [{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${(a.width / b.width).toFixed(2)})` }, { transform: "none" }], { duration: 290, easing: "cubic-bezier(.3,.7,.3,1)" }); };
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
        if (deck[a] === deck[c]) { state[a] = state[c] = 1; found++; open = []; caught.push(deck[a]); ctx.t(() => { tray(); land(els[c]); }, 300); ctx.t(() => { els[a].classList.add("got"); els[c].classList.add("got"); SFX.p("pairs.match"); [a, c].forEach(k => { FX.solo(els[k], [{ transform: "none" }, { transform: "translateY(-8px)", offset: 0.4 }, { transform: "none" }], { duration: 260 }); FX.a(els[k].querySelector(".fr"), FX.tint(FX.GOOD, 0.34), { duration: 280 }); }); }, 300); ps.innerHTML = count(); if (found === N / 2) { ctx.t(() => SFX.p("pairs.win"), 380); ctx.t(() => FX.wave(els, els[c], 30, [{ transform: "none" }, { transform: "translateY(-8px)", offset: 0.4 }, { transform: "none" }], { duration: 260 }), 480); ctx.t(() => ctx.done(moves), 1000); } }
        else { lock = true; lockAt = performance.now(); ctx.t(() => { SFX.p("pairs.miss"); FX.shake(els[a]); FX.shake(els[c]); }, 520); const fb = flipBack = () => { if (flipBack !== fb) return; SFX.p("pairs.flipback"); [a, c].forEach(k => els[k].classList.remove("up")); open = []; lock = false; flipBack = null; }; ctx.t(fb, 1000); }
      }
    };
  }
});

