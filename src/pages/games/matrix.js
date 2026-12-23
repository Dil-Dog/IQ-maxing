/* ABOUT THIS FILE
   Matrix: abstract reasoning puzzles.
*/
/* ---------- Matrix (abstract reasoning) ---------- */
G({
  id: "matrix", name: "Matrix", cat: "reasoning", dir: "hi",
  blurb: "Find the rule running through a 3×3 grid of shapes and pick the missing tile. Gets harder as you go.",
  how: "Each row follows the same rules for shape, count, color and fill. 12 questions.",
  fmt: s => s + "/12", statLabel: "Best score",
  mount(stage, ctx) {
    const SH = ["circle", "square", "triangle", "diamond", "hexagon", "star"];
    let qi = 0, right = 0, locked = false;
    stage.innerHTML = `<div class="status" id="xs"></div><div class="mx" id="xm"></div><div class="opts" id="xo"></div><div class="say" id="xe" aria-live="polite"></div>`;
    const xs = $("#xs", stage), xm = $("#xm", stage), xo = $("#xo", stage), xe = $("#xe", stage);
    function tile(t) {
      const n = t.count, r = [26, 18, 11.5][n - 1];
      // the same clear space between any two shapes: each is measured by how wide it is drawn, its outline included
      const wide = { circle: 1.84, square: 1.64, triangle: 1.87, diamond: 2.1, hexagon: 1.96, star: 2 }[t.shape] * r + (t.fill ? 2 : Math.max(4, r * 0.27));
      const step = wide + [0, 10, 7][n - 1], at = i => 50 + (i - (n - 1) / 2) * step;
      return `<svg viewBox="0 0 100 100">${Array.from({ length: n }, (_, i) => shape(t.shape, at(i), 50, r, COLORS[t.color], t.fill)).join("")}</svg>`;
    }
    function make(level) {
      const attrs = ["shape", "count", "color", "fill"];
      const vals = { shape: shuffle(SH.slice()).slice(0, 3), count: [1, 2, 3], color: shuffle([0, 1, 2]), fill: [true, false] };
      const nVary = Math.min(4, 1 + Math.floor(level / 3));
      const vary = shuffle(attrs.slice()).slice(0, nVary);
      const rule = {}, grid = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => ({})));
      for (const a of attrs) {
        let kind;
        if (a === "fill") kind = vary.includes(a) ? "alt" : "const";
        else if (vary.includes(a)) kind = a === "count" && Math.random() < 0.4 ? "prog" : "latin";
        else kind = Math.random() < 0.5 ? "const" : "row";
        const v = a === "count" ? vals.count : a === "fill" ? vals.fill : vals[a];
        const s = rnd(1, 2), cv = a === "color" ? 0 : pick(v), rv = a === "count" ? shuffle([1, 2, 3]) : shuffle(v.slice());
        const pr = Math.random() < 0.5 ? [1, 2, 3] : [3, 2, 1];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
          let x;
          if (kind === "const") x = cv;
          else if (kind === "row") x = rv[r];
          else if (kind === "latin") x = v[(c + r * s) % 3];
          else if (kind === "prog") x = pr[c];
          else x = (r + c) % 2 === 0 ? vals.fill[0] : vals.fill[1];
          grid[r][c][a] = x;
        }
        rule[a] = kind;
      }
      const ans = grid[2][2];
      // the six options: every mix of three values of one property and two of another. Each value turns up equally often,
      // so the options alone give nothing away (until v174 the answer was always the one most like the others).
      const real = k => attrs.filter(a => k.includes(rule[a])), use = shuffle(real(["latin", "prog", "alt"])).concat(shuffle(real(["row"])), shuffle(real(["const"])));
      const A = use.find(a => a !== "fill"), B = use.find(a => a !== A);
      const others = (a, n) => a === "fill" ? [!ans.fill] : shuffle((a === "shape" ? vals.shape : a === "count" ? [1, 2, 3] : [0, 1, 2]).filter(x => x !== ans[a])).slice(0, n);
      const xs3 = [ans[A], ...others(A, 2)], ys2 = [ans[B], ...others(B, 1)], opts = [];
      for (const x of xs3) for (const y of ys2) opts.push(x === ans[A] && y === ans[B] ? ans : { ...ans, [A]: x, [B]: y });
      return { grid, ans, opts: shuffle(opts), rule };
    }
    let cur;
    const names = { const: "stays the same", row: "is fixed within each row", latin: "cycles through three values in each row", prog: "steps up or down along each row", alt: "alternates in a checkerboard" };
    function next() {
      if (qi >= 12) { ctx.done(right, `${right} of 12 correct`); return; }
      cur = make(qi); locked = false; sayAsk(xe, "Which tile completes the grid?"); stage.style.setProperty("--qp", qi / 12);
      xs.innerHTML = `Question ${qi + 1}/12 · <b>${right} correct</b>`; xs.className = "status";
      xm.innerHTML = cur.grid.flat().map((t, i) => i === 8 ? `<div class="tile q">?</div>` : `<div class="tile">${tile(t)}</div>`).join("");
      SFX.p("matrix.deal"); xo.innerHTML = cur.opts.map((t, i) => `<button data-o="${i}" aria-label="option ${i + 1}">${tile(t)}</button>`).join("");
    }
    xo.onclick = e => {
      const b = e.target.closest("[data-o]"); if (!b || locked) return; locked = true;
      const ok = cur.opts[+b.dataset.o] === cur.ans; if (ok) right++;
      b.classList.add(ok ? "ok" : "no");
      $$("button", xo)[cur.opts.indexOf(cur.ans)].classList.add("ok");
      $(".tile.q", xm).outerHTML = `<div class="tile">${tile(cur.ans)}</div>`;
      { SFX.p(ok ? "matrix.ok" : "matrix.no"); const t = xm.children[8]; t.style.animation = "none"; t.classList.add("won"); FX.flyFrom(t, $$("button", xo)[cur.opts.indexOf(cur.ans)], 280); if (ok) { floatPts(b, "+1"); FX.lit(xm); ctx.t(() => FX.wave($$(".tile", xm), t, 40, FX.tint(FX.GOOD, 0.3)), 300); } else FX.shake(b); }
      const parts = Object.entries(cur.rule).filter(([, k]) => k !== "const").map(([a, k]) => `${a} ${names[k]}`);
      const SN = { const: "stays the same", row: "same across each row", latin: "cycles", prog: "steps", alt: "checkerboard" }, AN = { shape: "Shape", count: "Count", color: "Color", fill: "Fill" };
      const chips = Object.entries(cur.rule).filter(([, k]) => k !== "const").map(([a, k]) => `<span><b>${AN[a]}</b> ${SN[k]}</span>`).join("");
      sayVerdict(xe, ok, ok ? "Correct" : "Not this one"); if (chips) xe.insertAdjacentHTML("beforeend", `<div class="mchips">${chips}</div>`);
      $$(".mchips span", xe).forEach((el, k) => FX.a(el, [{ transform: "translateY(6px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: 500 + k * 140, fill: "backwards" }));
      const tl = $$(".tile", xm); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) FX.a(tl[r * 3 + c], FX.tint(r === 2 ? (ok ? FX.GOOD : FX.RED) : "120,120,140", 0.32), { duration: 520, delay: 450 + r * 480 + c * 110 });
      qi++; ctx.t(next, ok ? 2300 : 3700);
    };
    window.IQ_test = { get cur() { return cur; } };
    next();
  }
});

