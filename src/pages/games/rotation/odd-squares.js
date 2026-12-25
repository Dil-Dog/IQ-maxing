/* ABOUT THIS FILE
   Rotation, after a wrong answer: the shape you picked is laid over the right one on the table. oddFit() finds how: a mirror image lies as a mirror
   shows it, with the line of the mirror (axis); another shape as well as a turn allows. oddMarks() draws what does not match: red = a square too
   many, with a small cross, dashed green = the place where one belongs, and the mirror line. Looks: themes/lab/screens/turntable.css. Listed by rotation.js.
*/
// mine and right: lists of squares. turns: quarter turns of mine; at: mine as it then lies among the squares of right; axis: the mirror line ["x" or "y", where]
function oddFit(mine, right, mirror) {
  const on = new Set(right.map(s => s.join(","))); let best = null, c = mine;
  for (let turns = 0; turns < 4; turns++) {
    for (const [x, y] of c) for (const [p, q] of right) {
      const dx = p - x, dy = q - y; if (mirror && (turns % 2 || (turns ? dx : dy))) continue; // straight across the mirror, not along it
      const at = c.map(([x, y]) => [x + dx, y + dy]), hits = at.filter(s => on.has(s.join(","))).length;
      if (!best || hits > best.hits) best = { hits, turns, at, axis: mirror ? (turns ? ["y", (dy + 1) / 2] : ["x", (dx + 1) / 2]) : null };
    }
    c = polyRot(c);
  }
  return best;
}
// [X, Y]: the point of the squares that lies in the middle of the table; s: the size of a square
function oddMarks(m, right, [X, Y], s) {
  const has = (l, [x, y]) => l.some(q => q[0] === x && q[1] === y), f = v => v.toFixed(2);
  const box = ([x, y], cls, d) => `<rect class="${cls}" x="${f((x + d - X) * s)}" y="${f((y + d - Y) * s)}" width="${f((1 - 2 * d) * s)}" height="${f((1 - 2 * d) * s)}" rx="${f(.1 * s)}"/>`;
  const cross = ([x, y]) => { const a = (x + .5 - X) * s, b = (y + .5 - Y) * s, r = .17 * s; return `<path class="rxx" d="M${f(a - r)} ${f(b - r)}L${f(a + r)} ${f(b + r)}M${f(a + r)} ${f(b - r)}L${f(a - r)} ${f(b + r)}"/>`; };
  const line = m.axis && (m.axis[0] === "x" ? `M${f((m.axis[1] - X) * s)}-51V51` : `M-51 ${f((m.axis[1] - Y) * s)}H51`);
  return right.filter(c => !has(m.at, c)).map(c => box(c, "rgone", .07)).join("") + m.at.filter(c => !has(right, c)).map(c => box(c, "rextra", .02) + cross(c)).join("") + (line ? `<path class="rmirh" d="${line}"/><path class="rmir" d="${line}"/>` : "");
}
