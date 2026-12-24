/* ABOUT THIS FILE
   How-to pictures for the word games: Word Logic, Unscramble, Ink. Part of manual.js.
*/
// a link over the gap between two blocks, a pin at each end
const hxLink = (x, y) => `<g transform="translate(${x - 28} ${y - 13})" class="hsh"><path d="M13 3a10 10 0 0 0 0 20c6 0 8-4 14-4h2c6 0 8 4 14 4a10 10 0 0 0 0-20c-6 0-8 4-14 4h-2c-6 0-8-4-14-4z" class="hlink"/><circle cx="13" cy="13" r="4" class="hlpin"/><circle cx="43" cy="13" r="4" class="hlpin"/></g>`;
Object.assign(HOW_ART, {
  // two pairs of words, each joined by the game's steel link; the right word fills the empty place
  verbal: () => [["HOT", "COLD"], ["DAY", "NIGHT"]].map(([a, b], i) => { const y = 14 + i * 88; return hxB(12, y, 134, 62, a, 22, { r: 10 }) + (i ? hxOk(174, y, 134, 62, b, 21, { r: 10 }) : hxB(174, y, 134, 62, b, 22, { r: 10 })) + hxLink(160, y + 31); }).join("")
    + hxNote(92, 198, "Tap the word that fits") + ["SUN", "NIGHT"].map((w, i) => i ? hxHole(174, 224, 134, 62) + hxArrow(241, 262, 241, 184, 6, "hgo") : hxB(12, 224, 134, 62, w, 21, { r: 10 })).join(""),
  // the game's own scene: the word lit on its sign, the loose letters on the bench below
  anagram: () => {
    const solid = (x, y, c, sz, k, d) => `<text x="${x + d}" y="${y + 5}" text-anchor="middle" font-size="${sz}" class="${k}2">${c}</text><text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" class="${k}1">${c}</text>`;
    return `<g class="hsign">${[0, 1, 2, 3, 4].map(i => `<rect x="${12 + i * 60}" y="36" width="56" height="76" rx="6" class="p" style="fill:var(--p1);stroke:none"/>`).join("")}<path d="M50 118V154M270 118V154" class="p" style="stroke-width:9"/><rect x="2" y="110" width="316" height="13" rx="2" class="m"/>`
      + ["B", "R", "A", "I", "N"].map((c, i) => solid(40 + i * 60, 110, c, 84, "n", 4)).join("")
      + `<rect x="0" y="154" width="320" height="156" rx="12" class="b"/>` + ["N", "I", "B", "A", "R"].map((c, i) => `<g transform="rotate(${[-8, 6, -5, 8, -6][i]} ${40 + i * 60} 258)">${solid(40 + i * 60, 286, c, 76, "f", 0)}</g>`).join("") + "</g>"
      + hxArrow(160, 212, 160, 166, 6);
  },
  // the game's own dripping word, in red ink
  stroop: () => {
    const W = INK_WORDS[document.documentElement.dataset.skin === "greek" ? "greek" : "lab"].BLUE;
    return `<g class="hred" transform="translate(25 14) scale(.9)"><path d="${W.w}"/>${W.d.map(d => `<path d="${d[0]}"/>`).join("")}</g>`
      + [["RED", true], ["BLUE"], ["GREEN"], ["YELLOW"]].map(([w, ok], i) => (ok ? hxOk : hxB)(12 + (i % 2) * 152, 156 + Math.floor(i / 2) * 76, 144, 62, w, 20, { r: 10 })).join("");
  },
});
