/* ABOUT THIS FILE
   Rotation, after a wrong answer: which squares of the shape you picked do not match the right one. oddSquares() lays the two over each other as well
   as a turn allows; polyMarks() draws the squares that are left over on the picked shape. Looks: themes/lab/screens/turntable.css. Listed by rotation.js.
*/
// mine and right: lists of squares. turns: the quarter turns of mine that fit best; extra: squares only mine has; gone: squares it lacks, both as places on mine before the turn
function oddSquares(mine, right) {
  let best = null, c = mine;
  for (let turns = 0; turns < 4; turns++) {
    for (const [x, y] of c) for (const [p, q] of right) {
      const dx = p - x, dy = q - y, on = new Set(c.map(([x, y]) => (x + dx) + "," + (y + dy))), hits = right.filter(s => on.has(s.join(","))).length;
      if (!best || hits > best.hits) best = { hits, turns, dx, dy };
    }
    c = polyRot(c);
  }
  const has = (l, [x, y]) => l.some(s => s[0] === x && s[1] === y), back = ([x, y]) => { let s = [[x - best.dx, y - best.dy]]; for (let k = best.turns; k < 4 && best.turns; k++) s = polyRot(s); return s[0].map(v => v || 0); };
  const at = right.map(back); // the right shape, as it would lie on mine
  return { turns: best.turns, extra: mine.filter(s => !has(at, s)), gone: at.filter(s => !has(mine, s)) };
}
function polyMarks(cs, s, a, { extra, gone }) {
  const [cx, cy] = polyMid(cs, a), box = ([x, y], cls, d) => `<rect class="${cls}" x="${((x + d - cx) * s).toFixed(2)}" y="${((y + d - cy) * s).toFixed(2)}" width="${((1 - 2 * d) * s).toFixed(2)}" height="${((1 - 2 * d) * s).toFixed(2)}" rx="${(.1 * s).toFixed(2)}"/>`;
  return gone.map(c => box(c, "rgone", .07)).join("") + extra.map(c => box(c, "rextra", .02)).join("");
}
