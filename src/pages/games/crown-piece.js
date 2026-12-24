/* ABOUT THIS FILE
   The crown you place in Crowns: a cast piece of polished silver, drawn once with heroKit (components/hero-art/solids.js) and used as a
   picture (--crown-s). Behind it lies the same crown in one dark color, a rim that keeps it clear on every region, the pale ones too.
   Greek has a marble crown made the same way (themes/greek/hero-stone.js). CROWN_RULES: the four rules in words, each with a small drawing
   of nine cells: the row, the column, the region that takes one crown, and one cell with nothing round it.
   Listed by crowns.js. Looks: themes/lab/screens/crowns-look.css.
*/
const CROWN = `<span class="cast"></span>${crownSVG}`;
const crownCasts = () => crownCasts.made = crownCasts.made || `;--crown-s:url("data:image/svg+xml,${encodeURIComponent(crownArt())}")`;
function crownArt() { // the drawing itself; the how-to card shows it too (components/manual/examples-boards.js)
  const flat = heroFlat, dark = HERO_RAMP.g; heroFlat = false; // Lab's crown is round and polished, also when the app opened in Greek
  HERO_RAMP.g = [[106, 110, 130], [164, 168, 186], [212, 215, 226], [240, 242, 247], [255, 255, 255], [255, 255, 255]]; // it mirrors light as graphite does, only brighter
  const k = heroKit({ yaw: 0, pitch: 24, cx: 120, cy: 150, zoom: 1.3 }); hCrown(k, 0, 0, 0, 40, "g", 1.15);
  const svg = k.svg().replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"').replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="38 16 164 164"');
  heroFlat = flat; HERO_RAMP.g = dark;
  const [head, body] = svg.split("</defs>"), art = body.replace("</svg>", "");
  const rim = art.replace(/<path[^>]*fill-opacity[^>]*>/g, "").replace(/ style="[^"]*"/g, "").replace(/ (fill|stroke|stroke-width|opacity|filter)="[^"]*"/g, "");
  return `${head}</defs><g fill="#1D1E27" stroke="#1D1E27" stroke-width="7" stroke-linejoin="round">${rim}</g>${art}</svg>`;
}
const CROWN_RULES = [["row", "One per ", "000111000"], ["column", "One per ", "010010010"], ["region", "One per ", "110010011"], ["touching", "No ", "222212222"]].map(([t, lead, map]) =>
  `<svg class="crmap" viewBox="0 0 34 34" aria-hidden="true">${[...map].map((v, i) => `<rect class="${["", "is", "un"][v]}" x="${i % 3 * 12}" y="${Math.floor(i / 3) * 12}" width="10" height="10" rx="2.5"/>`).join("")}</svg><small${lead === "No " ? ' class="no"' : ""}><u>${lead}</u>${t}</small>`);
