/* ABOUT THIS FILE
   Symbol Code: the drawing of the wheel, used by the end of a round (symbol-code-end.js) and by the results (symbol-code-dial.js). It is the round's key, bent into a ring: nine plates, 1 at the top right and on clockwise, the sign outside and its digit
   inside, all of them upright (a 6 turned round would be a 9). Round their outer edge lie your answers, each with the sign it belongs to: green when you were right, dark red when not, in the order you gave them; every sign has the same number of places, so a longer green row is a sign you met more often.
     codeWheel(tale, key)   tale = [drawing, the digit you gave, right?] for each answer, key = the nine drawings in the order of their digits; gives { svg, right, best (your best before this round, 0 = none), share (of that best) }
     CK                     the wheel's measures on a disc of 360: radius of the signs' middle, size of a sign
   Colors: themes/lab/screens/code-end.css. Listed by symbol-code.js.
*/
const CK = { sign: 141.500, size: 18.500 };
function codeWheel(tale, key) {
  const right = tale.filter(a => a[2]).length, had = S().stats[statKey("coding", "")], best = had && had.best > 0 ? had.best : 0, share = best ? Math.min(1, right / best) : 1;
  const pt = (r, t) => (180 + r * Math.sin(t)).toFixed(2) + " " + (180 - r * Math.cos(t)).toFixed(2), one = 2 * Math.PI / 9;
  const band = (r, q, t, u) => `M${pt(r, t)}A${r} ${r} 0 0 1 ${pt(r, u)}L${pt(q, u)}A${q} ${q} 0 0 0 ${pt(q, t)}Z`;
  const met = key.map(g => tale.filter(a => a[0] === g).length), places = Math.max(6, Math.ceil(best / 9) + 1, ...met), wide = (one - .03) / places, seen = key.map(() => 0);
  const plates = key.map((g, i) => {
    const t = i * one, gap = .008, z = CK.size, [x, y] = pt(CK.sign, t + one / 2).split(" ").map(Number), [tx, ty] = pt(118.500, t + one / 2).split(" ");
    return [`<g class="cksec${i % 2 ? " even" : ""}"><path class="ckrow" d="${band(172.5, 155.500, t + gap, t + one - gap)}"/><path class="cp" d="${band(154.500, 128.500, t + gap, t + one - gap)}"/><path class="cf" d="${band(129, 108, t + gap, t + one - gap)}"/></g>`, `<g class="ckfly" style="transform-origin:${x}px ${y}px"><svg x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}" viewBox="5 5 30 30">${CODE_GL[g]}</svg></g><text x="${tx}" y="${ty}" font-size="19.200" dy=".36em">${i + 1}</text>`];
  });
  const pips = tale.map(([g, , ok]) => { const i = key.indexOf(g), t = i * one + .015 + seen[i]++ * wide; return `<path class="ckp ${ok ? "y" : "n"}" d="${band(172, 156, t + .004, t + wide - .004)}"/>`; });
  return { right, best, share, svg: `<svg viewBox="0 0 360 360"><circle class="track" cx="180" cy="180" r="172"/>${plates.map(p => p[0]).join("")}${pips.join("")}${plates.map(p => p[1]).join("") /* the signs last: they fly in over every plate */}<circle class="mid" cx="180" cy="180" r="107"/></svg>` };
}
