/* ABOUT THIS FILE
   How-to examples for the board games: Trail, Crowns, N-Back, Echo Grid, Mate Finder, Chess Coach. Part of manual.js.
*/
// a small chess board with one arrow; squares are named like e4
const hxChess = (fen, from, to, ok) => {
  const S = 30, X = 40, Y = 20, at = q => [X + (q.charCodeAt(0) - 97) * S, Y + (8 - +q[1]) * S], [ax, ay] = at(from), [bx, by] = at(to); let r = 0, f = 0, sq = "", pc = "";
  for (let i = 0; i < 64; i++) { const x = X + (i % 8) * S, y = Y + Math.floor(i / 8) * S; sq += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${(i % 8 + Math.floor(i / 8)) % 2 ? "#8B8B94" : "#E9E9EC"}"/>`; }
  for (const ch of fen) { if (ch === "/") { r++; f = 0; } else if (/\d/.test(ch)) f += +ch; else { pc += `<svg x="${X + f * S}" y="${Y + r * S}" width="${S}" height="${S}" viewBox="0 0 45 45">${PSVG[(ch < "a" ? "w" : "b") + ch.toLowerCase()]}</svg>`; f++; } }
  return `${sq}<rect x="${bx}" y="${by}" width="${S}" height="${S}" class="ha" opacity=".45"/>${pc}${hxArrow(ax + S / 2, ay + S / 2, bx + S / 2, by + S / 2, 5)}${ok ? hxTick(bx + 2, by + 2) : ""}`;
};
const HX_CROWN = "M-9 6-12-7l6.5 4.5L0-10l5.5 7.5L12-7 9 6z";
Object.assign(HOW_ART, {
  mate: () => hxChess("6k1/5ppp/8/8/8/8/5PPP/R5K1", "a1", "a8", true),
  coach: () => hxChess("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "g1", "f3"),
  trail: () => {
    const P = [0, 1, 2, 3, 7, 6, 5, 4, 8, 12, 13, 9, 10, 14, 15, 11], at = i => [40 + (i % 4) * 60 + 30, 20 + Math.floor(i / 4) * 60 + 30];
    return hxGrid(4, 41, 21, 58, 2, (i, x, y) => hxR(x, y, 58, 58, "hc", 4)) + `<path d="M${P.map(i => at(i).join(" ")).join("L")}" class="hal" stroke-width="16"/>`
      + [0, 5, 10, 15].map((k, n) => { const [x, y] = at(P[k]); return `<circle cx="${x}" cy="${y}" r="17" class="hi"/>` + hxT(x, y, n + 1, 18, "hd"); }).join("");
  },
  crowns: () => {
    const R = "AABBBADBBCADDCCDDEECDEEEC", C = [0, 7, 14, 16, 23], O = { A: .06, B: .2, C: .36, D: .28, E: .12 };
    return hxGrid(5, 36, 16, 48, 2, (i, x, y) => `<rect x="${x - 1}" y="${y - 1}" width="50" height="50" fill="#fff" opacity="${O[R[i]]}"/><rect x="${x - 1}" y="${y - 1}" width="50" height="50" class="hln" style="opacity:.25;stroke-width:1"/>` + (C.includes(i) ? `<path d="${HX_CROWN}" transform="translate(${x + 24} ${y + 26}) scale(1.35)" class="ha"/>` : ""));
  },
  nback: () => [[1], [5], [1]].map(([on], k) => hxGrid(3, 16 + k * 101, 88, 26, 4, (i, x, y) => hxR(x, y, 26, 26, i === on ? "ha" : "hc", 4)) + hxNote(59 + k * 101, 196, ["1st", "2nd", "3rd"][k])).join("")
    + `<path d="M261 76C250 30 70 30 59 76" class="hln" style="stroke-dasharray:5 5"/>` + hxNote(160, 28, "Same square, 2 turns ago") + hxKey(90, 214, 140, 48, "Match", 19, true),
  sequence: () => { const S = [1, 5, 6], g = (x, cls, num) => hxGrid(3, x, 78, 40, 5, (i, a, b) => { const k = S.indexOf(i); return hxR(a, b, 40, 40, k < 0 ? "hc" : cls, 6) + (k < 0 ? "" : hxT(a + 20, b + 20, k + 1, 19, num)); }); return hxNote(85, 52, "Watch") + hxNote(235, 52, "Tap in the same order") + g(20, "ha", "hi") + g(170, "hi", "hd") + hxTick(300, 78); },
});
