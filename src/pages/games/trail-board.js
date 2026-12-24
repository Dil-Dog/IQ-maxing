/* ABOUT THIS FILE
   What Trail's board is made of: a plate in every cell, and where the way is closed a slim bright bar in the joint between two plates
   (trailBed, drawn once). On top lies the rope you pull over the plates: twisted strands, round bends, and a steel tip at the end
   you hold (trailRope). Cells can be taller than wide: H is their height when their width is 100. Listed by trail.js. Looks: themes/lab/screens/trail-look.css.
*/
const trailCtr = (n, i, H = 100) => [(i % n) * 100 + 50, (Math.floor(i / n) + 0.5) * H];
function trailBed(n, walls, H = 100) {
  const W = n * 100, plate = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  let cells = "", bars = "";
  for (let i = 0; i < n * n; i++) { const [x, y] = trailCtr(n, i, H); cells += plate(x - 47, y - H / 2 + 3, 94, H - 6, 13); }
  // a bar belongs to one side of one cell, and stops short of the cell's corners: both ends are the same and it never leaves the frame
  walls.forEach(w => {
    const [a, b] = w.split("-").map(Number), [x, y] = trailCtr(n, a, H);
    bars += b === a + 1 ? `M${x + 50} ${y - H / 2 + 14}v${H - 28}` : `M${x - 36} ${y + H / 2}h72`;
  });
  const lay = (d, names, kind) => names.split(" ").map(c => `<path class="${kind} ${c}" d="${d}"/>`).join("");
  return `<svg class="trbed" viewBox="0 0 ${W} ${n * H}" aria-hidden="true">` + lay(cells, "cside clit cface", "tcell") + lay(bars, "seat side face", "gate") + `</svg>`;
}
// the middle line of the rope through some points, with round bends: { L: its length, at(s): [x, y, direction x, direction y], d: the same as a path }
function trailLine(P, R = 40) {
  P = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.5); // the end may still stand on the point before it
  const parts = []; let L = 0, d = "", [x, y] = P[0];
  const line = (X, Y) => { const l = Math.hypot(X - x, Y - y); if (l > 0.01) { const u = (X - x) / l, v = (Y - y) / l, a = x, b = y; parts.push([L, l, s => [a + u * s, b + v * s, u, v]]); L += l; d += `L${X.toFixed(1)} ${Y.toFixed(1)}`; } x = X; y = Y; };
  d = `M${x} ${y}`;
  for (let i = 1; i < P.length; i++) {
    const [cx, cy] = P[i], nx = P[i + 1]; if (!nx) { line(cx, cy); break; }
    const l1 = Math.hypot(cx - P[i - 1][0], cy - P[i - 1][1]), l2 = Math.hypot(nx[0] - cx, nx[1] - cy), u = (cx - P[i - 1][0]) / l1, v = (cy - P[i - 1][1]) / l1, U = (nx[0] - cx) / l2, V = (nx[1] - cy) / l2, turn = u * V - v * U;
    if (Math.abs(turn) < 0.5) { line(cx, cy); continue; }
    const r = Math.min(R, l1 / 2, l2 / 2); line(cx - u * r, cy - v * r); // a quarter circle, round the point inside the bend
    const ox = x + U * r, oy = y + V * r, l = r * Math.PI / 2;
    parts.push([L, l, s => { const t = s / r, c = Math.cos(t), n = Math.sin(t); return [ox - U * r * c + u * r * n, oy - V * r * c + v * r * n, u * c + U * n, v * c + V * n]; }]); L += l;
    x = cx + U * r; y = cy + V * r; d += `A${r} ${r} 0 0 ${turn > 0 ? 1 : 0} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const at = s => { let k = parts.length - 1; while (k > 0 && parts[k][0] > s) k--; return parts.length ? parts[k][2](s - parts[k][0]) : [x, y, 1, 0]; };
  return { L, at, d };
}
// a length of rope from s0 to s1 along the line: shadow, body, the grooves between its strands, a light on every strand, and the light from above
function trailRope(ln, PITCH = 18.5, LEAD = 28, fine = 1) {
  if (ln.L < 1) return "";
  const w = 21; let cut = "", hi = "";
  const pt = (s, o) => { const [x, y, u, v] = ln.at(ln.loop ? s : Math.max(0, Math.min(ln.L, s))); return `${(x - v * o).toFixed(1)} ${(y + u * o).toFixed(1)}`; };
  // a strand runs over the rope from one side to the other, slowest at the sides, as on a round thing
  const strand = (s, a, b, N) => { let d = ""; for (let k = 0; k <= N; k++) { const t = a + (b - a) * k / N; d += (k ? "L" : "M") + pt(s + LEAD * t, -w * Math.cos(Math.PI * t)); } return d; };
  for (let s = 0; s < ln.L; s += PITCH) { cut += strand(s, 0.04, 0.96, 6 * fine); hi += strand(s + PITCH / 2, 0.3, 0.66, 3 * fine); }
  return ["fall", "side", "body"].map(c => `<path class="cord ${c}" d="${ln.d}"/>`).join("") + `<path class="cord twist" d="${cut}"/><path class="cord glint" d="${hi}"/><path class="cord sheen" d="${ln.d}"/>`;
}
// the steel tip the finger pulls: it lies the way the rope runs
function trailTip([x, y, u, v]) {
  const d = `M${(x - u * 8).toFixed(1)} ${(y - v * 8).toFixed(1)}L${(x + u * 14).toFixed(1)} ${(y + v * 14).toFixed(1)}`, band = `M${(x - u * 21).toFixed(1)} ${(y - v * 21).toFixed(1)}l${(u * 9).toFixed(1)} ${(v * 9).toFixed(1)}`;
  return `<g class="trtip">` + ["tfall", "tside", "tbody", "tshine"].map(c => `<path class="${c}" d="${d}"/>`).join("") + `<path class="tband" d="${band}"/></g>`;
}
// the turn of rope that lies round the 1, in the middle of its cell; before the first step its steel tip lies on it, ready to be taken.
// Its strands are closer and finer than on the straight rope, as they are where a rope is bent this tight
function trailCoil([x, y], tip) {
  const L = 148, r = L / 2 / Math.PI, at = s => { const c = Math.cos(s / r), n = Math.sin(s / r); return [x + r * c, y + r * n, -n, c]; }, arc = (a, b) => `M${[a, b].map(t => `${(x + r * Math.cos(t)).toFixed(1)} ${(y + r * Math.sin(t)).toFixed(1)}`).join(`A${r} ${r} 0 0 1 `)}`;
  return `<g class="trcoil">${trailRope({ L, at, loop: true, d: `M${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z` }, 148 / 12, 17, 2)}${tip ? `<g class="trtip">${["tfall", "tside", "tbody", "tshine"].map(c => `<path class="${c}" d="${arc(1.25, 1.75)}"/>`).join("")}<path class="tband" d="${arc(0.36, 0.7)}"/></g>` : ""}</g>`;
}
// path = the cells so far; tip = false where the rope ends under a number
function trailCord(n, path, tip = false, H = 100) {
  if (path.length < 2) return "";
  const ln = trailLine(path.map(i => trailCtr(n, i, H))); return trailRope(ln) + (tip ? trailTip(ln.at(ln.L)) : "");
}
