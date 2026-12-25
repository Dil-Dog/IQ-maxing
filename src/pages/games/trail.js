/* ABOUT THIS FILE
   Trail: draw one path through the numbers.
*/
/* ---------- Trail (number path) ---------- */
function hamPath(n) {
  // serpentine, then backbite moves for a random Hamiltonian path
  let p = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) p.push(r * n + (r % 2 ? n - 1 - c : c));
  const nb = i => { const r = Math.floor(i / n), c = i % n, o = []; if (r) o.push(i - n); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
  for (let it = 0; it < n * n * 40; it++) {
    if (Math.random() < 0.5) p.reverse();
    const end = p[p.length - 1], cand = nb(end).filter(x => x !== p[p.length - 2]);
    const x = pick(cand); const i = p.indexOf(x);
    p = p.slice(0, i + 1).concat(p.slice(i + 1).reverse());
  }
  return p;
}
@include pages/games/trail-board.js
@include pages/games/trail-spool.js
@include pages/games/trail-finish.js
G({
  id: "trail", name: "Trail", cat: "logic", dir: "lo",
  blurb: "Draw one line that visits every cell and passes the numbers in order. Walls block the way.",
  how: "Start on 1 and drag through the grid. Drag back along your line to undo a step, or tap a number on your line to go back to it. Fill every cell and finish on the last number. Hint backs your line up if it can't finish, then draws the next 3 cells. Each hint adds 10 seconds.",
  modes: [{ k: "5", label: "5×5" }, { k: "6", label: "6×6" }, { k: "7", label: "7×7" }],
  fmt: fmtTime, statLabel: "Best time",
  mount(stage, ctx) {
    const n = +ctx.mode;
    const sol = hamPath(n), K = { 5: 6, 6: 8, 7: 10 }[n];
    const idxs = new Set([0, n * n - 1]); while (idxs.size < K) idxs.add(rnd(2, n * n - 3));
    const order = [...idxs].sort((a, b) => a - b); const num = {}; order.forEach((pi, k) => num[sol[pi]] = k + 1);
    const pos = {}; sol.forEach((c, i) => pos[c] = i);
    const walls = new Set(); const W = { 5: 3, 6: 5, 7: 7 }[n]; let guard = 0;
    while (walls.size < W && guard++ < 500) {
      const a = rnd(0, n * n - 1), dir = rnd(0, 1), b = dir ? a + 1 : a + n;
      if ((dir && a % n === n - 1) || b >= n * n) continue;
      if (Math.abs(pos[a] - pos[b]) === 1) continue;
      walls.add(Math.min(a, b) + "-" + Math.max(a, b));
    }
    const wall = (a, b) => walls.has(Math.min(a, b) + "-" + Math.max(a, b));
    let path = [], start = 0, done = false, drawing = false, trPrev = 0, hints = 0;
    stage.innerHTML = `<div class="status" id="ts">Start on 1.</div><div class="trail" id="tb" style="--tn:${n}"><div class="cells" style="grid-template-columns:repeat(${n},1fr)"></div><svg class="trline" aria-hidden="true"></svg></div><div class="row"><button class="btn" id="tu"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L4 9l5 5M4 9h10a5.500 5.500 0 0 1 0 11h-3"/></svg>Undo</button><button class="btn" id="tc"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>Clear</button><button class="btn" id="th"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.500 10.900V15h-7v-1.100A6 6 0 0 1 12 3z"/></svg>Hint</button></div>`;
    const tb = $("#tb", stage), cellsEl = $(".cells", tb), svg = $(".trline", tb), ts = $("#ts", stage), cue = makeCue(ts, tb); cue.rail.append($(".row", stage)); const spool = trailSpool($(".lgline .cin", stage), n * n); // the tools lie in the lower lip of the board
    cellsEl.innerHTML = Array.from({ length: n * n }, (_, i) => `<div class="cell" data-i="${i}">${num[i] ? `<span class="num${num[i] === 1 ? " one" : ""}">${num[i]}</span>` : ""}</div>`).join("");
    const secs = () => (start ? (performance.now() - start) / 1000 : 0) + hints * 10;
    const end = runClock(stage, ctx, secs); // each hint adds 10 seconds
    const cellEls = $$(".cell", cellsEl);
    const nextNum = () => path.filter(c => num[c]).length + 1;
    // the board is drawn to its real shape: on a tall phone a cell is a little taller than wide (H, when it is 100 wide)
    let H = 0, pull = 0;
    function fit() {
      const w = cellsEl.offsetWidth, h = w ? Math.round(cellsEl.offsetHeight / w * 100) : 100; // as laid out, whatever moves in just now
      if (h === H) return;
      H = h; $$(".trbed", tb).forEach(e => e.remove()); tb.insertAdjacentHTML("afterbegin", trailBed(n, H)); cellsEl.insertAdjacentHTML("afterend", trailGates(n, walls, H)); svg.setAttribute("viewBox", `0 0 ${n * 100} ${n * H}`); rope(false);
    }
    // the rope; when it has just grown by one cell its end runs there from the cell before
    function rope(grew) {
      cancelAnimationFrame(pull); const tip = path[path.length - 1], P = path.map(i => trailCtr(n, i, H));
      const coil = path.length < 2 ? trailCoil(trailCtr(n, sol[0], H)) : "";
      if (!grew || !FX.ok()) { svg.innerHTML = coil + trailCord(n, path, !num[tip], H); return; }
      // only the last cells move; what lies before them is drawn once
      const [A, B] = P.slice(-2), k0 = P.length - 2, mid = k0 > 0 ? [(P[k0 - 1][0] + A[0]) / 2, (P[k0 - 1][1] + A[1]) / 2] : null, t0 = performance.now();
      svg.innerHTML = coil + `<g>${mid ? trailRope(trailLine([...P.slice(0, k0), mid])) : ""}</g><g></g>`; const live = svg.lastChild;
      const frame = () => {
        const t = Math.min(1, (performance.now() - t0) / 110), q = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], ln = trailLine(mid ? [mid, A, q] : [A, q]);
        if (t === 1) { svg.innerHTML = coil + trailCord(n, path, !num[tip], H); return; }
        live.innerHTML = trailRope(ln) + (ln.L > 1 ? trailTip(ln.at(ln.L)) : ""); if (svg.isConnected) pull = requestAnimationFrame(frame);
      };
      frame();
    }
    new ResizeObserver(fit).observe(cellsEl);
    function draw() {
      const grew = path.length === trPrev + 1 && path.length > 1, more = path.length > trPrev, less = path.length < trPrev && path.length > 0; trPrev = path.length;
      const tip = path[path.length - 1]; rope(grew);
      if (!done && more) SFX.p(num[path[path.length - 1]] && path.length > 1 ? "trail.num" : "trail.step", path.length / (n * n)); else if (!done && less) SFX.p("trail.back");
      if (grew && num[path[path.length - 1]]) { const ne = cellEls[path[path.length - 1]].querySelector(".num"); FX.pop(ne, 1.35, 320); FX.ring(ne, "var(--red)", 1.9, 520); }
      const on = new Set(path); cellEls.forEach((el, i) => { el.classList.toggle("on", on.has(i)); el.classList.toggle("tip", i === tip); el.classList.toggle("trgoal", !done && path.length > 0 && num[i] === nextNum()); });
      if (!done) ts.innerHTML = `<b>${path.length} of ${n * n}</b><span class="rdk"> cells</span>${hints ? ` · hint +${hints * 10}s` : ""}<span class="cqn${hints ? " hinted" : ""}">${path.length ? `Next: ${Math.min(nextNum(), K)}` : "Start on 1"}</span>`; // after a hint the next number stands only on a low phone (small-words.css)
      ts.style.setProperty("--qp", path.length / (n * n)); // the ruler: how full the board is
      // over the board: the number to go to now, how many cells still have to be filled, and the rope that is left
      const got = nextNum() - 1; const left = n * n - path.length; if (!done) cue(`<em>${left}</em> ${left === 1 ? "cell" : "cells"} ${path.length ? "left" : "to fill"}`, !path.length ? "Start on <em>1</em>" : got >= K - 1 ? `Finish on <em>${K}</em>` : `Go to <em>${got + 1}</em>`); spool(left);
    }
    const adj = (a, b) => (Math.abs(a - b) === n || (Math.abs(a - b) === 1 && Math.floor(a / n) === Math.floor(b / n))) && !wall(a, b);
    function step(c) {
      if (done) return;
      const L = path[path.length - 1];
      if (c === L) return;
      if (path.length > 1 && c === path[path.length - 2]) { path.pop(); return; }
      // v171: a finger sliding onto an older part of the line no longer cuts it; tap a number to go back
      if (path.includes(c)) return;
      if (!adj(L, c)) return;
      if (num[c] && num[c] !== nextNum()) return;
      path.push(c);
    }
    function moveTo(c) {
      if (!path.length || c === path[path.length - 1]) return; // still in the same cell: nothing to draw
      let guard = 0;
      while (path[path.length - 1] !== c && guard++ < 2 * n) {
        if (path.includes(c)) { if (c === path[path.length - 2]) step(c); break; }
        const L = path[path.length - 1], lr = Math.floor(L / n), lc = L % n, cr = Math.floor(c / n), cc = c % n;
        let nx;
        if (lr === cr) nx = L + Math.sign(cc - lc); else if (lc === cc) nx = L + n * Math.sign(cr - lr); else break;
        const before = path.length; step(nx); if (path.length <= before) break;
      }
      draw(); check();
    }
    function cellAt(e) { const r = cellsEl.getBoundingClientRect(); const c = Math.floor((e.clientX - r.left) / r.width * n), ro = Math.floor((e.clientY - r.top) / r.height * n); if (c < 0 || ro < 0 || c >= n || ro >= n) return -1; return ro * n + c; }
    tb.addEventListener("pointerdown", e => {
      if (done) return; const c = cellAt(e); if (c < 0) return;
      tb.setPointerCapture(e.pointerId); drawing = true;
      if (!start) start = performance.now();
      if (!path.length) { if (num[c] === 1) path = [c]; }
      else if (path.includes(c)) { if (num[c]) path = path.slice(0, path.indexOf(c) + 1); } // tap a number on the line: go back to it
      else moveTo(c);
      draw(); if (!done && !path.includes(c)) here();
    });
    // a finger that starts where no line can start: the place it can start from beats once, the 1 or the end of the line
    const here = () => { const el = cellEls[path.length ? path[path.length - 1] : cellEls.findIndex((_, i) => num[i] === 1)], it = $(".num", el) || el; FX.pop(it, 1.5, 460); FX.ring(el, "#FFF", 1.5, 620); };
    ["touchstart", "touchmove"].forEach(t => tb.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
    tb.addEventListener("contextmenu", e => e.preventDefault()); tb.addEventListener("selectstart", e => e.preventDefault());
    tb.addEventListener("pointermove", e => { if (!drawing) return; const c = cellAt(e); if (c >= 0) moveTo(c); });
    const up = () => drawing = false; tb.addEventListener("pointerup", up); tb.addEventListener("pointercancel", up);
    $("#tu", stage).onclick = () => { if (!done) { path.pop(); draw(); } };
    $("#tc", stage).onclick = () => { if (!done) { path = []; draw(); } };
    // Hint (v100): back up to the last cell that can still finish, then draw the next 3 cells. Each hint adds 10 s.
    function trSolve() {
      const N = n * n, vis = new Uint8Array(N), out = [];
      const nbs = i => { const r = Math.floor(i / n), c = i % n, o = []; if (r && !wall(i, i - n)) o.push(i - n); if (r < n - 1 && !wall(i, i + n)) o.push(i + n); if (c && !wall(i, i - 1)) o.push(i - 1); if (c < n - 1 && !wall(i, i + 1)) o.push(i + 1); return o; };
      const NB = Array.from({ length: N }, (_, i) => nbs(i));
      const endC = sol[N - 1]; let budget = 300000;
      const free = (x, h) => NB[x].filter(y => !vis[y] || y === h).length;
      function ok(h) {
        // every unvisited cell must still be reachable from the head, and none may become a dead end
        let cnt = 0; const seen = new Uint8Array(N), st = [h]; seen[h] = 1;
        while (st.length) { const x = st.pop(); for (const y of NB[x]) if (!vis[y] && !seen[y]) { seen[y] = 1; cnt++; st.push(y); } }
        if (cnt !== N - out.length) return false;
        for (let x = 0; x < N; x++) if (!vis[x] && x !== endC && free(x, h) < 2) return false;
        return true;
      }
      function rec(h, next) {
        if (out.length === N) return h === endC;
        if (--budget < 0) return false;
        const want = path[out.length];
        const cand = NB[h].filter(y => !vis[y] && (!num[y] || num[y] === next) && (y !== endC || out.length === N - 1));
        cand.sort((a, b) => (b === want) - (a === want) || free(a, h) - free(b, h));
        for (const y of cand) {
          vis[y] = 1; out.push(y);
          if (ok(y) && rec(y, num[y] ? next + 1 : next)) return true;
          vis[y] = 0; out.pop();
        }
        return false;
      }
      const s0 = sol[0]; vis[s0] = 1; out.push(s0);
      return rec(s0, 2) ? out : sol;
    }
    $("#th", stage).onclick = () => {
      if (done) return;
      if (!start) start = performance.now();
      const s = trSolve(); let k = 0; while (k < path.length && path[k] === s[k]) k++;
      const back = path.length - k;
      path = s.slice(0, Math.min(n * n, k + 3)); hints++; trPrev = path.length;
      draw(); SFX.p("sudoku.hint");
      path.slice(k).forEach((c, j) => { const el = cellEls[c]; ctx.t(() => FX.ring(el, "var(--red)", 1.4, 480), j * 90); });
      if (!done && back) ts.innerHTML = `Backed up ${back} · hints +${hints * 10}s`;
      check();
    };
    function check() {
      if (!done && path.length === n * n && num[path[path.length - 1]] === K) {
        done = true; const time = end(.5); SFX.p("trail.done"); ts.innerHTML = `<b>${n * n} of ${n * n}</b><span class="cqn">Complete</span>`; ts.className = "status good"; cue("", `Complete <em${time >= 600 ? ' class="long"' : ""}>${fmtTime(time)}</em>`, "good");
        draw(); cancelAnimationFrame(pull); trailPull(tb, svg, stage, trailLine(path.map(i => trailCtr(n, i, H))), path, num);
        ctx.t(() => ctx.done(time, hints ? `${hints} hint${hints === 1 ? "" : "s"} (+${hints * 10}s)` : undefined), 500);
      }
    }
    window.IQ_test = { sol, n, num, walls, get path() { return path; }, get hints() { return hints; } };
    fit(); draw();
  }
});

