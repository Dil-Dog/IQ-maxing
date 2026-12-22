/* ABOUT THIS FILE
   How-to examples for the word games: Word Logic, Unscramble, Ink. Part of manual.js.
*/
Object.assign(HOW_ART, {
  verbal: () => [["HOT", "COLD"], ["DAY", "?"]].map(([a, b], i) => { const y = 24 + i * 66; return hxR(20, y, 122, 54) + hxT(81, y + 27, a, 20) + hxArrow(150, y + 27, 172, y + 27, 4) + hxR(180, y, 120, 54, b === "?" ? "hc hdash" : "hc") + hxT(240, y + 27, b, 20, b === "?" ? "hat" : "hi"); }).join("")
    + hxKey(20, 186, 122, 60, "SUN", 17) + hxKey(180, 186, 120, 60, "NIGHT", 17, true),
  anagram: () => ["N", "I", "B", "A", "R"].map((c, i) => `<g transform="rotate(${[-7, 5, -3, 8, -5][i]} ${46 + i * 57} 70)">${hxR(21 + i * 57, 42, 50, 56, "hi", 7)}${hxT(46 + i * 57, 70, c, 26, "hd")}</g>`).join("")
    + hxArrow(160, 114, 160, 150, 4) + ["B", "R", "A", "I", "N"].map((c, i) => hxR(21 + i * 57, 170, 50, 56, "hc hok", 7) + hxT(46 + i * 57, 198, c, 26)).join("") + hxTick(297, 172),
  stroop: () => `<text x="160" y="72" dy=".35em" text-anchor="middle" font-size="62" class="hi" style="fill:#FF4A4F">BLUE</text>`
    + [["RED", true], ["BLUE"], ["GREEN"], ["YELLOW"]].map(([w, ok], i) => hxKey(20 + (i % 2) * 144, 132 + Math.floor(i / 2) * 66, 136, 58, w, 17, ok)).join(""),
});
