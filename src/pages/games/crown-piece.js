/* ABOUT THIS FILE
   The crown you place in Crowns: a cast piece like the chess king, drawn once with heroKit (components/hero-art/solids.js) in graphite and
   in white, and used as a picture (--crown-g, --crown-w). Greek shows the flat crown beside it. CROWN_RULES: small pictures of the four rules.
   Listed by crowns.js. Looks: themes/lab/screens/crowns-look.css.
*/
const CROWN = `<span class="cast"></span>${crownSVG}`;
const crownCasts = () => crownCasts.made = crownCasts.made || ["g", "w"].map(m => {
  const flat = heroFlat; heroFlat = false; // Lab's crown is round and polished, also when the app opened in Greek
  HERO_RAMP.p = [[8, 8, 11], [34, 34, 41], [92, 92, 106], [176, 176, 192], [240, 240, 246], [255, 255, 255]]; if (m === "g") m = "p";
  const k = heroKit({ yaw: 0, pitch: 24, cx: 120, cy: 150, zoom: 1.3 }); hCrown(k, 0, 0, 0, 40, m, 1.15); heroFlat = flat;
  const svg = k.svg().replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"').replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="38 14 164 164"');
  return `;--crown-${m === "p" ? "g" : m}:url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}).join("");
const CROWN_RULES = [["row", [3, 4, 5]], ["column", [1, 4, 7]], ["region", [0, 1, 3, 4]], ["No touching", [0, 4], 1]].map(([t, on, x]) => `<svg viewBox="0 0 28 28" aria-hidden="true">${Array.from({ length: 9 }, (_, k) => `<rect class="${on.includes(k) ? x ? "t" : "s" : ""}" x="${2 + k % 3 * 8.5}" y="${2 + Math.floor(k / 3) * 8.5}" width="7" height="7" rx="1.5"/>`).join("")}</svg><small>${t}</small>`);
