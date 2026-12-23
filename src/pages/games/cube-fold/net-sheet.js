/* ABOUT THIS FILE
   Cube Fold: the paper net, lying flat. One sheet of white card, cut out in one piece: the paper's edge below it, a pressed crease between
   two squares, and the flaps at the ends bent a little down, away from you, the way they will fold. A flap that tips toward the light is
   brighter, one that tips away is darker. Also used by the how-to picture. Listed by cube-fold.js.
*/
let netSheets = 0; // every sheet names its own shades, so two on one page never share
// a square in its own box of 100; the far end of a flap is a little narrower and nearer. The letter is the way the flap points
const NET_CUT = {
  "": "M-50-50H50V50H-50Z", n: "M-50 50V49L-47.5-48H47.5L50 49V50Z", s: "M-50-50V-49L-47.5 48H47.5L50-49V-50Z",
  e: "M-50-50H-49L48-47.5V47.5L-49 50H-50Z", w: "M50-50H49L-48-47.5V47.5L49 50H50Z"
};
// shade along a flap: x1 y1 x2 y2 from the crease to its end, how dark at the crease, how dark at the end
const NET_SHADE = { n: [0, 1, 0, 0, .13, 0], s: [0, 0, 0, 1, .05, .17], e: [0, 0, 1, 0, .09, .06], w: [1, 0, 0, 0, .09, .06] };
function netSVG(cells, model) {
  const W = Math.max(...cells.map(c => c[1])) + 1, H = Math.max(...cells.map(c => c[0])) + 1, s = 40, id = "ns" + ++netSheets;
  const has = (r, c) => cells.some(x => x[0] === r && x[1] === c);
  // a flap points away from its only neighbour; squares in the middle of the sheet point nowhere
  const flap = ([r, c]) => { const at = [has(r + 1, c) && "n", has(r - 1, c) && "s", has(r, c - 1) && "e", has(r, c + 1) && "w"].filter(Boolean); return at.length === 1 ? at[0] : ""; };
  const ways = cells.map(flap), at = ([r, c]) => `translate(${c * s + s / 2} ${r * s + s / 2}) scale(${s / 100})`;
  const stop = (o, a) => `<stop offset="${o}" stop-color="#17171B" stop-opacity="${a.toFixed(3)}"/>`;
  const shades = Object.entries(NET_SHADE).map(([k, [x1, y1, x2, y2, a, b]]) => `<linearGradient id="${id}${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stop(0, a)}${stop(.22, (a + b) / 2.6)}${stop(1, b)}</linearGradient>`).join("");
  // creases: a fine dark groove with its lit lip beside it
  const folds = k => cells.map(([r, c]) => (has(r, c + 1) ? `M${(c + 1) * s + k} ${r * s + .6}v${s - 1.2}` : "") + (has(r + 1, c) ? `M${c * s + .6} ${(r + 1) * s + k}h${s - 1.2}` : "")).join("");
  const edge = dy => cells.map((c, i) => `<path transform="translate(0 ${dy}) ${at(c)}" d="${NET_CUT[ways[i]]}"/>`).join("");
  const face = (c, i) => `<g class="nf" data-f="${i}" transform="${at(c)}"><path d="${NET_CUT[ways[i]]}" class="cf n"/>${ways[i] ? `<path d="${NET_CUT[ways[i]]}" fill="url(#${id}${ways[i]})"/>` : ""}${model[i].g.s}</g>`;
  return `<svg viewBox="-2 -2 ${W * s + 4} ${H * s + 7}" style="aspect-ratio:${(W * s + 4) / (H * s + 7)}" aria-hidden="true"><defs>${shades}</defs>`
    + `<g class="nside">${edge(2.6)}${edge(1.3)}</g>${cells.map(face).join("")}<path class="ncrease" d="${folds(0)}"/><path class="ncrease lip" d="${folds(.8)}"/></svg>`;
}
