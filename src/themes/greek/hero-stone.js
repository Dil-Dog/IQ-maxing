/* ABOUT THIS FILE
   Greek theme: the big game pictures (components/hero-art/) in slate and marble, cut flat like the ruins. HeroStone(on) switches
   the drawing set and draws again the pictures already on the page. greek.js calls it when the look changes, and lists this file.
   It also carves the marble crown you place in Crowns, once, as a picture in --crown-gold (used by play-props.css).
*/
// Greek pots are fired clay: in these pictures the slate parts are clay instead
const HERO_CLAY = [[78, 32, 15], [122, 52, 25], [168, 76, 38], [200, 102, 56], [220, 128, 80], [238, 164, 118]];
["nback", "sequence", "coding", "pairs", "verbal", "math", "series", "span", "schulte", "sudoku", "matrix", "rotate"].forEach(id => {
  const draw = HERO_SCENES[id]; if (!draw) return;
  HERO_SCENES[id] = () => { const slate = HERO_STONE.g; HERO_STONE.g = HERO_CLAY; try { return draw(); } finally { HERO_STONE.g = slate; } };
});
function marbleCrown() {
  HERO_STONE.o = [[176, 165, 142], [214, 206, 188], [240, 234, 221], [252, 249, 242], [255, 255, 252], [255, 255, 255]]; // marble: gold got lost on the orange and yellow regions
  const k = heroKit({ yaw: 0, pitch: 22, cx: 120, cy: 150, zoom: 1.3 }); hCrown(k, 0, 0, 0, 40, "o", 1.15);
  const svg = k.svg().replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"').replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="38 22 164 164"');
  // the same crown behind it in one dark color with a thick line: a rim, so it stands out on every region, the pale ones too
  const [head, body] = svg.split("</defs>"), D = "#1B1C21", art = body.replace("</svg>", "");
  const rim = art.replace(/<path[^>]*fill-opacity[^>]*>/g, "").replace(/ style="[^"]*"/g, "").replace(/ (fill|stroke|stroke-width|opacity)="[^"]*"/g, "");
  return `url("data:image/svg+xml,${encodeURIComponent(`${head}</defs><g fill="${D}" stroke="${D}" stroke-width="9" stroke-linejoin="round">${rim}</g>${art}</svg>`)}")`;
}
function HeroStone(on) {
  if (heroFlat === on) return;
  heroFlat = on;
  if (on && !marbleCrown.done) { marbleCrown.done = true; document.documentElement.style.setProperty("--crown-gold", marbleCrown()); }
  document.querySelectorAll("svg.hart").forEach(old => { const id = (old.getAttribute("class").match(/\bha-(\w+)/) || [])[1], art = id && heroArt(id); if (art) old.outerHTML = art.replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `viewBox="${old.getAttribute("viewBox")}" preserveAspectRatio="${old.getAttribute("preserveAspectRatio")}"`); }); // a cut-out keeps its cut (row-art.js)
}
