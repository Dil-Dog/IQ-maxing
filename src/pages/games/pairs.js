/* ABOUT THIS FILE
   Pairs: a cabinet of little doors. Behind every two of them stands the same object: open two at a time, a pair you find stays open.
*/
/* ---------- Pairs ---------- */
@include pages/games/card-faces.js
// A cabinet: every door is the same door, whatever is behind it (themes/lab/screens/pairs-door.css); the cabinet itself: pairs-look.css
const prDoor = `<span class="bk"><i class="prpan"></i><i class="prknob"></i></span>`;
G({
  id: "pairs", name: "Pairs", cat: "memory", dir: "lo",
  blurb: "Open two doors at a time and find every matching pair in as few moves as you can.",
  how: "Tap two doors. Matches stay open.",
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
    const face = i => cardFace(kinds[deck[i]].s, kinds[deck[i]].c), cue = makeCue(ps), tell = () => cue(found === N / 2 ? "all found" : "pairs found", `${found} of ${N / 2}`, found === N / 2 ? "good" : ""); tell();
    pg.innerHTML = deck.map((_, i) => `<button data-i="${i}" aria-label="door ${i + 1}"><span class="in">${prDoor}<span class="fr">${face(i)}</span></span></button>`).join("");
    const els = $$("button", pg), things = $$(".fr svg", pg); // what stands behind each door
    const hop = [{ transform: "none" }, { transform: "translateY(-9px)", offset: 0.4 }, { transform: "none" }];
    pg.onclick = e => {
      const b = e.target.closest("[data-i]"); if (!b) return; const i = +b.dataset.i;
      // two doors that don't match stay open for a moment: a double tap must not shut them or pick one of them again
      if (lock) { if (flipBack && performance.now() - lockAt > 350 && !open.includes(i)) flipBack(); else return; }
      if (state[i] || open.includes(i)) return;
      open.push(i); SFX.p("pairs.flip"); b.classList.add("up");
      if (open.length === 2) {
        moves++; ps.innerHTML = count();
        const [a, c] = open;
        if (deck[a] === deck[c]) {
          state[a] = state[c] = 1; found++; open = []; ps.innerHTML = count(); ctx.t(tell, 300);
          ctx.t(() => { SFX.p("pairs.match"); [a, c].forEach(k => { els[k].classList.add("got"); FX.solo(things[k], hop, { duration: 260 }); FX.a(els[k].querySelector(".fr"), FX.tint(FX.GOOD, 0.34), { duration: 280 }); }); }, 300);
          // the last pair: every lamp in the cabinet comes on, and the objects hop, from the last door outward
          if (found === N / 2) { ctx.t(() => { SFX.p("pairs.win"); pg.classList.add("prall"); }, 380); ctx.t(() => FX.wave(things, things[c], 30, hop, { duration: 260 }), 480); ctx.t(() => ctx.done(moves), 1000); }
        }
        else { lock = true; lockAt = performance.now(); ctx.t(() => { SFX.p("pairs.miss"); FX.shake(things[a]); FX.shake(things[c]); }, 520); const fb = flipBack = () => { if (flipBack !== fb) return; SFX.p("pairs.flipback"); [a, c].forEach(k => els[k].classList.remove("up")); open = []; lock = false; flipBack = null; }; ctx.t(fb, 1000); }
      }
    };
  }
});

