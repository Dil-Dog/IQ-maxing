/* ABOUT THIS FILE
   Pairs: a cabinet of little doors. Behind every two of them stands the same object: open two at a time, a pair you find stays open. A round badge on the corner of a locker says what the two were: a green check for a pair, a red cross for none. The bar under the line above has a part for every pair (round-lamps.js).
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
    const state = deck.map(() => 0); let open = [], moves = 0, found = 0, seen = 0 /* pairs both of whose doors stand open */, lock = false, flipBack = null, lockAt = 0;
    const count = () => `<b>${moves} move${moves === 1 ? "" : "s"}</b> · <span class="rdr"><strong>${seen}</strong> of ${N / 2} pairs</span>`;
    stage.innerHTML = `<div class="status" id="ps">${count()}</div><div class="pairs" id="pg" style="grid-template-columns:repeat(${side},1fr);width:min(92vw,${side * 82}px)"></div>`;
    const pg = $("#pg", stage), ps = $("#ps", stage);
    const face = i => cardFace(kinds[deck[i]].s, kinds[deck[i]].c), cue = makeCue(ps), bar = roundLamps(stage, N / 2), tell = () => cue(seen === N / 2 ? "all found" : "pairs found", `${seen} of ${N / 2}`, seen === N / 2 ? "good" : ""); tell();
    pg.innerHTML = deck.map((_, i) => `<button data-i="${i}" aria-label="door ${i + 1}"><span class="in">${prDoor}<span class="fr">${face(i)}</span></span></button>`).join("");
    const els = $$("button", pg), things = $$(".fr svg", pg); // what stands behind each door
    const lift = [{ transform: "none" }, { transform: "translateY(-7%) scale(1.1)", offset: 0.4 }, { transform: "none" }], hop = [{ transform: "none" }, { transform: "translateY(-9px)", offset: 0.4 }, { transform: "none" }];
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
          state[a] = state[c] = 1; found++; open = []; ctx.t(() => { bar.set(seen++, true); ps.innerHTML = count(); tell(); }, 300);
          // the light comes on while the second door is still swinging, so it pours out of it; then both objects bounce and turn
          ctx.t(() => { SFX.p("pairs.match"); [a, c].forEach(k => els[k].classList.add("got")); }, 120);
          ctx.t(() => { [a, c].forEach(k => { FX.solo(things[k], lift, { duration: 460 }); cardTurn(things[k], kinds[deck[k]].s, kinds[deck[k]].c); }); }, 300);
          ctx.t(() => [a, c].forEach(k => els[k].classList.add("calm")), 1500); // done: its light goes down, so the closed doors lead
          // the last pair: every lamp in the cabinet comes on, and the objects hop, from the last door outward
          if (found === N / 2) { ctx.t(() => { SFX.p("pairs.win"); pg.classList.add("prall"); }, 380); ctx.t(() => FX.wave(things, things[c], 30, hop, { duration: 260 }), 480); ctx.t(() => ctx.done(moves), 1000); }
        }
        else { lock = true; lockAt = performance.now(); 
          // no pair: both lamps turn red while the second door still swings, both doors jerk; then they slam, and the whole cabinet shakes
          const two = [els[a], els[c]], fb = flipBack = () => {
            if (flipBack !== fb) return; SFX.p("pairs.flipback"); open = []; lock = false; flipBack = null;
            two.forEach(d => { d.classList.remove("up"); d.classList.add("slam"); ctx.t(() => d.classList.remove("slam", "prno", "prred"), 240); });
            FX.solo(pg, [0, 2, -2, 1.5, -1, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 200, delay: 100 });
          };
          ctx.t(() => { if (flipBack === fb) two.forEach(d => d.classList.add("prred")); }, 120);
          ctx.t(() => { if (flipBack !== fb) return; SFX.p("pairs.miss"); two.forEach(d => d.classList.add("prno")); FX.shake(things[a]); FX.shake(things[c]); }, 320); ctx.t(fb, 1000);
        }
      }
    };
  }
});

