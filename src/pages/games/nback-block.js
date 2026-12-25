/* ABOUT THIS FILE
   N-Back's object: one thick block of frosted glass. Its top face is the board and shows the square of now; under it lie the layers of the turns before, one for each step you must keep in mind, always blank:
   every new square presses them one lower. The lowest has the name, "2 ago": it is the one to compare with.
   answer(): your square answers at once, in its own place (a check, or a cross and "Now"); the layer of then lights up and its square shines up through the glass into the board. A match: it comes up under your
   square, and the whole block turns green, down to the lowest layer. No match: it shines in another place, "2 ago", for at most a second (longer than the test shows a square would make remembering easier).
   miss(): the same for a match that was not called, its square outlined in green (only when n-back.js leaves room for it).
   end(): the round is over: the layers close to one block, and in the row of lamps only what counts stays lit. land(): when the block goes into the result dial (results-handover.js), those lamps fly after it and
   stand round it as one ring of equal parts: green = caught, open = missed, red = a false alarm. So the green parts are the percentage, just before the dial draws it.
   Looks: themes/lab/screens/nback-block.css. Used by n-back.js.
*/
@include pages/games/nback-ring.js
const NbObj = {
  cells: (cls = "") => `<div class="nbg ${cls}">${"<i></i>".repeat(9)}</div>`,
  html(n) {
    const layer = k => `<div class="nbl off${k === n ? " far" : ""}${k > n ? " gone" : ""}" style="--k:${Math.min(k, n)};--f:${k >= n ? 1 : 0};--g:${k > n ? 1 : 0}">${k === n ? `<b>${n} ago</b>` : ""}</div>`;
    return `<div class="nbdepth" style="--n:${n}">${Array.from({ length: n + 1 }, (_, i) => layer(n + 1 - i)).join("")}<div class="nbp front">${this.cells("live")}</div></div>`;
  },
  make(box, n, ctx) {
    const front = $(".front", box), cells = $$(".live i", box), under = $$(".nbl", box).reverse(), far = under[n - 1], EASE = "cubic-bezier(.35,.05,.2,1)";
    const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, TICK = svg("M5 12.8l4.6 4.7L19.4 7"), CROSS = svg("M7 7l10 10M17 7L7 17"); let run = 0, parts = [];
    const at = el => { const t = getComputedStyle(el).transform; return t === "none" ? "none" : t; };
    const clear = () => { run++; box.classList.remove("met", "apart", "asked"); cells.forEach(c => { c.classList.remove("ok", "now", "old", "same"); c.innerHTML = ""; }); };
    return {
      clear,
      dark() { cells.forEach(c => c.classList.remove("lit")); },
      // turn i begins with this square. The layers move under the board: nothing passes over the square
      turn(i, sq) {
        cells.forEach((c, k) => c.classList.toggle("lit", k === sq)); FX.ring(cells[sq], "var(--red)", 1.35, 600);
        const from = [front, ...under].map(at), o = { duration: 280, easing: EASE };
        under.forEach((p, k) => { p.classList.toggle("off", k >= i); if (k < i && (k < n || i > n)) FX.solo(p, [{ transform: from[k], opacity: 1 }, { transform: from[k + 1], opacity: k === n ? 0 : 1 }], o); });
      },
      // now, old: the two squares; left: how long this turn still lasts (ms); done: called when they go out
      answer(now, old, left, done) {
        clear(); const me = ++run, hit = now === old, a = cells[now], b = cells[old], up = far.getBoundingClientRect().bottom - front.getBoundingClientRect().bottom;
        a.classList.add(hit ? "ok" : "now"); a.innerHTML = hit ? TICK : `${CROSS}<em>Now</em>`; box.classList.add("asked");
        const ray = document.createElement("u"); b.prepend(ray); if (!hit) { b.classList.add("old"); ray.innerHTML = `<em>${n} ago</em>`; }
        // from its layer up to the face: small and far away, then whole
        FX.a(ray, [{ transform: `translateY(${up}px) scale(.5)`, opacity: 0 }, { opacity: hit ? .45 : .7, offset: .4 }, { transform: "none", opacity: hit ? .3 : 1 }], { duration: 240, easing: "cubic-bezier(.4,0,.3,1)" });
        const land = () => { if (me !== run) return; box.classList.add(hit ? "met" : "apart"); if (hit) { ray.remove(); FX.a(a, [{ transform: "scale(.94)" }, { transform: "scale(1.1)", offset: .45 }, { transform: "none" }], { duration: 260 }); } };
        FX.ok() ? ctx.t(land, 220) : land();
        ctx.t(() => { if (me !== run) return; clear(); done(); }, Math.max(0, Math.min(hit ? 900 : 1000, left - 60)));
      },
      miss(now, left, done) {
        clear(); const me = ++run, a = cells[now], up = far.getBoundingClientRect().bottom - front.getBoundingClientRect().bottom, ray = document.createElement("u");
        a.classList.add("same"); a.append(ray); box.classList.add("asked"); a.insertAdjacentHTML("beforeend", "<em>Same<br>square</em>");
        FX.a(ray, [{ transform: `translateY(${up}px) scale(.5)`, opacity: 0 }, { opacity: .9, offset: .5 }, { transform: "none", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.4,0,.3,1)" }); ray.style.opacity = 0;
        ctx.t(() => { if (me !== run) return; clear(); done(); }, Math.max(0, left - 60));
      },
      // all: the matches of the round. How long it takes, in ms. (The round is saved already: ctx has stopped its clocks)
      end(all) {
        clear(); under.forEach(p => FX.a(p, [{ transform: at(p) }, { transform: "none" }], { duration: 260, easing: EASE, fill: "forwards" }));
        const lamps = [...$(".rlamps", box.closest(".stage")).children].map((e, i) => ({ e, i, m: all.find(m => m.i === i) }));
        parts = lamps.filter(l => l.m || l.e.className === "no").map(l => ({ e: l.e, c: !l.m ? "no" : l.m.got ? "ok" : "gap" })); const rank = { ok: 0, gap: 1, no: 2 }; parts.sort((a, b) => rank[a.c] - rank[b.c]);
        lamps.forEach(l => l.e.classList.toggle("quiet", !parts.some(p => p.e === l.e))); parts.forEach(p => { p.e.classList.add("part", p.c); p.r = p.e.getBoundingClientRect(); });
        return 700;
      },
      // dial: the result's ring; when: the block stands in it after so many ms
      land(dial, when) { NbRing(dial, parts, when); }
    };
  }
};
