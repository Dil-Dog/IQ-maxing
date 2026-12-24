/* ABOUT THIS FILE
   Cube Fold: animate the net folding up into the right cube, which ends as large as the display allows. After a wrong answer it also marks
   the faces the reason talks about, and turns the cube the way that keeps them in sight (bestView). Two opposite sides come off the cube at the end,
   one to each side, on one axis through its middle, so you see that they can never touch.
*/
/* ---------- Cube Fold: animate the net folding up into the correct cube ---------- */
const V3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
V3.norm = a => V3.mul(a, 1 / Math.hypot(a[0], a[1], a[2]));
V3.rot = (q, o, k, t) => { const v = V3.sub(q, o), c = Math.cos(t), s = Math.sin(t); return V3.add(o, V3.add(V3.add(V3.mul(v, c), V3.mul(V3.cross(k, v), s)), V3.mul(k, V3.dot(k, v) * (1 - c)))); };
const QT = {
  fromM(m) { const [[a, b, c], [d, e, f], [g, h, i]] = m, tr = a + e + i; let w, x, y, z;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (h - f) / s; y = (c - g) / s; z = (d - b) / s; }
    else if (a > e && a > i) { const s = Math.sqrt(1 + a - e - i) * 2; w = (h - f) / s; x = s / 4; y = (b + d) / s; z = (c + g) / s; }
    else if (e > i) { const s = Math.sqrt(1 + e - a - i) * 2; w = (c - g) / s; x = (b + d) / s; y = s / 4; z = (f + h) / s; }
    else { const s = Math.sqrt(1 + i - a - e) * 2; w = (d - b) / s; x = (c + g) / s; y = (f + h) / s; z = s / 4; }
    return [w, x, y, z]; },
  toM([w, x, y, z]) { return [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]; },
  slerp(a, b, t) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map(x => -x); d = -d; }
    if (d > 0.9995) { const r = a.map((x, i) => x + (b[i] - x) * t), n = Math.hypot(...r); return r.map(x => x / n); }
    const th = Math.acos(d), s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s; return a.map((x, i) => x * wa + b[i] * wb); },
};
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// pace: 1 = slowly; .19 = 600 ms, after a wrong answer; .17 = 520 ms, after a right answer. views: the ways the cube may end up turned; the best one is taken
// marks: the faces to outline; apart: they are opposite sides, and come off the cube. With motion off, only the last picture is drawn
function foldAnim(svg, cells, model, views, { pace = 1, marks = [], apart = false } = {}) {
  if (!svg) return;
  const at = new Map(cells.map((c, i) => [c.join(","), i])), par = [-1], order = [0], kids = cells.map(() => []), depth = [0], seen = new Set([0]);
  for (let qi = 0; qi < order.length; qi++) { const i = order[qi], [r, c] = cells[i]; for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const j = at.get((r + dr) + "," + (c + dc)); if (j === undefined || seen.has(j)) continue; seen.add(j); par[j] = i; kids[i].push(j); depth[j] = depth[i] + 1; order.push(j); } }
  const subtree = i => [i, ...kids[i].flatMap(subtree)], subs = cells.map((_, i) => subtree(i)), D = Math.max(...depth);
  // flat sheet: x = col, y = -row, printed side facing +z
  const flat = cells.map(([r, c]) => ({ ctr: [c + .5, -r - .5, 0], u: [c + 1, -r - .5, 0], v: [c + .5, -r - 1, 0], nrm: [c + .5, -r - .5, 1], cs: [[c, -r, 0], [c + 1, -r, 0], [c + 1, -r - 1, 0], [c, -r - 1, 0]] }));
  const hinge = cells.map((_, j) => { if (j === 0) return null; const i = par[j], [ri, ci] = cells[i], [rj, cj] = cells[j];
    if (rj === ri) { const x = Math.max(ci, cj); return [[x, -ri, 0], [x, -ri - 1, 0]]; } const y = -Math.max(ri, rj); return [[ci, y, 0], [ci + 1, y, 0]]; });
  // which way each flap turns so it ends up behind its parent
  const sign = cells.map((_, j) => { if (!j) return 0; const [a, b] = hinge[j], k = V3.norm(V3.sub(b, a)); return V3.rot(flat[j].ctr, a, k, Math.PI / 2)[2] < 0 ? 1 : -1; });
  const W = Math.max(...cells.map(c => c[1])) + 1, H = Math.max(...cells.map(c => c[0])) + 1, flatC = [W / 2, -H / 2, 0];
  const flatCen = flat.reduce((s, f) => V3.add(s, f.ctr), [0, 0, 0]).map(x => x / 6);
  // camera: start looking straight at the sheet, end in the same isometric view as the answer cards, turned by R
  const C1 = [[1 / Math.SQRT2, 0, -1 / Math.SQRT2], [1 / Math.sqrt(6), -2 / Math.sqrt(6), 1 / Math.sqrt(6)], [-1 / Math.sqrt(3), -1 / Math.sqrt(3), -1 / Math.sqrt(3)]];
  const q0 = QT.fromM([[1, 0, 0], [0, -1, 0], [0, 0, -1]]), camera = R => { const Rc = [R([1, 0, 0]), R([0, 1, 0]), R([0, 0, 1])]; return QT.fromM(C1.map(row => [0, 1, 2].map(j => V3.dot(row, Rc[j])))); };
  // the paper when it is folded by tf (0 flat, 1 closed): every square with its middle, its two directions, its printed side and its corners
  function paper(tf) {
    const P = flat.map(f => ({ ctr: f.ctr, u: f.u, v: f.v, nrm: f.nrm, cs: f.cs })), span = 1 + 0.22 * (D - 1);
    for (const j of order.slice(1)) {
      const pj = easeIO(Math.max(0, Math.min(1, tf * span - 0.22 * (depth[j] - 1)))); if (!pj) continue;
      // hinge points move with the parent: rebuild them from the parent's current frame
      const i = par[j], fi = P[i], f0 = flat[i], ex = V3.sub(fi.u, fi.ctr), ey = V3.sub(fi.v, fi.ctr), ez = V3.sub(fi.nrm, fi.ctr);
      const place = q => V3.add(fi.ctr, V3.add(V3.add(V3.mul(ex, (q[0] - f0.ctr[0]) * 2), V3.mul(ey, -(q[1] - f0.ctr[1]) * 2)), V3.mul(ez, q[2])));
      const a = place(hinge[j][0]), b = place(hinge[j][1]), k = V3.norm(V3.sub(b, a)), th = sign[j] * pj * Math.PI / 2;
      for (const s of subs[j]) { const f = P[s]; P[s] = { ctr: V3.rot(f.ctr, a, k, th), u: V3.rot(f.u, a, k, th), v: V3.rot(f.v, a, k, th), nrm: V3.rot(f.nrm, a, k, th), cs: f.cs.map(p => V3.rot(p, a, k, th)) }; }
    }
    return P;
  }
  // of all the ways the cube may end up, the one in which the printed sides, the marked ones most of all, face you all the way (and opposite sides end up left and right)
  const FOLD = 1500 * pace, TURN = 1300 * pace, TOTAL = FOLD + 250 * pace + TURN, turned = el => easeIO(Math.max(0, Math.min(1, (el - FOLD * 0.12) / TURN)));
  function bestView() {
    if (views.length < 2) return views[0];
    const at = [.3, .45, .6, .75].map(k => k * TOTAL), papers = at.map(el => paper(Math.min(1, el / FOLD)));
    const worth = R => { const q = camera(R); return (apart && !R(model[marks[0]].n)[1] ? 1 : 0) + papers.reduce((sum, P, k) => { const M = QT.toM(QT.slerp(q0, q, turned(at[k]))); return sum + P.reduce((x, f, i) => x + Math.max(0, -V3.dot(M[2], V3.sub(f.nrm, f.ctr))) * (marks.includes(i) ? 1.5 : .3), 0); }, 0); };
    return views.map(R => [worth(R), R]).sort((a, b) => b[0] - a[0])[0][1];
  }
  const R = bestView(), q1 = camera(R);
  const S = 40, ox = W * 20, oy = H * 20; // net svg units: 40 per cell, origin at the net's top-left
  const layer = document.createElementNS("http://www.w3.org/2000/svg", "g"); layer.setAttribute("class", "fold3d"); svg.appendChild(layer); svg.classList.add("folding");
  // the folded cube fills the display: its outline (and the face behind it) measured in edges, then the biggest edge that fits
  const box = { width: svg.clientWidth, height: svg.clientHeight }, k = Math.max((W * S + 4) / box.width, (H * S + 7) / box.height) || 1, GAP = 0.74;
  let x0 = -0.707, x1 = 0.707, y0 = -0.816, y1 = 0.816;
  if (apart) for (const m of marks) { const n = R(model[m].n), sx = (n[0] - n[2]) * 0.707, sy = (n[0] + n[2]) * 0.408 - n[1] * 0.816, g = 0.5 + GAP, w = n[1] ? 0.707 : 0.354, h = n[1] ? 0.408 : 0.612; x0 = Math.min(x0, sx * g - w); x1 = Math.max(x1, sx * g + w); y0 = Math.min(y0, sy * g - h); y1 = Math.max(y1, sy * g + h); }
  const big = Math.min(box.width * k * 0.92 / (x1 - x0), (box.height * k * 0.96 || 60) / (y1 - y0)), midX = -(x0 + x1) / 2 * big, midY = -(y0 + y1) / 2 * big;
  const still = !FX.ok(), T0 = performance.now();
  let crease = 0, last = T0, done = 200 * pace / .17 * .35; // done: ms of the fold drawn so far; it starts a little way in, for the first ms show nothing. A slow phone skips no part of it: one picture is never more than 45 ms on
  function frame(now) {
    if (!svg.isConnected) return;
    done += Math.min(45, Math.max(0, now - last)); last = now; const el = still ? TOTAL : done, tf = Math.min(1, el / FOLD), tt = turned(el);
    const P = paper(tf);
    if (!still && tf >= 0.5 && crease === 0) { crease = 1; SFX.p("fold.crease"); }
    if (tf >= 1 && crease === 1) { crease = 2; SFX.p("fold.close"); }
    const cen = P.reduce((s, f) => V3.add(s, f.ctr), [0, 0, 0]).map(x => x / 6), mix = easeIO(Math.min(1, el / (FOLD + TURN * 0.3))), C = cen, offX = (flatCen[0] - flatC[0]) * S * (1 - mix), offY = -(flatCen[1] - flatC[1]) * S * (1 - mix);
    const M = QT.toM(QT.slerp(q0, q1, tt)), sc = S + (big - S) * tt;
    const pr = p => { const d = V3.sub(p, C); return [ox + offX + midX * tt + V3.dot(M[0], d) * sc, oy + offY + midY * tt + V3.dot(M[1], d) * sc, V3.dot(M[2], d)]; };
    // the two opposite sides leave the cube as it closes
    const away = !apart ? 0 : easeIO(Math.max(0, Math.min(1, (el - FOLD) / (TOTAL - FOLD))));
    if (away) for (const m of marks) { const f = P[m], d = V3.mul(V3.sub(f.nrm, f.ctr), GAP * away), mv = q => V3.add(q, d); P[m] = { ctr: mv(f.ctr), u: mv(f.u), v: mv(f.v), nrm: mv(f.nrm), cs: f.cs.map(mv) }; }
    // and a thin axis joins them through the middle of the cube: whole where you see it, dotted inside
    const far = away > .5 ? marks.slice().sort((a, b) => pr(P[b].ctr)[2] - pr(P[a].ctr)[2]) : [], rod = (a, b, cls) => `<path class="faxis${cls}" d="M${a.slice(0, 2).map(v => v.toFixed(2)).join(" ")}L${b.slice(0, 2).map(v => v.toFixed(2)).join(" ")}"/>`;
    const ends = far.map(m => { const f = P[m], n = V3.sub(f.nrm, f.ctr); return [pr(f.ctr), pr(V3.sub(f.ctr, V3.mul(n, GAP * away)))]; });
    const axis = i => i === far[0] ? rod(ends[0][0], ends[0][1], "") : "", inside = i => i === far[1] ? rod(ends[0][0].map((v, k) => (v + ends[0][1][k]) / 2), ends[1][1], " in") + rod(ends[1][1], ends[1][0], "") : "";
    const edge = f => marks.includes(f.i) ? `<path d="M${f.cs.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L")}Z" class="fmark"/>` : "";
    const faces = P.map((f, i) => { const c = pr(f.ctr), u = pr(f.u), v = pr(f.v), n = pr(f.nrm); return { i, c, u, v, front: n[2] - c[2] < 0, dark: ((x, y) => Math.max(0, x) * 0.42 + Math.max(0, -x) * 0.2 + Math.max(0, y) * 0.06)((n[0] - c[0]) / sc, (n[1] - c[1]) / sc), depth: c[2], cs: f.cs.map(pr) }; }).sort((a, b) => b.depth - a.depth);
    layer.innerHTML = faces.map(f => {
      const poly = inside(f.i) + `<path d="M${f.cs.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L")}Z" class="cf ${f.front ? "n" : away && marks.includes(f.i) ? "bk out" : "bk"}"/>`;
      const seen = f.front || (away && marks.includes(f.i)) ? 1 : 1 - easeIO(Math.max(0, Math.min(1, tf * 2.5 - 1.5))); if (!seen) return poly;
      const m = [(f.u[0] - f.c[0]) / 50, (f.u[1] - f.c[1]) / 50, (f.v[0] - f.c[0]) / 50, (f.v[1] - f.c[1]) / 50, f.c[0], f.c[1]];
      // a side seen from behind carries its mark too, so none swings past blank; it is gone when the cube closes, for the inside has no marks. The mark lies over the shade, so it keeps its own color on every side, as on the cubes below
      return poly + `<path d="M${f.cs.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L")}Z" class="shade" style="opacity:${f.front ? f.dark.toFixed(3) : 0}"/>${axis(f.i)}<g transform="matrix(${m.map(x => x.toFixed(3)).join(" ")})"${seen < 1 ? ` opacity="${seen.toFixed(2)}"` : ""}>${model[f.i].g.s}</g>` + (f.front ? "" : edge(f));
    }).join("") + faces.filter(f => f.front).map(edge).join(""); // the outlines last, whole, over every face
    if (el < TOTAL) requestAnimationFrame(frame);
  }
  frame(T0); // the first picture at once, so the mat is never empty
}

