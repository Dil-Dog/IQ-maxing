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
    stage.innerHTML = `<div class="status" id="ts">Start on 1.</div><div class="trail" id="tb" style="--tn:${n}"><div class="cells" style="grid-template-columns:repeat(${n},1fr)"></div><svg viewBox="0 0 ${n * 100} ${n * 100}"></svg></div><div class="row"><button class="btn" id="tu"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L4 9l5 5M4 9h10a5.500 5.500 0 0 1 0 11h-3"/></svg>Undo</button><button class="btn" id="tc"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>Clear</button><button class="btn" id="th"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.500 10.900V15h-7v-1.100A6 6 0 0 1 12 3z"/></svg>Hint</button></div>`;
    const tb = $("#tb", stage), cellsEl = $(".cells", tb), svg = $("svg", tb), ts = $("#ts", stage), cue = makeCue(ts, tb);
    cellsEl.innerHTML = Array.from({ length: n * n }, (_, i) => `<div class="cell" data-i="${i}">${num[i] ? `<span class="num">${num[i]}</span>` : ""}</div>`).join("");
    const secs = () => (start ? (performance.now() - start) / 1000 : 0) + hints * 10;
    runClock(stage, ctx, secs); // each hint adds 10 seconds
    const cellEls = $$(".cell", cellsEl);
    const ctr = i => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50];
    let wallSvg = ""; const edge = v => v === 0 ? 10 : v === n * 100 ? v - 10 : v; // a wall that reaches the edge ends inside the tray, round like the others
    walls.forEach(w => { const [a, b] = w.split("-").map(Number); if (b === a + 1) { const x = (a % n + 1) * 100, y = Math.floor(a / n) * 100; wallSvg += `<line x1="${x}" y1="${edge(y)}" x2="${x}" y2="${edge(y + 100)}" stroke="var(--ink)" stroke-width="12" stroke-linecap="round"/>`; } else { const y = (Math.floor(a / n) + 1) * 100, x = (a % n) * 100; wallSvg += `<line x1="${edge(x)}" y1="${y}" x2="${edge(x + 100)}" y2="${y}" stroke="var(--ink)" stroke-width="12" stroke-linecap="round"/>`; } });
    const nextNum = () => path.filter(c => num[c]).length + 1;
    function draw() {
      const pts = path.map(c => ctr(c).join(",")).join(" ");
      const grew = path.length === trPrev + 1 && path.length > 1, more = path.length > trPrev, less = path.length < trPrev && path.length > 0; trPrev = path.length;
      const base = grew ? path.slice(0, -1) : path; let sv = path.length > 1 ? `<polyline class="under" points="${pts}" fill="none" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>` : ""; // the side of the line
      if (base.length > 1) sv += `<polyline points="${base.map(c => ctr(c).join(",")).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
      if (grew) { const [x1, y1] = ctr(path[path.length - 2]), [x2, y2] = ctr(path[path.length - 1]); sv += `<line class="seg" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="44" stroke-linecap="round" opacity=".85"/>`; }
      if (path.length) { const [hx, hy] = ctr(path[path.length - 1]); sv += `<circle class="head" cx="${hx}" cy="${hy}" r="13"/>`; }
      svg.innerHTML = sv + wallSvg;
      if (!done && more) SFX.p(num[path[path.length - 1]] && path.length > 1 ? "trail.num" : "trail.step", path.length / (n * n)); else if (!done && less) SFX.p("trail.back");
      if (grew && num[path[path.length - 1]]) { const ne = cellEls[path[path.length - 1]].querySelector(".num"); FX.pop(ne, 1.35, 320); FX.ring(ne, "var(--red)", 1.9, 520); }
      const on = new Set(path); cellEls.forEach((el, i) => el.classList.toggle("on", on.has(i)));
      if (!done) { ts.innerHTML = (path.length ? `<span class="cq"><b>${path.length} of ${n * n}</b> cells. Next number: ${Math.min(nextNum(), K)}</span>` : `<span class="cq"><b>0 of ${n * n}</b> cells. Start on 1.</span>`) + (hints ? `<span class="cq"> · </span>hints +${hints * 10}s` : ""); const nx = nextNum(); path.length ? nx > K ? cue("Fill every cell, end on", K) : cue("Next", nx) : cue("Start on", 1); }
      cue.foot("tally", 1, () => ["", `<b>${path.length}</b> of ${n * n}<small>cells filled</small>`]);
      // the rack: the numbers in order, joined as far as the line has got
      const got = nextNum() - 1; cue.rack("chain", K, k => [k < got ? "on" : k === got ? "now" : "", `<b>${k + 1}</b>`]);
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
      if (!path.length) return;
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
      draw();
    });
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
      if (!done) ts.innerHTML = (back ? `Backed up ${back} · ` : "") + `<span class="cq">Next number: ${Math.min(nextNum(), K)} · </span>hints +${hints * 10}s`;
      check();
    };
    function check() {
      if (!done && path.length === n * n && num[path[path.length - 1]] === K) {
        done = true; SFX.p("trail.done"); ts.textContent = "Complete!"; cue("", "Complete", "good"); ts.className = "status good";
        draw(); // the line runs through once more, from 1 to the last number: a light runs along it and the numbers hop as it passes
        path.forEach((c, k) => { const delay = k * 220 / (n * n); FX.a(cellEls[c], FX.tint("255,255,255", 0.55), { duration: 260, delay }); if (num[c]) FX.a(cellEls[c].querySelector(".num"), [{ transform: "none" }, { transform: "translateY(-7px) scale(1.08)", offset: 0.45 }, { transform: "none" }], { duration: 240, delay }); });
        ctx.t(() => ctx.done(secs(), hints ? `${hints} hint${hints === 1 ? "" : "s"} (+${hints * 10}s)` : undefined), 500);
      }
    }
    window.IQ_test = { sol, n, num, walls, get path() { return path; }, get hints() { return hints; } };
    draw();
  }
});

