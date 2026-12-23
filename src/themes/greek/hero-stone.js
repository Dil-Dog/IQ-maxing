/* ABOUT THIS FILE
   Greek theme: the big game pictures (components/hero-art/) in slate and marble, cut flat like the ruins. HeroStone(on) switches
   the drawing set and draws again the pictures already on the page. greek.js calls it when the look changes, and lists this file.
   It also casts the gold crown you place in Crowns, once, as a picture in --crown-gold (used by play-props.css).
*/
function goldCrown() {
  HERO_STONE.o = [[128, 86, 24], [166, 115, 34], [207, 152, 50], [236, 189, 80], [250, 218, 122], [255, 241, 188]]; // gold, dark to light
  const k = heroKit({ yaw: 0, pitch: 22, cx: 120, cy: 150, zoom: 1.3 }); hCrown(k, 0, 0, 0, 40, "o", 1.15);
  const svg = k.svg().replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"').replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="38 22 164 164"');
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
function HeroStone(on) {
  if (heroFlat === on) return;
  heroFlat = on;
  if (on && !goldCrown.done) { goldCrown.done = true; document.documentElement.style.setProperty("--crown-gold", goldCrown()); }
  document.querySelectorAll("svg.hart").forEach(old => { const id = (old.getAttribute("class").match(/\bha-(\w+)/) || [])[1], art = id && heroArt(id); if (art) old.outerHTML = art.replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `viewBox="${old.getAttribute("viewBox")}" preserveAspectRatio="${old.getAttribute("preserveAspectRatio")}"`); }); // a cut-out keeps its cut (row-art.js)
}
