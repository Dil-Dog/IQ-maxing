/* ABOUT THIS FILE
   The big game pictures: heroArt(id) gives one game's picture as an SVG string, in the statue's graphite with white and one accent part.
   Used by Today's Up next tile. Any screen may use it: put it in a box with overflow:hidden and let it bleed off the top and right edge.
   The accent part takes --hero-acc (hero-art.css). A drawing is made once and kept, with fresh ids each time it is shown.
   Parts: solids.js (camera, lamp, solids), then the scenes, one function per game; pictures.js: heroPicture(id), a lighter copy for lists.
*/
@include components/hero-art/solids.js
@include components/hero-art/number-scenes.js
@include components/hero-art/shape-scenes.js
@include components/hero-art/piece-scenes.js
const heroMade = {};
function heroArt(id, cls = "") {
  if (!HERO_SCENES[id]) return "";
  const key = id + (heroFlat ? "-stone" : ""), s = heroMade[key] = heroMade[key] || HERO_SCENES[id]().svg("@CLS"), n = ++heroCount;
  return s.replace("@CLS", `ha-${id} ${cls}`).replace(/\bha\d+(?=[gb][\d.]+["()])/g, "ha" + n);
}
@include components/hero-art/pictures.js
