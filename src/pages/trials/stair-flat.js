/* ABOUT THIS FILE
   Greek: a trial's stair and the small temple on its landing, drawn like the hill on Progress and the ruins on Today: flat marble in five plain tones,
   the light from the upper left, a hard edge between light and shade. Its colors follow the sky (themes/greek/trials-scene.css, classes sf1 lightest to sf5 darkest, sfr = the room
   behind the columns). Same places as Lab's stair, so the medals stand on both. A part of stair-art.js.
     stairFlat(land, first)  six steps, and the landing with the temple when land is true; first = the first step is where an open trial starts, tinted in the accent
*/
let stairFlatN = 0;
function stairFlat(land, first) {
  const { in: at, w, rise, foot, deep } = STAIR, W = land ? 520 : 380, H = land ? 346 : 232, dx = deep * .22, dy = deep * Math.sin(24 * Math.PI / 180), id = "sfc" + ++stairFlatN, r = v => +v.toFixed(1);
  const shape = (cls, ...p) => `<path class="${cls}" d="M${p.map(q => q.map(r).join(" ")).join("L")}Z"/>`, box = (cls, x0, y0, x1, y1) => `<path class="${cls}" d="M${r(x0)} ${r(y0)}H${r(x1)}V${r(y1)}H${r(x0)}Z"/>`;
  const last = land ? 6 : 5, top = i => H - (foot + i * rise + (i === 6 ? 14 : 0)), left = i => i ? at + i * w : -40, right = i => i === last ? W + 40 : at + (i + 1) * w; let fronts = "", tops = "", lips = "";
  for (let i = 0; i <= last; i++) {
    const x0 = left(i), x1 = right(i), t = top(i), p = i && top(i - 1);
    tops += shape("sf1", [x0, t], [x1, t], [x1 - dx, t - dy], [x0 - dx, t - dy]);
    if (i) tops += shape("sf4", [x0, t], [x0 - dx, t - dy], [x0 - dx, p - dy], [x0, p]); // the side of the next step, and its shade on this tread
    if (i < last) tops += shape("sf2", [x1 - dx - 13, t - dy], [x1 - dx, t - dy], [x1, t], [x1 - 7, t]);
    fronts += `M${x0} ${t}H${x1}V${H}H${x0}Z`;
    lips += box("sf1", x0, t - .7, x1, t + 4.5) + box("sf4", x0, t + 4.5, x1, t + 7) + (i ? box("sf4", x0, t + 7, x0 + 1.6, H) : "");
  }
  // the planes the front is hewn in: long slanting cuts over all the steps, as on Sisyphus's hill
  const cuts = shape("sf3", [-10, H], [62, H - 46], [128, H - 58], [104, H]) + shape("sf3", [150, H], [196, H - 98], [262, H - 124], [246, H - 40], [282, H]) + (land ? shape("sf3", [330, H], [352, H - 118], [404, H - 150], [452, H - 92], [436, H - 28], [470, H]) + shape("sf3", [486, H], [500, H - 74], [540, H - 120], [560, H]) : shape("sf3", [300, H], [330, H - 96], [420, H - 150], [420, H]));
  const step = first ? `<g class="stfirst"><path d="M0 ${r(top(0) - dy)}H${r(right(0) - dx)}L${right(0)} ${top(0)}V${H}H0Z"/><path class="lip" d="M0 ${top(0)}H${right(0)}"/></g>` : "";
  return `<svg class="hart stair sflat" viewBox="0 0 ${W} ${H}" aria-hidden="true"><clipPath id="${id}"><path d="${fronts}"/></clipPath><path class="sf2" d="${fronts}"/><g clip-path="url(#${id})">${cuts}</g>${tops}${lips}${land ? templeFlat(shape) : ""}${step}</svg>`;
}
// the temple: P(x, y, z) = its own right, away from you, up
function templeFlat(shape) {
  const P = (x, y, z) => [441 + x - (27 + y) * .22, 136 - (27 + y) * .4067 - z * .9135], front = (cls, x0, x1, z0, z1, y) => shape(cls, P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1));
  const side = (x, y0, y1, z0, z1) => shape("sf4", P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)), floor = (x, y0, y1, z) => shape("sf1", P(-x, y0, z), P(x, y0, z), P(x, y1, z), P(-x, y1, z));
  let s = shape("sf4", P(-73, -24, 0), P(73, -24, 0), P(84, -34, 0), P(-60, -34, 0)); // its shade on the landing
  s += side(-73, -24, 24, 0, 5) + front("sf2", -73, 73, 0, 5, -24) + floor(73, -24, 24, 5) + side(-67, -21, 21, 5, 10) + front("sf2", -67, 67, 5, 10, -21) + floor(67, -21, 21, 10);
  s += shape("sf5", P(-59, -14, 10), P(-59, 20, 10), P(-59, 20, 76), P(-59, -14, 76)) + front("sfr", -62, 62, 10, 78, 2) + front("sf5", -44, 44, 10, 78, 0) + front("sfr", -10, 10, 10, 58, -1);
  [-59, -35.4, -11.8, 11.8, 35.4, 59].forEach(x => { const y = -14.5, q = (a, za, b, zb, cls, c = -1, d = -1) => shape(cls, P(x + a * c, y, za), P(x + a, y, za), P(x + b, y, zb), P(x + b * d, y, zb));
    s += q(5.6, 12, 4.4, 70, "sf1") + q(5.6, 12, 4.4, 70, "sf3", .1, .1) + q(5.6, 12, 4.4, 70, "sf4", .62, .62) + front("sf2", x - 6.8, x + 6.8, 10, 12.5, y) + shape("sf2", P(x - 4.6, y, 69.500), P(x + 4.6, y, 69.500), P(x + 7.4, y, 74), P(x - 7.4, y, 74)) + front("sf5", x - 4.4, x + 4.4, 67.500, 69.500, y) + front("sf1", x - 7.6, x + 7.6, 73.500, 77, y); });
  const pitch = z => (118 - z) / 26.500 * 72; // half the width of the gable at a height
  s += side(-67, -21, 21, 77, 88) + front("sf2", -67, 67, 77, 88, -21) + front("sf4", -67, 67, 85.500, 88, -21) + front("sf3", -67, 67, 77, 78.500, -21);
  // the roof: the left slope in the light, the right one turned away
  s += shape("sf1", P(-74, -25, 91.500), P(0, -25, 119), P(0, 25, 119), P(-74, 25, 91.500)) + shape("sf3", P(74, -25, 91.500), P(0, -25, 119), P(0, 25, 119), P(74, 25, 91.500));
  s += shape("sf2", P(-73, -25, 91.500), P(73, -25, 91.500), P(0, -25, 118.500)) + shape("sf4", P(-pitch(95.5) + 9, -25, 94.500), P(pitch(95.5) - 9, -25, 94.500), P(0, -25, 113.500)) + shape("sf5", P(-pitch(95.5) + 9, -25, 94.500), P(0, -25, 113.500), P(0, -25, 110.500), P(-pitch(95.5) + 18, -25, 94.500));
  return s + side(-74, -25, 25, 88, 91.800) + front("sf1", -74, 74, 88, 91.800, -25);
}
