/* ABOUT THIS FILE
   Crowns: one crown per row, column and region.
*/
/* ---------- Crowns (region queens) ---------- */
function crownsFind(n, reg, limit = 2) {
  const sols = [], cols = new Array(n).fill(false), regs = new Array(n).fill(false), q = [];
  (function rec(r, pc) {
    if (sols.length >= limit) return;
    if (r === n) { sols.push(q.slice()); return; }
    for (let c = 0; c < n; c++) {
      const g = reg[r * n + c];
      if (cols[c] || regs[g] || (r && Math.abs(c - pc) < 2)) continue;
      cols[c] = regs[g] = true; q[r] = c; rec(r + 1, c); cols[c] = regs[g] = false;
    }
  })(0, -9);
  return sols;
}
function genCrowns(n) {
  const nb = i => { const r = Math.floor(i / n), c = i % n, o = []; if (r) o.push(i - n); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
  const connectedWithout = (reg, g, skip, seed) => {
    const want = reg.filter((x, i) => x === g && i !== skip).length, seen = new Set([seed]), st = [seed];
    while (st.length) { const i = st.pop(); for (const j of nb(i)) if (j !== skip && reg[j] === g && !seen.has(j)) { seen.add(j); st.push(j); } }
    return seen.size === want;
  };
  let best = null;
  for (let t = 0; t < 200; t++) {
    const q = []; const used = new Array(n).fill(false);
    const ok = (function rec(r) { if (r === n) return true; for (const c of shuffle([...Array(n).keys()])) { if (used[c] || (r && Math.abs(c - q[r - 1]) < 2)) continue; used[c] = true; q[r] = c; if (rec(r + 1)) return true; used[c] = false; } return false; })(0);
    if (!ok) continue;
    const reg = new Array(n * n).fill(-1); q.forEach((c, r) => reg[r * n + c] = r);
    const queenCell = q.map((c, r) => r * n + c);
    let left = n * n - n;
    while (left) {
      const front = [];
      for (let i = 0; i < n * n; i++) if (reg[i] >= 0) for (const j of nb(i)) if (reg[j] < 0) front.push([i, j]);
      let pair;
      if (Math.random() < 0.5) pair = pick(front);
      else { const g = pick([...new Set(front.map(p => reg[p[0]]))]); pair = pick(front.filter(p => reg[p[0]] === g)); }
      reg[pair[1]] = reg[pair[0]]; left--;
    }
    best = { q, reg };
    // repair: while another solution exists, move one of its crown cells into a neighboring region to break it
    for (let it = 0; it < 400; it++) {
      const sols = crownsFind(n, reg, 2);
      if (sols.length === 1) return { q, reg };
      const alt = sols.find(s => s.some((c, r) => c !== q[r]));
      let moved = false;
      for (const cell of shuffle(alt.map((c, r) => r * n + c).filter((cell, r) => alt[r] !== q[r]))) {
        const g = reg[cell];
        const targets = shuffle([...new Set(nb(cell).map(j => reg[j]).filter(x => x !== g))]);
        if (!targets.length || !connectedWithout(reg, g, cell, queenCell[g])) continue;
        reg[cell] = targets[0]; moved = true; break;
      }
      if (!moved) break;
    }
  }
  return best;
}
@include pages/games/crown-piece.js
@include pages/games/region-slabs.js
G({
  id: "crowns", name: "Crowns", cat: "logic", dir: "lo",
  blurb: "Place one crown in every row, column and color region. No two crowns may touch, even diagonally.",
  how: "Tap once to mark a cell with ×, twice to place a crown, three times to clear.",
  modes: [{ k: "6", label: "6×6" }, { k: "7", label: "7×7" }, { k: "8", label: "8×8" }],
  fmt: fmtTime, statLabel: "Best time",
  mount(stage, ctx) {
    const n = +ctx.mode; const { reg, q } = genCrowns(n);
    const rgp = shuffle([0, 1, 2, 3, 4, 5, 6, 7]); const off = rnd(0, 359), hues = shuffle([...Array(n).keys()].map(k => Math.round(off + k * 360 / n) % 360));
    const st = new Array(n * n).fill(0); let start = 0, done = false, turnId = 0;
    stage.innerHTML = `<div class="status" id="cs">Place ${n} crowns.</div><div class="crowns" id="cb" style="grid-template-columns:repeat(${n},1fr)"></div>`;
    const key = `<button class="btn crwipe"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>Clear</button>`;
    const cb = $("#cb", stage), cs = $("#cs", stage), cue = makeCue(cs, cb), step = crownStep($(".lgline .cin", stage), n); stage.style.cssText += crownCasts(); cue.rail.insertAdjacentHTML("beforeend", `<div class="row">${key}</div>`); // Clear lies in the foot of the case
    const end = runClock(stage, ctx, () => start ? (performance.now() - start) / 1000 : 0);
    cb.innerHTML = regionSlabs(n, reg, g => `var(--rg${rgp[g % 8]})`) + `<svg class="crclash" viewBox="0 0 ${n * 100} ${n * 100}" preserveAspectRatio="none" aria-hidden="true"></svg>` + reg.map((g, i) => { const r = Math.floor(i / n), c = i % n; return `<div class="cell" data-i="${i}" role="button" aria-label="row ${r + 1} column ${c + 1}"></div>`; }).join("");
    const lip = $(".lgline", stage), els = $$(".cell", cb), ring = $(".crclash", cb);
    function draw() {
      const crowns = []; st.forEach((v, i) => v === 2 && crowns.push(i));
      const bad = new Set(), broken = new Set(); const marks = [];
      for (const a of crowns) for (const b of crowns) if (a < b) {
        const ra = Math.floor(a / n), ca = a % n, rb = Math.floor(b / n), cb2 = b % n;
        if (ra === rb || ca === cb2 || reg[a] === reg[b] || (Math.abs(ra - rb) <= 1 && Math.abs(ca - cb2) <= 1)) {
          bad.add(a); bad.add(b); const near = Math.abs(ra - rb) <= 1 && Math.abs(ca - cb2) <= 1;
          // every broken rule is marked once, on the first two crowns that break it: a line goes round the row, the column, the region they share, or a bar ties two that touch
          [ra === rb && (i => Math.floor(i / n) === ra), ca === cb2 && (i => i % n === ca), reg[a] === reg[b] && (i => reg[i] === reg[a]), near && (i => i === a || i === b)].forEach((x, k) => { if (x && !broken.has(k)) { broken.add(k); marks.push([k, x, a, b]); } });
        }
      }
      const rules = [...broken].sort(), why = crownWhy(rules); cb.classList.toggle("crmany", rules.length === 3);
      els.forEach((el, i) => { el.className = "cell" + (st[i] === 1 ? " x" : st[i] === 2 ? " seated" : "") + (bad.has(i) ? " bad" : ""); const h = st[i] === 2 ? CROWN : ""; if (el._h !== h) { el.innerHTML = h; el._h = h; } });
      const solved = crowns.length === n && !bad.size; if (!solved) { cs.innerHTML = `<span class="cq"><b>${crowns.length - bad.size} of ${n}</b>${bad.size ? `<span class="cqn">${crownWhy(rules, 1)}</span>` : `<span class="rdk"> crowns placed</span>`}</span>`; cue(bad.size ? broken.size === 3 ? "" : "Tap a crown to take it away" : "Tap once for ×, twice for a crown", bad.size ? why : `${n - crowns.length} to place`, bad.size ? "bad" : ""); lip.dataset.why = why; /* the lowest phones: the line over the board says it (small-fit.css) */ }
      cs.style.setProperty("--qp", crowns.length / n); 
      // the four rules lie right under the board (tall phones) or over it: only a broken one is red, and they turn green together when the board is solved
      step(n - crowns.length);
      if (crownStand.matches) cue.foot("", 0); else cue.rack("crstock", n, k => [k < crowns.length ? "out" : "", CROWN]);
      // every crown that breaks a rule is red at once; one broken rule at a time is drawn on the board (every broken one has its cross under the board); the others follow, a second each, and the last one stays
      const show = m => {
        ring.innerHTML = m ? clashRing(n, m) : ""; els.forEach((el, i) => el.classList.toggle("hit", bad.has(i)));
        (crownStand.matches ? cue.rack : cue.foot)("rules", 4, k => [m && k === m[0] ? "bad now" : broken.has(k) ? "bad" : solved ? "on" : "", CROWN_RULES[k]]);
      };
      const id = ++turnId; marks.sort((a, b) => a[0] - b[0]); show(marks[0]); if (FX.ok()) marks.slice(1).forEach((m, k) => ctx.t(() => id === turnId && show(m), 1100 * (k + 1)));
      if (solved && !done) {
        done = true; const time = end(.5); cs.innerHTML = `<b>${n} of ${n}</b><span class="cqn">Solved</span>`; cue("Every rule kept", "Solved", "good"); cs.className = "status good";
        ctx.t(() => ctx.done(time), 620);
      }
    }
    const crFx = (i, el) => {
      SFX.p(done ? "crowns.solve" : st[i] === 1 ? "crowns.x" : st[i] === 0 ? "crowns.clear" : el.classList.contains("bad") ? "crowns.clash" : "crowns.crown");
      if (st[i] !== 2) return;
      crownFlies(el, $$(".crstand i", stage)[st.filter(v => v === 2).length - 1]);
      if (done) crownsSink(cb, n, reg);
      else if (el.classList.contains("bad")) $$(".cell.bad", cb).forEach(e => FX.shake(e));
      else FX.wave(els.filter((_, j) => reg[j] === reg[i]), el, 45, FX.tint("255,255,255", 0.45), { duration: 520 });
    };
    cb.onclick = e => { if (done) return; const el = e.target.closest("[data-i]"); if (!el) return; if (!start) start = performance.now(); const i = +el.dataset.i; st[i] = (st[i] + 1) % 3; draw(); crFx(i, el); };
    $$(".crwipe", stage).forEach(b => b.onclick = () => { if (!done) { st.fill(0); draw(); } });
    window.IQ_test = { q, n, reg };
    draw(); const turn = () => cb.isConnected ? draw() : crownStand.removeEventListener("change", turn); crownStand.addEventListener("change", turn);
  }
});

