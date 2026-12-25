/* ABOUT THIS FILE
   Greek theme: the big game pictures (components/hero-art/) in slate and marble, cut flat like the ruins. HeroStone(on) switches
   the drawing set and draws again the pictures already on the page. greek.js calls it when the look changes, and lists this file.
*/
// Greek pots are fired clay: in these pictures the slate parts are clay instead
const HERO_CLAY = [[78, 32, 15], [122, 52, 25], [168, 76, 38], [200, 102, 56], [220, 128, 80], [238, 164, 118]];
["nback", "sequence", "coding", "pairs", "verbal", "math", "series", "span", "schulte", "sudoku", "matrix", "rotate"].forEach(id => {
  const draw = HERO_SCENES[id]; if (!draw) return;
  HERO_SCENES[id] = () => { const slate = HERO_STONE.g; HERO_STONE.g = HERO_CLAY; try { return draw(); } finally { HERO_STONE.g = slate; } };
});
function HeroStone(on) {
  if (heroFlat === on) return;
  heroFlat = on;
  document.querySelectorAll("svg.hart").forEach(old => { const id = (old.getAttribute("class").match(/\bha-(\w+)/) || [])[1], art = id && heroArt(id); if (art) old.outerHTML = art.replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `viewBox="${old.getAttribute("viewBox")}" preserveAspectRatio="${old.getAttribute("preserveAspectRatio")}"`); }); // a cut-out keeps its cut (row-art.js)
}
