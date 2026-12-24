/* ABOUT THIS FILE
   Matrix: abstract reasoning puzzles. After an answer the rule is drawn on the grid itself: a light
   runs along the three rows, with a tag under each tile (matrix-rule.js). The shapes are drawn by matrix-inlay.js. Looks: themes/lab/screens/matrix-look.css.
*/
@include pages/games/matrix-rule.js
@include pages/games/matrix-inlay.js
/* ---------- Matrix (abstract reasoning) ---------- */
G({
  id: "matrix", name: "Matrix", cat: "reasoning", dir: "hi",
  blurb: "Find the rule running through a 3×3 grid of shapes and pick the missing tile. Gets harder as you go.",
  how: "Each row follows the same rules for shape, count, color and fill. 12 questions.",
  fmt: s => s + "/12", statLabel: "Best score",
  mount(stage, ctx) {
    const SH = ["circle", "square", "triangle", "diamond", "hexagon", "star"];
    let qi = 0, right = 0, locked = false;
    stage.innerHTML = `${MX_DEFS}<div class="status" id="xs"></div><div class="plate qbox mxbox"><div class="say" id="xe" aria-live="polite"></div><div class="mx" id="xm"></div></div><div class="opts" id="xo"></div>`;
    const xs = $("#xs", stage), xm = $("#xm", stage), xo = $("#xo", stage), xe = $("#xe", stage), lamps = roundLamps(stage);
    function tile(t) {
      // as large as the tile allows, and the same clear space between any two: each shape is measured by how wide it is drawn, outline included
      const n = t.count, [k, e] = { circle: [1.84, 1.84], square: [1.64, 1.64], triangle: [1.87, 1.62], diamond: [2.1, 2.1], hexagon: [1.96, 1.7], star: [2, 1.95] }[t.shape], w = k + 0.27; // how wide and how high it is drawn, for a radius of 1
      const r = n === 1 ? 37 : n === 2 ? Math.min(25.5, 53.5 / w) : Math.min(19.5, 73 / (0.9 * w + e)), step = r * w + (n === 3 ? 4 : 6), h = step * 0.45, line = n === 1 ? 9 : 7;
      // two side by side; three stand one over two
      const at = n === 1 ? [[61, 41]] : n === 2 ? [[61 - step / 2, 41], [61 + step / 2, 41]] : [[61, 41 - h], [61 - step / 2, 41 + h], [61 + step / 2, 41 + h]];
      return `<svg viewBox="0 0 122 84">${at.map(([x, y]) => mxInlay(t.shape, x, y, r, COLORS[t.color], t.fill, line)).join("")}</svg>`;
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
    // the chosen tile comes up to the empty place from below, so it covers no other tile of the grid, and clicks in
    function mxDrop(t, key) {
      if (!FX.ok()) return; const a = key.getBoundingClientRect(), b = t.getBoundingClientRect(), k = a.width / b.width;
      FX.a(t, [{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k})` }, { transform: `translateY(${b.height * .8}px) scale(1.04)`, offset: 0.55, easing: "cubic-bezier(.3,0,.5,1)" }, { transform: "translateY(-3px)", offset: .88 }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.3,.7,.3,1)" });
    }
    // right: the tile clicks home and the case takes the knock; the bed under the last row turns green (matrix-told.css)
    function mxSeat() {
      FX.a(xm.parentNode, [{ transform: "none" }, { transform: "translateY(3px)", offset: .4 }, { transform: "none" }], { duration: 150, delay: 240 });
    }
    let cur;
    function next() {
      if (qi >= 12) { ctx.done(right, `${right} of 12 correct`); return; }
      cur = make(qi); locked = false; lamps.at(qi); sayAsk(xe, "Which tile completes the grid?"); stage.style.setProperty("--qp", qi / 12);
      xs.innerHTML = `<b>${right} correct</b><span class="rdk"> · Question ${qi + 1}/12</span>`; xs.className = "status";
      xm.className = "mx"; xm.innerHTML = cur.grid.flat().map((t, i) => i === 8 ? `<div class="tile q">?</div>` : `<div class="tile">${tile(t)}</div>`).join("") + MX_TRACKS + '<em class="mxbed"></em>';
      SFX.p("matrix.deal"); xo.innerHTML = cur.opts.map((t, i) => `<button data-o="${i}" aria-label="option ${i + 1}">${tile(t)}</button>`).join("");
    }
    xo.onclick = e => {
      const b = e.target.closest("[data-o]"); if (!b || locked) return; locked = true;
      const ok = cur.opts[+b.dataset.o] === cur.ans; if (ok) right++;
      b.classList.add(ok ? "ok" : "no");
      const mine = cur.opts[+b.dataset.o], from = $$("button", xo)[cur.opts.indexOf(cur.ans)];
      const seat = () => {
        if (!ok) { from.classList.add("rvl"); answerTab(from); xm.classList.add("rvl"); }
        $(".tile.q", xm).outerHTML = `<div class="tile">${tile(cur.ans)}</div>`; const t = xm.children[8]; t.classList.add("won");
        if (ok) mxSeat(); mxDrop(t, from); drawRule(xm, cur);
      };
      SFX.p(ok ? "matrix.ok" : "matrix.no");
      if (ok) { seat(); floatPts(b, "+1"); } else { const miss = missName(mine, cur.ans); answerTab(b, miss, "bad"); b.lastChild.classList.add("mxbad"); b.lastChild.classList.toggle("mxtwo", miss.startsWith("<u>")); mxMiss(xm, b, ctx.t, seat); }
      if (ok) rollCount(xs, right, "correct"); sayVerdict(xe, ok, ok ? "Correct" : "Not quite", ruleWords(cur.rule));
      const q0 = qi++; ctx.t(() => lamps.set(q0, ok), FX.ok() ? 260 : 0); // as the tile lands
      ctx.t(next, ok ? 2300 : 3700);
    };
    window.IQ_test = { get cur() { return cur; } };
    next();
  }
});

