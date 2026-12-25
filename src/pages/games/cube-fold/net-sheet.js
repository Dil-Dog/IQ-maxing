/* ABOUT THIS FILE
   Cube Fold: the paper net on the cutting mat. One sheet of white card, cut out in one piece, already creased: its flaps bend down, away
   from you, the way they will fold, so their ends rest on the mat and hold the middle of the sheet a little above it. The shadow shows
   that height: deep under the middle, running out to nothing at the end of a flap. A flap that tips toward the light is brighter, one
   that tips away is darker. Also used by the how-to picture. Listed by cube-fold.js.
*/
let netSheets = 0; // every sheet names its own shades, so two on one page never share
// a square in its own box of 100; the far end of a flap is narrower and nearer (12 degrees down). The letter is the way the flap points
const NET_CUT = {
  "": "M-50-50H50V50H-50Z", n: "M-50 50V49.500L-46.500-46.500H46.500L50 49.500V50Z", s: "M-50-50V-49.500L-46.500 46.500H46.500L50-49.500V-50Z",
  e: "M-50-50H-49.500L46.500-46.500V46.500L-49.500 50H-50Z", w: "M50-50H49.500L-46.500-46.500V46.500L49.500 50H50Z"
};
// where each square's shadow falls: as far below the paper as the paper is above the mat
const NET_CAST = {
  "": "M-49-40H49V66H-49Z", n: "M-49 66V40L-46-46H46L49 40V66Z", s: "M-49-40V-30L-47 49H47L49-30V-40Z",
  e: "M-50-40L47-45V50L-50 66Z", w: "M50-40L-47-45V50L50 66Z"
};
// shade along a flap: x1 y1 x2 y2 from the crease to its end, how dark at the crease, how dark at the end
const NET_SHADE = { n: [0, 1, 0, 0, .15, .02], s: [0, 0, 0, 1, .10, .27], e: [0, 0, 1, 0, .14, .11], w: [1, 0, 0, 0, .14, .11] };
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
  const cast = cells.map((c, i) => `<path transform="${at(c)}" d="${NET_CAST[ways[i]]}"/>`).join("");
  const face = (c, i) => `<g class="nf" data-f="${i}" transform="${at(c)}"><path d="${NET_CUT[ways[i]]}" class="cf n"/>${ways[i] ? `<path d="${NET_CUT[ways[i]]}" fill="url(#${id}${ways[i]})"/>` : ""}${model[i].g.s}</g>`;
  return `<svg viewBox="-2 -2 ${W * s + 4} ${H * s + 7}" style="aspect-ratio:${(W * s + 4) / (H * s + 7)}" aria-hidden="true"><defs>${shades}<filter id="${id}b" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="1.7"/></filter></defs><g class="ncast" filter="url(#${id}b)">${cast}</g>`
    + `<g class="nside">${edge(1.5)}${edge(.8)}</g>${cells.map(face).join("")}<path class="ncrease" d="${folds(0)}"/><path class="ncrease lip" d="${folds(.8)}"/></svg>`;
}
