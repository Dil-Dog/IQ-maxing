/* ABOUT THIS FILE
   N-Back's object: one thick block of frosted glass. Its top face is the board and shows the square of now; under it lie the layers of the turns before, one for each step you must keep in mind, always blank:
   every new square presses them one lower. The lowest has the name, "2 ago": it is the one to compare with; the name (.nbago) stands still while the layers move behind it.
   answer(): your square answers at once, in its own place (a check, or a cross and "Now"); the layer of then lights up and its square shines up through the glass into the board. A match: it comes up under your
   square, and the rim of the board turns green. No match: it shines in another place, "2 ago", for at most a second (longer than the test shows a square would make remembering easier).
   miss(): the same for a match that was not called, its square outlined in green (only when n-back.js leaves room for it).
   turn(): the lowest layer leaves the block. missed(): it was the same square and nobody said so: once the next light is out, the lowest layer, the one to compare with, turns over like a sign: its red back says it, then it turns back (nback-miss.css). waited(): right not to press, a small white check in the row.
   end(): the round is over: the layers close, the nine windows become one dark hall with a lantern for each match, whose nine panes are the nine squares (nback-room.js). dusk(): the dark room fades with the scene instead of going white in one step (nback-ring.js). land(): when it goes into the result
   dial (results-handover.js), the dial's ring of caught, missed and false alarms fills part by part (nback-ring.js). .nbspill: the light of the lamp (or of a match) on the frames round it.
   Looks: themes/lab/screens/nback-block.css. Used by n-back.js.
*/
@include pages/games/nback-ring.js
@include pages/games/nback-lantern.js
@include pages/games/nback-room.js
const NbObj = {
  cells: (cls = "") => `<div class="nbg ${cls}">${"<i></i>".repeat(9)}</div>`,
  html(n) {
    const layer = k => `<div class="nbl off${k === n ? " far" : ""}${k > n ? " gone" : ""}" style="--k:${Math.min(k, n)};--nbf:${k >= n ? 1 : 0};--g:${k > n ? 1 : 0}"></div>`;
    return `<div class="nbdepth" style="--n:${n}">${Array.from({ length: n + 1 }, (_, i) => layer(n + 1 - i)).join("")}<b class="nbago">${n} ago</b><div class="nbp front"><u class="nbspill"></u>${this.cells("live")}</div></div>`;
  },
  make(box, n, ctx) {
    const front = $(".front", box), cells = $$(".live i", box), under = $$(".nbl", box).reverse(), row = () => $(".rlamps", box.closest(".stage")), far = under[n - 1], EASE = "cubic-bezier(.35,.05,.2,1)";
    const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, TICK = svg("M5 12.8l4.6 4.7L19.4 7"), CROSS = svg("M7 7l10 10M17 7L7 17"); let run = 0;
    const at = el => { const t = getComputedStyle(el).transform; return t === "none" ? "none" : t; };
    const spill = $(".nbspill", box), shine = k => { spill.style.setProperty("--x", (k % 3 + .5) / 3 * 100 + "%"); spill.style.setProperty("--y", (Math.floor(k / 3) + .5) / 3 * 100 + "%"); };
    const clear = () => { run++; $$(".nbover", box).forEach(e => e.remove()); $$(".fxring").forEach(e => e.remove()); /* the ripple of the square goes with the tap */ box.classList.remove("met", "apart", "asked"); cells.forEach(c => { c.classList.remove("ok", "now", "old", "same"); c.innerHTML = ""; }); };
    return {
      clear,
      dark() { spill.classList.remove("on"); cells.forEach(c => c.classList.remove("lit")); },
      // turn i begins with this square. The layers move under the board: nothing passes over the square
      turn(i, sq) {
        // the row of lamps starts every turn at rest: what a lamp says is its class, never the end of a movement that a phone may have stopped half way
        [...row().children].forEach(e => { e.getAnimations().forEach(a => a.cancel()); });
        cells.forEach((c, k) => c.classList.toggle("lit", k === sq)); shine(sq); spill.classList.add("on"); FX.ring(cells[sq], "var(--nbglow)", 1.35, 600);
        const from = [front, ...under].map(at), o = { duration: 280, easing: EASE };
        under.forEach((p, k) => { p.classList.toggle("off", k >= i); if (k < i && (k < n || i > n)) FX.solo(p, [{ transform: from[k], opacity: 1 }, { transform: from[k + 1], opacity: k === n ? 0 : 1 }].map(f => k === n ? { ...f, visibility: "visible" } : f), o); });
      },
      missed(ms) {
        const e = document.createElement("div"), turn = { duration: 200, easing: "cubic-bezier(.45,0,.2,1)" }; e.className = "nbover"; e.innerHTML = `<div><i>${n} ago</i><b>Missed a match</b></div>`; front.before(e);
        FX.a(e.firstChild, [{ transform: "rotateX(-180deg)" }, { transform: "none" }], turn);
        ctx.t(() => { const a = e.isConnected && FX.a(e.firstChild, [{ transform: "none" }, { transform: "rotateX(180deg)" }], { ...turn, fill: "forwards" }); ctx.t(() => e.remove(), a ? turn.duration : 0); }, ms - turn.duration);
      },
      // it was no match and the player waited: its lamp turns into a small white check
      waited(k) { FX.a(row().children[k], [{ transform: "scale(.4)" }, { transform: "scale(1.45)", offset: .5 }, { transform: "none" }], { duration: 260 }); },
      // now, old: the two squares; left: how long this turn still lasts (ms); done: called when they go out
      answer(now, old, left, done) {
        clear(); const me = ++run, hit = now === old, a = cells[now], b = cells[old], up = far.getBoundingClientRect().bottom - front.getBoundingClientRect().bottom;
        a.classList.add(hit ? "ok" : "now"); a.innerHTML = hit ? TICK : `${CROSS}<em>Now</em>`; box.classList.add("asked");
        const ray = document.createElement("u"); b.prepend(ray); if (!hit) { b.classList.add("old"); ray.innerHTML = `<em>${n} ago</em>`; }
        // from its layer up to the face: small and far away, then whole
        FX.a(ray, [{ transform: `translateY(${up}px) scale(.5)`, opacity: 0 }, { opacity: hit ? .45 : .7, offset: .4 }, { transform: "none", opacity: hit ? .3 : 1 }], { duration: 240, easing: "cubic-bezier(.4,0,.3,1)" });
        const land = () => { if (me !== run) return; box.classList.add(hit ? "met" : "apart"); if (hit) { shine(now); ray.remove(); FX.a(a, [{ transform: "scale(.94)" }, { transform: "scale(1.1)", offset: .45 }, { transform: "none" }], { duration: 260 }); } };
        FX.ok() ? ctx.t(land, 220) : land();
        ctx.t(() => { if (me !== run) return; clear(); done(); }, Math.max(0, Math.min(hit ? 900 : 1000, left - 60)));
      },
      miss(now, left, done) {
        clear(); const me = ++run, a = cells[now], up = far.getBoundingClientRect().bottom - front.getBoundingClientRect().bottom, ray = document.createElement("u");
        a.classList.add("same"); a.append(ray); box.classList.add("asked"); a.insertAdjacentHTML("beforeend", "<em>Same<br>square</em>");
        FX.a(ray, [{ transform: `translateY(${up}px) scale(.5)`, opacity: 0 }, { opacity: .9, offset: .5 }, { transform: "none", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.4,0,.3,1)" }); ray.style.opacity = 0;
        ctx.t(() => { if (me !== run) return; clear(); done(); }, Math.max(0, left - 60));
      },
      // all: the matches of the round, slips: the false alarms. How long it takes, in ms. (The round is saved already: ctx has stopped its clocks)
      end(all, slips) {
        clear(); $(".nbago", box).style.opacity = 0; under.forEach(p => FX.a(p, [{ transform: at(p) }, { transform: "none" }], { duration: 260, easing: EASE, fill: "forwards" }));
        [...row().children].forEach((e, i) => { e.getAnimations().forEach(a => a.cancel()); const m = all.find(m => m.i === i), c = m ? m.got ? "ok" : "gap" : e.className === "no" && "no"; c ? e.classList.add("part", c) : e.classList.add("quiet"); });
        const took = nbRoom(front, all, slips);
        // what came in stands after its time, also when the phone stopped the movement half way: nothing of the end hangs on a finished animation
        const settle = (ms, from, to) => setTimeout(() => box.getAnimations({ subtree: true }).forEach(a => { const e = a.effect.getComputedTiming().endTime; if (e >= from && e <= to) a.finish(); }), ms);
        settle(230, 0, 200); settle(820, 400, 800); settle(took - 350, 0, 1e5);
        return took;
      },
      // dial: the result's ring; when: the block stands in it after so many ms
      land(dial, when) { nbRingIn(dial, when); },
      dusk() { nbDusk(box.closest(".gwrap")); }
    };
  }
};
