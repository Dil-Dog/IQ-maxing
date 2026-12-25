/* ABOUT THIS FILE
   N-Back's object: glass plates that stand one behind the other. The front one shows the square of now; behind it stands one plate for each turn you must keep in mind, each smaller and higher,
   always blank. At the start of every turn each plate goes back one place, the same way after every square, so the farthest plate is always the one to compare with.
   answer(): that plate comes out of the depth and lands on the front one. A match: the two squares become one green square. No match: they stand in two places, "2 ago" and "Now", for at most a second
   (longer than the test shows a square would make remembering easier). A missed match: the two plates that were the same get a green edge, still blank: where the square was is not told,
   it could give away the next answer. Looks: themes/lab/screens/nback-glass.css. Used by n-back.js.
*/
const NbObj = {
  cells: (cls = "") => `<div class="nbg ${cls}">${"<i></i>".repeat(9)}</div>`,
  // where plate k stands (0 = in front): how far up in the free height, and how wide. The last step (--lh) is always high enough for its name
  place(k, n) {
    const up = Math.min(1, k / Math.max(1, n - 1)), thin = [0, .13, .22, .27, .3][Math.min(4, n)];
    return `--up:${up.toFixed(3)};--ex:${k < n ? 0 : k === n ? 1 : 1.25};--sc:${(1 - thin * Math.pow(Math.min(k, n + .4) / n, .85)).toFixed(3)}`;
  },
  html(n) {
    const plate = k => `<div class="nbp off${k === n ? " far" : ""}${k > n ? " gone" : ""}" data-k="${k}" style="${this.place(k, n)}">${n < 3 ? this.cells() : ""}${k === n ? `<b>${n} ago</b>` : ""}</div>`;
    return `<div class="nbdepth" style="--n:${n}">${Array.from({ length: n + 1 }, (_, i) => plate(n + 1 - i)).join("")}<div class="nbp front">${this.cells("live")}</div></div>`;
  },
  make(box, n, ctx) {
    const front = $(".front", box), cells = $$(".live i", box), back = $$(".nbp:not(.front)", box).reverse(), far = back[n - 1], gone = back[n], EASE = "cubic-bezier(.35,.05,.2,1)";
    const TICK = `<svg viewBox="0 0 24 24"><path d="M5 12.8l4.6 4.7L19.4 7"/></svg>`; let fly = null, run = 0;
    const at = el => { const t = getComputedStyle(el).transform; return t === "none" ? "none" : t; };
    const clear = () => {
      run++; if (fly) { fly.remove(); fly = null; } far.classList.remove("out"); box.classList.remove("met", "apart");
      cells.forEach(c => { c.classList.remove("ok", "now"); c.innerHTML = ""; });
    };
    return {
      clear,
      dark() { cells.forEach(c => c.classList.remove("lit")); },
      // turn i begins with this square. missed: the turn before was a match and Match was not pressed
      turn(i, sq, missed) {
        cells.forEach((c, k) => c.classList.toggle("lit", k === sq)); FX.ring(cells[sq], "var(--red)", 1.35, 600);
        const from = [front, ...back].map(at), o = { duration: 300, easing: EASE };
        back.forEach((p, k) => { p.classList.toggle("off", k >= i); p.classList.remove("same"); if (k < i && k < n) FX.solo(p, [{ transform: from[k], opacity: k ? 1 : .2 }, { transform: from[k + 1], opacity: 1 }], o); });
        if (i <= n) return;
        if (missed) { const me = ++run; gone.classList.add("same"); back[0].classList.add("same"); ctx.t(() => { if (me === run) [gone, back[0]].forEach(p => p.classList.remove("same")); }, 1050); }
        else FX.solo(gone, [{ transform: from[n], opacity: .9 }, { transform: from[n + 1], opacity: 0 }], o);
      },
      // now, old: the two squares; left: how long this turn still lasts (ms); done: called when a match goes out
      answer(now, old, left, done) {
        clear(); [gone, back[0]].forEach(p => p.classList.remove("same")); const me = ++run, hit = now === old, a = cells[now];
        fly = document.createElement("div"); fly.className = "nbp fly"; fly.innerHTML = NbObj.cells(); const sq = $$(".nbg i", fly)[old];
        sq.className = "old"; if (!hit) sq.innerHTML = `<em>${n} ago</em>`; front.parentNode.appendChild(fly); far.classList.add("out");
        a.classList.add(hit ? "ok" : "now"); a.innerHTML = hit ? TICK : "<em>Now</em>"; box.classList.add(hit ? "met" : "apart");
        const start = at(far); // the green square stands at once; the one from the depth flies into it
        FX.a(fly, [{ transform: start }, { transform: "none" }], { duration: hit ? 280 : 220, easing: "cubic-bezier(.45,0,.25,1)" });
        if (hit) { FX.a(sq, [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 340 }); FX.a(a, [{ transform: "scale(.9)" }, { transform: "scale(1)", offset: .3 }, { transform: "scale(1)", offset: .55 }, { transform: "scale(1.12)", offset: .75 }, { transform: "none" }], { duration: 480 }); if (FX.ok()) ctx.t(() => { if (me === run) FX.ring(a, "#37C586", 1.7, 460); }, 270); }
        ctx.t(() => { if (me !== run) return; clear(); if (hit) done(); }, Math.max(0, Math.min(hit ? 900 : 1000, left - 60)));
      }
    };
  }
};
