/* ABOUT THIS FILE
   Greek theme: the big game pictures (components/hero-art/) in slate and marble, cut flat like the ruins. HeroStone(on) switches
   the drawing set and draws again the pictures already on the page. greek.js calls it when the look changes, and lists this file.
*/
function HeroStone(on) {
  if (heroFlat === on) return;
  heroFlat = on;
  document.querySelectorAll("svg.hart").forEach(old => { const id = (old.getAttribute("class").match(/\bha-(\w+)/) || [])[1], art = id && heroArt(id); if (art) old.outerHTML = art; });
}
