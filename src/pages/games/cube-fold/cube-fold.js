/* ABOUT THIS FILE
   Cube Fold: which cube does this paper net fold into.
*/
/* ---------- Cube Fold (paper nets) ---------- */
const CV = { neg: a => a.map(x => -x || 0), k: a => a.map(x => x || 0).join(",") };
const CUBE_ROTS = (() => {
  const rx = ([x, y, z]) => [x, -z || 0, y], ry = ([x, y, z]) => [z, y, -x || 0], out = [], seen = new Set(), st = [p => p];
  while (st.length) { const f = st.pop(), key = CV.k(f([1, 0, 0])) + "|" + CV.k(f([0, 1, 0])); if (seen.has(key)) continue; seen.add(key); out.push(f); st.push(p => rx(f(p)), p => ry(f(p))); }
  return out;
})();
// the 11 nets that fold into a cube, as [row, col]
const NETS = [
  [[1, 0], [1, 1], [1, 2], [1, 3], [0, 0], [2, 0]], [[1, 0], [1, 1], [1, 2], [1, 3], [0, 0], [2, 1]], [[1, 0], [1, 1], [1, 2], [1, 3], [0, 0], [2, 2]],
  [[1, 0], [1, 1], [1, 2], [1, 3], [0, 0], [2, 3]], [[1, 0], [1, 1], [1, 2], [1, 3], [0, 1], [2, 1]], [[1, 0], [1, 1], [1, 2], [1, 3], [0, 1], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 1]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]], [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4]],
];
function foldNet(cells) {
  const at = new Map(cells.map((c, i) => [c.join(","), i])), F = [], order = [0];
  F[0] = { n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0] };
  for (let qi = 0; qi < order.length; qi++) {
    const i = order[qi], [r, c] = cells[i], f = F[i];
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const j = at.get((r + dr) + "," + (c + dc)); if (j === undefined || F[j]) continue;
      F[j] = dc === 1 ? { n: f.u, u: CV.neg(f.n), v: f.v } : dc === -1 ? { n: CV.neg(f.u), u: f.n, v: f.v } : dr === 1 ? { n: f.v, u: f.u, v: CV.neg(f.n) } : { n: CV.neg(f.v), u: f.u, v: f.n };
      order.push(j);
    }
  }
  return { F, order };
}
// face symbols, drawn in a -50..50 box; p = how many distinct quarter turns it has (1 = looks the same however it's turned).
// Each must stay itself on a slanted side of the cube: a hollow diamond looked like a square there, so four dots took its place
const CG = [
  { id: "dot", p: 1, s: `<circle r="20" class="gr"/>` }, { id: "ring", p: 1, s: `<circle r="24" class="gl"/>` },
  { id: "plus", p: 1, s: `<path d="M-8-30h16v22h22v16h-22v22h-16v-22h-22v-16h22z" class="gi"/>` }, { id: "four", p: 1, s: `<path d="M-33-22a11 11 0 1 0 22 0a11 11 0 1 0-22 0M11-22a11 11 0 1 0 22 0a11 11 0 1 0-22 0M-33 22a11 11 0 1 0 22 0a11 11 0 1 0-22 0M11 22a11 11 0 1 0 22 0a11 11 0 1 0-22 0" class="gi"/>` },
  { id: "sq", p: 1, s: `<rect x="-20" y="-20" width="40" height="40" class="gr"/>` }, { id: "conc", p: 1, s: `<circle r="28" class="gl"/><circle r="9" class="gi"/>` },
  { id: "arrow", p: 4, s: `<path d="M0-34L24-6H9v38H-9V-6H-24z" class="gr"/>` }, { id: "tri", p: 4, s: `<path d="M0-30L28 22H-28z" class="gi"/>` },
  { id: "half", p: 4, s: `<path d="M-50-50H50V0H-50z" class="gr"/>` }, { id: "corner", p: 4, s: `<path d="M-50-50H6L-50 6z" class="gi"/>` },
  { id: "tee", p: 4, s: `<path d="M-30-30H30V-14H8V30H-8V-14H-30z" class="gi"/>` }, { id: "edge", p: 4, s: `<circle cx="0" cy="-30" r="11" class="gr"/>` },
  { id: "bar", p: 2, s: `<rect x="-34" y="-9" width="68" height="18" class="gr"/>` },
];
// what is said after an answer fits one line of the message strip. The two sides of a miss are marked on the net and on your cube, whose plate says "These never touch"
const FOLD_LINE = 36, foldOpp = (a, b) => { const s = `${a[0].toUpperCase() + a.slice(1)} and ${b} are opposite.`; return s.length <= FOLD_LINE ? s : "These two sides are opposite."; };
const CG_NAME = { dot: "big dot", ring: "ring", plus: "plus sign", four: "four dots", sq: "square", conc: "target", arrow: "arrow", tri: "triangle", half: "half-filled face", corner: "corner triangle", tee: "T", edge: "small dot", bar: "bar" };
const ISO = p => [(p[0] - p[2]) * 0.866, -p[1] + (p[0] + p[2]) * 0.5];
const faceKey = (f, R) => { const g = f.g; if (g.p === 1) return g.id; const u = CV.k(R(f.u)); if (g.p === 2) { const w = CV.k(CV.neg(R(f.u))); return g.id + ":" + (u < w ? u : w); } return g.id + ":" + u; };
function cubeDesc(model, R) { const out = []; for (const axis of ["0,1,0", "0,0,1", "1,0,0"]) { const f = model.find(f => CV.k(R(f.n)) === axis); out.push(faceKey(f, R)); } return out.join("|"); }
function cubeSVG(model, R) {
  let out = ""; const S = 30, shade = { "0,1,0": "t", "0,0,1": "l", "1,0,0": "r" };
  for (const f of model) {
    const n = R(f.n), sh = shade[CV.k(n)]; if (!sh) continue;
    const pu = ISO(R(f.u)), pv = ISO(R(f.v)), pn = ISO(n), m = [pu[0] * S / 50, pu[1] * S / 50, pv[0] * S / 50, pv[1] * S / 50, pn[0] * S, pn[1] * S];
    out += `<g transform="matrix(${m.map(x => x.toFixed(3)).join(" ")})"><rect x="-50" y="-50" width="100" height="100" class="cf ${sh}"/>${f.g.s}</g>`;
  }
  return `<svg viewBox="-56 -64 112 128" aria-hidden="true">${out}<path class="ce" d="M0 0L-52-30M0 0L52-30M0 0V60"/></svg>`; // the last line: light on the three edges that face you
}
@include pages/games/cube-fold/net-sheet.js
function makeFold(level) {
  const nets = level === 1 ? NETS.slice(0, 6) : NETS, cells0 = pick(nets);
  // random orientation of the net on the page
  let cells = cells0.map(c => c.slice()); const turns = rnd(0, 3); for (let t = 0; t < turns; t++) cells = cells.map(([r, c]) => [c, -r]);
  if (Math.random() < 0.5) cells = cells.map(([r, c]) => [r, -c]);
  // the sheet always lies with its long side across, as the mat does, so it fills it on every phone (a mere turn: the cubes are turned at random anyway)
  const span = k => Math.max(...cells.map(c => c[k])) - Math.min(...cells.map(c => c[k])); if (span(0) > span(1)) cells = cells.map(([r, c]) => [c, -r]);
  const mr = Math.min(...cells.map(c => c[0])), mc = Math.min(...cells.map(c => c[1])); cells = cells.map(([r, c]) => [r - mr, c - mc]);
  const sym = shuffle(CG.filter(g => g.p === 1)), asym = shuffle(CG.filter(g => g.p > 1)), nA = [0, 2, 4, 6][level - 1];
  const gl = shuffle([...asym.slice(0, nA), ...sym.slice(0, 6 - nA)]);
  const { F, order } = foldNet(cells), model = F.map((f, i) => ({ ...f, g: gl[i] }));
  const real = new Set(CUBE_ROTS.map(R => cubeDesc(model, R)));
  const fakes = {
    swap() { const m = model.map(f => ({ ...f })), i = rnd(0, 5), j = model.findIndex(f => CV.k(f.n) === CV.k(CV.neg(model[i].n))); [m[i].g, m[j].g] = [m[j].g, m[i].g]; return m; },
    swapAdj() { const m = model.map(f => ({ ...f })), i = rnd(0, 5); let j; do j = rnd(0, 5); while (j === i); [m[i].g, m[j].g] = [m[j].g, m[i].g]; return m; },
    turn() { const m = model.map(f => ({ ...f })), c = m.map((f, i) => i).filter(i => m[i].g.p > 1); if (!c.length) return null; const i = pick(c); m[i] = { ...m[i], u: m[i].v, v: CV.neg(m[i].u) }; if (Math.random() < 0.5) m[i] = { ...m[i], u: m[i].v, v: CV.neg(m[i].u) }; return m; },
    mirror() { const M = a => [-a[0] || 0, a[1], a[2]]; return model.map(f => ({ ...f, n: M(f.n), v: M(f.v), u: CV.neg(M(f.u)) })); },
  };
  // the marks are the faces the reason names; view = how to turn the right cube so that you can check them on it
  // classify a wrong view by what actually makes it impossible, so levels and explanations match what you see
  const AX = ["0,1,0", "0,0,1", "1,0,0"], byId = id => model.find(f => f.g.id === id);
  function classify(m, R) {
    const vis = AX.map(ax => m.find(f => CV.k(R(f.n)) === ax)), ids = vis.map(f => f.g.id);
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (CV.k(byId(ids[a]).n) === CV.k(CV.neg(byId(ids[b]).n))) return { cls: "opp", marks: [ids[a], ids[b]], why: foldOpp(CG_NAME[ids[a]], CG_NAME[ids[b]]) };
    const R2 = CUBE_ROTS.find(Q => AX.every((ax, k) => model.find(f => CV.k(Q(f.n)) === ax).g.id === ids[k]));
    const shows = Q => AX.every(ax => ids.includes(model.find(f => CV.k(Q(f.n)) === ax).g.id));
    if (!R2) return { cls: "mirror", marks: ids, view: CUBE_ROTS.find(shows), why: "A mirror image of these three sides." };
    const k = AX.findIndex((ax, k) => faceKey(model.find(f => CV.k(R2(f.n)) === ax), R2) !== faceKey(vis[k], R));
    return { cls: "turn", marks: [ids[Math.max(0, k)]], view: R2, why: `The ${CG_NAME[ids[Math.max(0, k)]]} points the wrong way.` };
  }
  const plan = [["opp", "opp", "opp"], ["opp", "turn", "opp"], ["turn", "mirror", "opp"], ["mirror", "turn", "mirror"]][level - 1];
  const opts = [{ ok: true, m: model, R: pick(CUBE_ROTS) }], seen = new Set([cubeDesc(model, opts[0].R)]);
  for (const want of plan) {
    for (let t = 0; t < 600; t++) {
      const m = fakes[pick(["swap", "swapAdj", "turn", "mirror"])](); if (!m) continue;
      const R = pick(CUBE_ROTS), d = cubeDesc(m, R); if (real.has(d) || seen.has(d)) continue;
      const c = classify(m, R); if (c.cls !== want && t < 500) continue;
      seen.add(d); opts.push({ m, R, kind: c.cls, ...c }); break;
    }
  }
  const o = shuffle(opts);
  return { cells, model, order, opts: o, ans: o.findIndex(x => x.ok), real };
}
G({
  id: "fold", name: "Cube Fold", cat: "spatial", dir: "hi",
  blurb: "Fold a flat paper net into a cube in your head and pick the cube it makes. Later levels add arrows and mirror-image traps.",
  how: "Look at the net, then tap the only cube it can fold into. Faces opposite each other on the cube can never be seen together. 10 puzzles; two right in a row moves you up a level, and higher levels score more.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const LV = LVL(); let lvl = 1, peak = lvl, run = 0, qi = 0, pts = 0, right = 0, cur, locked = false;
    stage.innerHTML = `<div class="status" id="fs"></div><div class="plate qbox"><div class="say" id="fe" aria-live="polite"></div><div class="fnet" id="fn"></div></div><div class="fopts" id="fo"></div>`;
    const fs = $("#fs", stage), fn = $("#fn", stage), fo = $("#fo", stage), fe = $("#fe", stage), lamps = roundLamps(stage, 10);
    function next() {
      if (qi >= 10) { ctx.done(pts, `${right} of 10 correct · reached level ${peak}`); return; }
      cur = makeFold(lvl); locked = false; sayAsk(fe, "Which cube does this fold into?");
      fn.classList.remove("fngot"); fs.innerHTML = `<b>${pts} ${ptsWord(pts)}</b><span class="rdk"> · Puzzle ${qi + 1}/10</span>`; fs.className = "status"; lamps.at(qi);
      fn.innerHTML = netSVG(cur.cells, cur.model);
      fo.innerHTML = cur.opts.map((o, i) => `<button data-i="${i}" aria-label="cube ${i + 1}">${cubeSVG(o.m, o.R)}</button>`).join("");
      SFX.p("fold.deal");
      FX.a($("svg", fn), [{ transform: "translateY(-12px) scale(1.03)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280 }); // the sheet is laid down
      $$("button", fo).forEach((el, k) => FX.a(el, [{ transform: "translateY(16px) scale(.94)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: 250 + k * 60, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
    }
    // the three sides of the cube you can see once it is turned by R
    const shownAt = ["0,1,0", "0,0,1", "1,0,0"], shown = (model, R) => model.map((f, k) => shownAt.includes(CV.k(R(f.n))) ? k : -1);
    // a right answer: where its signs ended up, two where they fit, read off the cube itself
    const foldSeen = o => { const on = ax => CG_NAME[o.m.find(f => CV.k(o.R(f.n)) === ax).g.id], t = on("0,1,0"); const l = on("0,0,1"); return [`${t} on top, ${l} on the left.`, `${t} on top, ${l} left.`, `${t} on top.`].find(s => s.length <= FOLD_LINE).replace(/^./, c => c.toUpperCase()); };
    // a wrong answer: mark the faces the reason names, then fold the net into the right cube, turned so you can check them
    function showWhy(c0, o) {
      const at = (o.marks || []).map(id => c0.model.findIndex(f => f.g.id === id));
      const own = c0.opts[c0.ans].R, opp = o.kind === "opp";
      const views = opp ? CUBE_ROTS : o.kind === "mirror" ? CUBE_ROTS.filter(Q => at.every(k => shown(c0.model, Q).includes(k))) : [o.view || own];
      // the two that never touch are outlined on the cube you picked as well
      if (opp) $$("g", fo.children[c0.opts.indexOf(o)]).forEach((g, k) => { if (o.marks.includes(o.m.filter(f => shownAt.includes(CV.k(o.R(f.n))))[k].g.id)) { const c = g.cloneNode(false); c.setAttribute("class", "cbad"); c.innerHTML = '<rect x="-46" y="-46" width="92" height="92"/>'; g.parentNode.append(c); } });
      at.forEach(k => { const f = $(`.nf[data-f="${k}"]`, fn); f.classList.add("hl"); f.parentNode.appendChild(f); }); // on top, so the whole outline shows
      ctx.t(() => { if (cur === c0) foldAnim($("svg", fn), c0.cells, c0.model, views, { pace: .19, marks: at, apart: opp }); }, FX.ok() ? 60 : 0);
    }
    function answer(i) {
      if (locked || !cur || i < 0 || i > 3) return; locked = true;
      const b = fo.children[i], ok = i === cur.ans, good = fo.children[cur.ans];
      b.classList.add(ok ? "ok" : "no"); good.classList.add("ok");
      if (ok) {
        right++; pts += lvl; run++; SFX.p("fold.ok", lvl); ctx.t(() => fn.classList.add("fngot"), FX.ok() ? 480 : 0);
        FX.a(fn, [{ transform: "none" }, { transform: "translateY(4px)", offset: .4 }, { transform: "none" }], { duration: 170, delay: 490 }); // the closed cube sets down on its mat (looks: themes/lab/screens/answer-won.css)
        FX.a($("svg", b), [{ transform: "none" }, { transform: "translateY(-8px) scale(1.06)", offset: 0.4 }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.3,.9,.3,1)" }); floatPts(b, "+" + lvl); FX.lit(fn.parentNode); foldAnim($("svg", fn), cur.cells, cur.model, [cur.opts[i].R], { pace: .17, marks: shown(cur.model, cur.opts[i].R) });
        if (run >= 2 && lvl < 4) { lvl++; run = 0; peak = Math.max(peak, lvl); ctx.t(() => SFX.p("fold.up"), 300); }
      } else { run = 0; lvl = Math.max(1, lvl - 1); SFX.p("fold.no"); answerTab(good); answerTab(b, { opp: "These never touch", mirror: "Mirror image", turn: "Turned wrong" }[cur.opts[i].kind] || "Not quite", "bad"); keyDrop(b); ctx.t(() => FX.pop(good, 1.06, 320), 300); showWhy(cur, cur.opts[i]); }
      fs.innerHTML = `<b>${pts} ${ptsWord(pts)}</b><span class="rdk"> · Puzzle ${qi + 1}/10</span>`; sayVerdict(fe, ok, ok ? "Correct" : "Not quite", ok ? foldSeen(cur.opts[i]) : cur.opts[i].why || "");
      lamps.set(qi, ok); qi++; ctx.t(next, ok ? 1100 : FX.ok() ? 4200 : 2600);
    }
    fo.onclick = e => { const b = e.target.closest("[data-i]"); if (b) answer(+b.dataset.i); };
    ctx.key(e => { if (/^[1-4]$/.test(e.key)) answer(+e.key - 1); });
    window.IQ_test = { get cur() { return cur; }, get lvl() { return lvl; }, answer };
    next();
  }
});

