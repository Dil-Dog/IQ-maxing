/* ABOUT THIS FILE
   How-to pictures for the word games: Word Logic, Unscramble, Ink. Part of manual.js.
*/
Object.assign(HOW_ART, {
  // two pairs of words, each joined by a link; the right word fills the empty place
  verbal: () => [["HOT", "COLD"], ["DAY", "NIGHT"]].map(([a, b], i) => { const y = 14 + i * 88; return `<rect x="130" y="${y + 23}" width="60" height="16" rx="4" class="hf-m"/>` + hxB(12, y, 134, 62, a, 23, { r: 10 }) + (i ? hxOk(174, y, 134, 62, b, 23, { r: 10 }) : hxB(174, y, 134, 62, b, 23, { r: 10 })); }).join("")
    + hxNote(92, 198, "Tap the word that fits") + ["SUN", "NIGHT"].map((w, i) => i ? hxHole(174, 224, 134, 62) + hxArrow(241, 262, 241, 184, 6, "hgo") : hxB(12, 224, 134, 62, w, 21, { r: 10 })).join(""),
  // loose tiles above, the shelf with the word below
  anagram: () => ["N", "I", "B", "A", "R"].map((c, i) => `<g transform="rotate(${[-8, 6, -4, 9, -6][i]} ${40 + i * 60} 62)">${hxB(14 + i * 60, 30, 52, 62, c, 34, { r: 9 })}</g>`).join("")
    + hxArrow(160, 116, 160, 160, 6) + ["B", "R", "A", "I", "N"].map((c, i) => hxB(12 + i * 60, 184, 56, 76, c, 38, { k: "o", d: 0, r: 7 })).join("") + `<rect x="4" y="258" width="312" height="16" rx="5" class="hf-m"/>` + hxTick(306, 186),
  // the game's own dripping word, in red ink
  stroop: () => {
    const W = INK_WORDS[document.documentElement.dataset.skin === "greek" ? "greek" : "lab"].BLUE;
    return `<g class="hred" transform="translate(25 14) scale(.9)"><path d="${W.w}"/>${W.d.map(d => `<path d="${d[0]}"/>`).join("")}</g>`
      + [["RED", true], ["BLUE"], ["GREEN"], ["YELLOW"]].map(([w, ok], i) => (ok ? hxOk : hxB)(12 + (i % 2) * 152, 156 + Math.floor(i / 2) * 76, 144, 62, w, 20, { r: 10 })).join("");
  },
});
