/* ABOUT THIS FILE
   Rotation, after a wrong answer: the shape you picked under the outline of the right one. oddFit() lays the two over each other as well
   as a turn allows; polyOver() draws the outline of the right shape in that place. Looks: themes/lab/screens/turntable.css. Listed by rotation.js.
*/
// mine and right: lists of squares. turns: the quarter turns of mine that fit best; at: the right shape as it then lies on mine, in mine's own places
function oddFit(mine, right) {
  let best = null, c = mine;
  for (let turns = 0; turns < 4; turns++) {
    for (const [x, y] of c) for (const [p, q] of right) {
      const dx = p - x, dy = q - y, on = new Set(c.map(([x, y]) => (x + dx) + "," + (y + dy))), hits = right.filter(s => on.has(s.join(","))).length;
      if (!best || hits > best.hits) best = { hits, turns, dx, dy };
    }
    c = polyRot(c);
  }
  const back = ([x, y]) => { let s = [[x - best.dx, y - best.dy]]; for (let k = best.turns; k < 4 && best.turns; k++) s = polyRot(s); return s[0].map(v => v || 0); };
  return { turns: best.turns, at: right.map(back) };
}
// cs, s and a as in polySVG: the piece the outline lies on
function polyOver(cs, s, a, at) {
  const [cx, cy] = polyMid(cs, a);
  return `<path d="${polyBody(at, (x, y) => ((x - cx) * s).toFixed(2) + " " + ((y - cy) * s).toFixed(2), 0)}"/>`;
}
