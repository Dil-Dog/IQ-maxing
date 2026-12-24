/* ABOUT THIS FILE
   The faces of the Pairs cards: six thick shapes in three colors, drawn as solids like Today's big pictures (heroKit in
   components/hero-art/solids.js). Color is never the only difference: graphite ones are plain, blue ones carry a white
   piece of the same shape, amber ones have a hole. Listed by pairs.js. Looks: themes/lab/screens/pairs-look.css.
*/
const CARD_SHAPES = {
  circle: f => hDisc(60 * f), square: f => hBox(110 * f, 114 * f, 15 * f),
  triangle: f => [[-67, -56], [67, -56], [0, 74]].map(p => p.map(v => v * f)),
  diamond: f => [[0, -78], [64, 0], [0, 78], [-64, 0]].map(p => p.map(v => v * f)),
  hexagon: f => Array.from({ length: 6 }, (_, i) => [66 * f * Math.cos(i * Math.PI / 3), 70 * f * Math.sin(i * Math.PI / 3)]),
  star: f => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 38 : 73) * f; return [r * Math.cos(a), r * 1.08 * Math.sin(a) - 4 * f]; }),
};
const CARD_FACES = {};
function cardFace(kind, c) {
  const key = kind + c + heroFlat; if (CARD_FACES[key]) return CARD_FACES[key]; // both cards of a pair, and the caught one, are the same picture
  const k = heroKit({ yaw: 0, pitch: 58, cx: 80, cy: 90 }), out = CARD_SHAPES[kind], low = kind === "triangle" ? { y: -10 } : {};
  k.shade(out(1), { x: 2, y: -12, z: -1 }, { lay: 0, soft: 5, dark: .4 });
  k.block(out(1), 34, c ? "a" : "g", {}, { bevel: 7, top: c ? .06 : .1, side: c ? 0 : .04 });
  if (c === 1) k.block(out(.48), 11, "w", { ...low, z: 34.2 }, { bevel: 2, lay: 4 });
  if (c === 2) k.mark(`<path d="M${out(.48).map(([x, y]) => x.toFixed(1) + " " + (-y).toFixed(1)).join("L")}Z" stroke="#FFF" stroke-opacity=".45" stroke-width="2.5"/>`, { ...low, z: 34.2 }, "#2A1B06", { lay: 4 });
  return CARD_FACES[key] = k.svg("cface c" + c).replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="10 2 140 152"');
}
