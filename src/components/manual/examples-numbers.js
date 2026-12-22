/* ABOUT THIS FILE
   How-to examples for the number games: Series, Quick Math, Digit Span, Number Hunt, Sudoku. Part of manual.js.
*/
Object.assign(HOW_ART, {
  series: () => [3, 6, 12, 24, "?"].map((n, i) => hxR(14 + i * 60, 48, 52, 60, n === "?" ? "hc hdash" : "hc") + hxT(40 + i * 60, 78, n, 22, n === "?" ? "hat" : "hi")).join("")
    + [0, 1, 2, 3].map(i => `<path d="M${44 + i * 60} 116c6 12 46 12 52 0" class="hln"/>` + hxNote(70 + i * 60, 142, "×2")).join("") + hxKey(100, 176, 120, 66, "48", 34, true),
  math: () => hxT(160, 88, "7 × 8", 64) + hxKey(90, 164, 140, 76, "56", 40, true),
  span: () => [7, 3, 9].map((n, i) => hxR(40 + i * 84, 52, 72, 76, "hc", 10) + hxT(76 + i * 84, 90, n, 40)).join("") + hxNote(160, 28, "One at a time")
    + hxNote(160, 158, "Then type them") + hxKey(76, 178, 168, 66, "7 3 9", 34, true),
  schulte: () => {
    const N = [14, 7, 22, 3, 18, 9, 25, 11, 16, 5, 20, 1, 13, 24, 8, 4, 17, 6, 21, 12, 23, 10, 2, 15, 19], at = n => { const i = N.indexOf(n); return [36 + (i % 5) * 50 + 24, 16 + Math.floor(i / 5) * 50 + 24]; };
    const c = [1, 2, 3].map(at);
    return hxGrid(5, 36, 16, 48, 2, (i, x, y) => hxR(x, y, 48, 48, "hc", 5) + (N[i] > 3 ? hxT(x + 24, y + 24, N[i], 18, "hm") : "")) + `<path d="M${c.map(p => p.join(" ")).join("L")}" class="hal" stroke-width="4"/>`
      + c.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="19" class="ha"/>` + hxT(p[0], p[1], i + 1, 20)).join("");
  },
  sudoku: () => {
    const hot = (r, c) => r === 4 || c === 4 || (Math.floor(r / 3) === 1 && Math.floor(c / 3) === 1), n = (r, c) => (r * 3 + Math.floor(r / 3) + c) % 9 + 1;
    let s = ""; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const x = 39 + c * 27 + Math.floor(c / 3) * 1.5, y = 19 + r * 27 + Math.floor(r / 3) * 1.5, me = r === 4 && c === 4; s += hxR(x, y, 25.5, 25.5, me ? "ha" : hot(r, c) ? "hc2" : "hc", 2); if (me || hot(r, c) || (r * 5 + c * 7) % 4 === 0) s += hxT(x + 12.75, y + 12.75, n(r, c), 15, me || hot(r, c) ? "hi" : "hm"); }
    return s;
  },
});
