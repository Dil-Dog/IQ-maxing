/* ABOUT THIS FILE
   How-to pictures for the board games: Trail, Crowns, N-Back, Echo Grid, Mate Finder, Chess Coach. Part of manual.js.
*/
// a chess board with one arrow; squares are named like e4
const hxChess = (fen, from, to, ok) => {
  const S = 36, X = 16, Y = 11, at = q => [X + (q.charCodeAt(0) - 97) * S, Y + (8 - +q[1]) * S], [ax, ay] = at(from), [bx, by] = at(to); let r = 0, f = 0, sq = "", pc = "";
  for (let i = 0; i < 64; i++) sq += `<rect x="${X + (i % 8) * S}" y="${Y + Math.floor(i / 8) * S}" width="${S}" height="${S}" class="${(i % 8 + Math.floor(i / 8)) % 2 ? "hsqd" : "hsql"}"/>`;
  for (const ch of fen) { if (ch === "/") { r++; f = 0; } else if (/\d/.test(ch)) f += +ch; else { pc += `<svg x="${X + f * S}" y="${Y + r * S}" width="${S}" height="${S}" viewBox="0 0 45 45">${PSVG[(ch < "a" ? "w" : "b") + ch.toLowerCase()]}</svg>`; f++; } }
  return `${hxR(X - 5, Y - 5, S * 8 + 10, S * 8 + 10, "hframe", 8)}${sq}<rect x="${bx}" y="${by}" width="${S}" height="${S}" class="ha" opacity=".5"/>${pc}${hxArrow(ax + S / 2 + (bx - ax) * .16, ay + S / 2 + (by - ay) * (Math.abs(by - ay) > 3 * S ? .08 : .26), bx + S / 2, by + S / 2, 6)}${ok ? hxTick(bx + 3, by + 5) : ""}`;
};
// a lamp of the N-Back and Echo Grid boards, dark or lit
const hxLamp = (x, y, s, on, t = "") => hxB(x, y, s, s, "", 0, { k: on ? "l" : "d", d: s * .07, r: s * .13 }) + hxR(x + s * .14, y + s * .14, s * .72, s * .72, on ? "hglow" : "hpane", s * .07) + (t === "" ? "" : hxT(x + s / 2, y + s / 2, t, s * .46, "hw"));
const hxCrown = () => { const k = heroKit({ yaw: 0, pitch: 24, cx: 120, cy: 150, zoom: 1.3 }); hCrown(k, 0, 0, 0, 40, "g", 1.15); return k.svg().replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="38 14 164 164"'); };
Object.assign(HOW_ART, {
  mate: () => hxChess("6k1/5ppp/8/8/8/8/5PPP/R5K1", "a1", "a8", true),
  coach: () => hxChess("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "g1", "f3"),
  // the game's own tray and tube (pages/games/trail-board.js), with the numbers as pale discs
  trail: () => {
    const P = [0, 1, 2, 3, 7, 6, 5, 4, 8, 12, 13, 9, 10, 14, 15, 11], k = .74;
    return hxB(8, 3, 304, 298, "", 0, { k: "d", d: 6, r: 12 }) + `<g class="trail" transform="translate(12 5)">${hxPic(trailBed(4, []), 0, 0, 296, 296)}<g transform="scale(${k})">${trailCord(4, P, false, false)}</g></g>`
      + [0, 5, 10, 15].map((q, n) => { const [cx, cy] = trailCtr(4, P[q]), x = 12 + cx * k, y = 5 + cy * k; return `<circle cx="${x}" cy="${y + 1}" r="26" class="hhole"/><circle cx="${x}" cy="${y + 2}" r="24" class="hs-w"/><circle cx="${x}" cy="${y - 1}" r="24" class="hf-w"/>` + hxT(x, y - 1, n + 1, 23, "hd"); }).join("");
  },
  crowns: () => {
    const R = "AABBBADBBCADDCCDDEECDEEEC", C = [0, 7, 14, 16, 23], S = 58, crown = hxCrown(), O = { A: 5, B: 7, C: 1, D: 3, E: 6 };
    return hxR(10, 5, 300, 300, "hframe", 10) + regionSlabs(5, [...R], g => `var(--rg${O[g]})`).replace("<svg", `<svg x="15" y="10" width="${5 * S}" height="${5 * S}"`)
      + C.map(i => { const x = 15 + (i % 5) * S, y = 10 + Math.floor(i / 5) * S; return `<g class="hcrown">${hxPic(crown, x + 5, y + 4, S - 10, S - 10)}</g><path d="M-9 6-12-7l6.500 4.500L0-10l5.500 7.500L12-7 9 6z" transform="translate(${x + S / 2} ${y + S / 2 + 2}) scale(1.6)" class="hflat"/>`; }).join("");
  },
  // three turns side by side: the third lights the same square as the first
  nback: () => [[1], [5], [1]].map(([on], k) => hxR(6 + k * 105, 72, 98, 98, "hslab", 8) + hxGrid(3, 11 + k * 105, 77, 28, 2, (i, x, y) => hxLamp(x, y, 27, i === on)) + hxNote(55 + k * 105, 190, ["1st", "2nd", "3rd"][k])).join("")
    + `<path d="M265 68C256 34 64 34 55 68" class="hdash2"/>` + hxNote(160, 20, "Same square, 2 turns ago") + hxOk(62, 222, 196, 66, "Match", 26, { r: 12 }),
  // the squares light up one by one; then you tap the same ones
  sequence: () => { const S = [1, 5, 6]; return hxNote(80, 56, "Watch") + hxNote(236, 56, "Tap in the same order") + [8, 168].map((X, h) => hxGrid(3, X, 92, 45, 4.5, (i, x, y) => { const n = S.indexOf(i); return n < 0 ? hxLamp(x, y, 45) : h ? hxB(x, y, 45, 45, n + 1, 21, { k: "o", d: 3, r: 6 }) : hxLamp(x, y, 45, true, n + 1); })).join("") + hxTick(309, 94); },
});
