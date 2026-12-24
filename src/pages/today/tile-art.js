/* ABOUT THIS FILE
   The drawings on Today's five small tiles, and the three on the All games row. TILE_CUT is the drawn thing itself, without its shadow, so its edges can be set
   exactly. Every drawing takes the same amount of room, width times height, not the same height: a flat keyboard comes out wide, N-Back's plates tall, and none of them
   looks lighter than its neighbors. A game still to play has its thing in the tile's top right corner; a finished one stands on the tile's lit shelf (themes/lab/screens/today-shelf.css).
   RowArt (pages/games-list/row-art.js) fills the places. Used by today-parts.js.
*/
const TILE_CUT = { mate: [21, 7, 217, 191], trail: [8, 8, 283, 196], crowns: [1, 30, 266, 181], sudoku: [18, 19, 248, 184], matrix: [10, 24, 256, 185], series: [39, 9, 175, 180], anagram: [18, 10, 239, 152], nback: [43, -11, 180, 194],
  sequence: [6, 12, 256, 195], span: [1, 40, 270, 166], pairs: [37, 22, 216, 168], math: [22, 11, 248, 193], stroop: [68, 11, 148, 176], schulte: [7, -18, 286, 218], verbal: [5, 14, 254, 170], rotate: [59, -16, 160, 197], fold: [41, -30, 225, 234], coding: [-3, 22, 294, 171] };
// on: where it stands in its place, "" for a Greek tile, which has its own way (themes/greek/today-tiles.css). side: the thing takes side x side points; wide: never wider than this. Its size goes to the style sheet as --tw and --th
const artSpot = (id, side, wide, on) => {
  const cut = TILE_CUT[id] || [0, 0, 240, 200], [, , w, h] = cut, z = Math.min(side / Math.sqrt(w * h), wide / w);
  return `<span class="gart" data-art="${id}" data-cut="${cut.join(" ")}"${on ? ` data-on="${on}" style="--tw:${(w * z).toFixed(1)};--th:${(h * z).toFixed(1)}"` : ""} aria-hidden="true"></span>`;
};
const tileArt = (id, done) => artSpot(id, 75, 88, S().skin === "greek" ? "" : done ? "xMidYMax" : "xMaxYMin");
// three things from games that are not in Today's Six, standing on one line: the row invites, like the tiles
const threeArt = six => `<span class="brthree" aria-hidden="true">${["rotate", "crowns", "stroop", "series", "nback", "pairs"].filter(id => !six.some(g => g.id === id)).slice(0, 3).map(id => artSpot(id, 34, 42, "xMidYMax")).join("")}</span>`;
