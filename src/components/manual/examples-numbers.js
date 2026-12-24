/* ABOUT THIS FILE
   How-to pictures for the number games: Series, Quick Math, Digit Span, Number Hunt, Sudoku. Part of manual.js.
*/
Object.assign(HOW_ART, {
  // the stair of the game: a higher number is a higher step; the last one is the answer
  series: () => [3, 6, 12, 24, 48].map((n, i) => {
    const x = 10 + i * 60, h = 80 + i * 45, y = 292 - h, ok = i === 4;
    return `<rect x="${x}" y="${y}" width="60" height="${h}" class="${ok ? "hf-o" : "hstep"}"/><rect x="${x}" y="${y}" width="60" height="12" class="${ok ? "hstepk" : "hstept"}"/><path d="M${x + .8} ${y}v${h}" class="hseam"/>` + hxT(x + 30, y + 40, n, 27, ok ? "hw" : "hd")
      + (i ? hxT(x + 1, y - 15, "×2", 17, ok ? "hgt" : "hi") : "");
  }).join("") + `<rect x="4" y="292" width="312" height="10" rx="3" class="hf-m"/>` + hxTick(306, 34),
  math: () => `<rect x="8" y="126" width="304" height="9" rx="4.500" class="hf-m"/>` + hxB(16, 28, 116, 98, 7, 62, { d: 7, r: 12 }) + hxT(160, 77, "×", 36) + hxB(188, 28, 116, 98, 8, 62, { d: 7, r: 12 })
    + hxB(16, 172, 288, 98, "", 0, { k: "o", d: 7, r: 12 }) + hxT(52, 221, "=", 40, "hw") + hxT(160, 221, 56, 62, "hw") + hxTick(302, 174),
  // three flaps, one after the other, then the digits typed back
  span: () => hxNote(160, 20, "One at a time") + [7, 3, 9].map((n, i) => { const x = 28 + i * 92; return `<rect x="${x - 6}" y="86" width="92" height="12" rx="3" class="hf-m"/>` + hxB(x, 44, 80, 96, n, 66, { d: 6, r: 10 }) + `<path d="M${x} 92h80" class="hcut"/>`; }).join("")
    + hxNote(160, 184, "Then type them back") + [7, 3, 9].map((n, i) => hxB(58 + i * 70, 208, 62, 74, n, 38, { k: "o" })).join("") + hxTick(258, 210),
  // the drum says which number; the ones you found are gone from the board
  schulte: () => {
    const N = [14, 7, 22, 3, 18, 9, 25, 11, 16, 5, 20, 1, 13, 24, 8, 4, 17, 6, 21, 12, 23, 10, 2, 15, 19];
    return `<rect x="104" y="28" width="112" height="14" rx="4" class="hf-m"/><g class="hsh"><rect x="114" y="4" width="92" height="62" rx="8" class="hf-w"/><rect x="114" y="4" width="92" height="62" rx="8" class="hroll2"/></g>` + hxT(160, 35, 3, 44, "hd")
      + hxGrid(5, 27, 84, 48, 6, (i, x, y) => { const n = N[i]; y = 84 + Math.floor(i / 5) * 45; return n < 3 ? hxR(x, y, 48, 38, "hgone") + hxT(x + 24, y + 19, n, 18, "hm") : hxB(x, y, 48, 37, n, 18, { k: n === 3 ? "l" : "w", d: 3, r: 7 }); });
  },
  sudoku: () => {
    const hot = (r, c) => r === 4 || c === 4 || (Math.floor(r / 3) === 1 && Math.floor(c / 3) === 1), n = (r, c) => (r * 3 + Math.floor(r / 3) + c) % 9 + 1;
    let s = hxR(12, 7, 296, 296, "hframe", 10); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const x = 17.5 + c * 31 + Math.floor(c / 3) * 3.5, y = 12.5 + r * 31 + Math.floor(r / 3) * 3.5, me = r === 4 && c === 4; s += hxR(x, y, 30, 30, me ? "hf-l" : hot(r, c) ? "hcell2" : "hcell", 2.5); if (me || hot(r, c) || (r * 5 + c * 7) % 4 === 0) s += hxT(x + 15, y + 15, n(r, c), me ? 20 : 17, me ? "hw" : hot(r, c) ? "hd" : "hdm"); }
    return s;
  },
});
