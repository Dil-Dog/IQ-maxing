/* ABOUT THIS FILE
   The drawings on Today's five small tiles. All of them stand in the same place at one size: TILE_CUT is the drawn thing itself, without its
   shadow, so its top and right edge can be set the same distance from the tile's (the place: themes/lab/screens/today-surface.css).
   Mate Finder is the king alone here ("king" in components/hero-art/piece-scenes.js); on a whole board he would be a third smaller than the rest.
   RowArt (pages/games-list/row-art.js) fills the places. Used by today-parts.js.
*/
const TILE_CUT = { king: [80, 7, 107, 190], trail: [8, 8, 283, 196], crowns: [1, 30, 266, 181], sudoku: [18, 19, 248, 184], matrix: [10, 24, 256, 185], series: [39, 9, 175, 180], anagram: [18, 10, 239, 152], nback: [43, -11, 180, 194],
  sequence: [6, 12, 256, 195], span: [1, 40, 270, 166], pairs: [37, 22, 216, 168], math: [22, 11, 248, 193], stroop: [68, 11, 148, 176], schulte: [7, -18, 286, 218], verbal: [5, 14, 254, 170], rotate: [59, -16, 160, 197], fold: [41, -30, 225, 234], coding: [-3, 22, 294, 171] };
const tileArt = id => { const a = id === "mate" ? "king" : id; return `<span class="gart" data-art="${a}" data-cut="${(TILE_CUT[a] || [0, 0, 240, 200]).join(" ")}"${S().skin === "greek" ? "" : ` data-on="xMaxYMin"`} aria-hidden="true"></span>`; };
