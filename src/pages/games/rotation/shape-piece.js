/* ABOUT THIS FILE
   Rotation: how a shape is drawn. The squares are one solid machined piece: one outline, its edge cut at an angle all round (a chamfer), and a fine
   groove where two squares meet, so you can still count them. The light always comes from straight above on the screen, whatever the turn (a),
   so it gives nothing away. Colors: --b1 --b2 --b3 (themes/lab/screens/turntable.css). Listed by rotation.js.
*/
// the corners of the outline, clockwise, one list per loop (a shape can close round a hole); squares that only touch at a corner stay apart
function polyEdge(cs) {
  const has = new Set(cs.map(c => c.join(","))), from = new Map(), loops = [];
  const add = (x, y, dx, dy) => { const k = x + "," + y; from.set(k, [...(from.get(k) || []), { x, y, dx, dy }]); };
  for (const [x, y] of cs) {
    if (!has.has(x + "," + (y - 1))) add(x, y, 1, 0);
    if (!has.has((x + 1) + "," + y)) add(x + 1, y, 0, 1);
    if (!has.has(x + "," + (y + 1))) add(x + 1, y + 1, -1, 0);
    if (!has.has((x - 1) + "," + y)) add(x, y + 1, 0, -1);
  }
  for (const list of from.values()) while (list.length) {
    const start = list.pop(), loop = []; let e = start;
    for (;;) {
      const x = e.x + e.dx, y = e.y + e.dy, at = from.get(x + "," + y), right = at.findIndex(n => n.dx === -e.dy && n.dy === e.dx);
      if (!at.length || (x === start.x && y === start.y && start.dx === -e.dy && start.dy === e.dx)) { if (start.dx !== e.dx || start.dy !== e.dy) loop.unshift({ ...start, px: e.dx, py: e.dy }); break; }
      const n = at.splice(Math.max(0, right), 1)[0]; if (n.dx !== e.dx || n.dy !== e.dy) loop.push({ ...n, px: e.dx, py: e.dy }); e = n;
    }
    loops.push(loop);
  }
  return loops;
}
// the outline as one path with softly rounded corners. gap: how far it lies inside the squares; P writes a place
function polyBody(cs, P, gap = .012, r = .11) {
  return polyEdge(cs).map(l => l.map((c, i) => { const x = c.x - (c.py + c.dy) * gap, y = c.y + (c.px + c.dx) * gap; return `${i ? "L" : "M"}${P(x - c.px * r, y - c.py * r)}Q${P(x, y)} ${P(x + c.dx * r, y + c.dy * r)}`; }).join("") + "Z").join("");
}
function polySVG(cs, s, a = 0, id = "t") {
  const [cx, cy] = polyMid(cs, a), t = a * Math.PI / 180, S = Math.sin(t), C = Math.cos(t), f = v => v.toFixed(2), P = (x, y) => f((x - cx) * s) + " " + f((y - cy) * s);
  const cut = .13, loops = polyEdge(cs);
  // a corner moved in by d; px,py = the way of the edge before it, dx,dy = of the edge after it (the outside is on their left)
  const inn = (c, d) => [c.x - (c.py + c.dy) * d, c.y + (c.px + c.dx) * d];
  const body = polyBody(cs, P);
  const facets = loops.map(l => l.map((c, i) => {
    const n = l[(i + 1) % l.length], up = -(c.dy * S - c.dx * C); // 1 = the edge faces the light, -1 = it faces down
    return `<path class="${up > .02 ? "rpu" : "rpd"}" fill-opacity="${(up > .02 ? .1 + .34 * up : .16 - .34 * up).toFixed(2)}" d="M${P(c.x, c.y)}L${P(n.x, n.y)}L${P(...inn(n, cut))}L${P(...inn(c, cut))}Z"/>`;
  }).join("")).join("");
  const has = (x, y) => cs.some(c => c[0] === x && c[1] === y);
  const seams = cs.map(([x, y]) => (has(x + 1, y) ? `M${P(x + 1, y)}V${f((y + 1 - cy) * s)}` : "") + (has(x, y + 1) ? `M${P(x, y + 1)}H${f((x + 1 - cx) * s)}` : "")).join("");
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true" style="--blk:url(#blk${id});--sx:${(3 * S).toFixed(1)}px;--sy:${(3 * C).toFixed(1)}px"><defs><linearGradient id="blk${id}" gradientUnits="userSpaceOnUse" x1="${f(-46 * S)}" y1="${f(-46 * C)}" x2="${f(46 * S)}" y2="${f(46 * C)}"><stop offset="0"/><stop offset=".5"/><stop offset="1"/></linearGradient><clipPath id="rpc${id}"><path d="${body}"/></clipPath></defs>`
    + `<path class="rpb" d="${body}"/><g clip-path="url(#rpc${id})">${facets}<path class="rpl" transform="translate(${f(1.1 * S)} ${f(1.1 * C)})" d="${seams}"/><path class="rps" d="${seams}"/></g></svg>`;
}
