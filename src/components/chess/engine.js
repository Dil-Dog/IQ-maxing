/* ABOUT THIS FILE
   The app's own chess engine (LabEngine). It must stay one function, because engines.js copies its source into a background worker. So this file is the frame: it opens the function, lists its four parts (below), and ends with what the engine offers to the rest of the app.
*/
/* Lab chess engine: 0x88 board, alpha-beta with PVS, TT, null move, LMR, quiescence.
   Written as one function so it can run inside a Web Worker (built from its source) or on the main thread. */
function LabEngine() {
  "use strict";
@include components/chess/engine/board.js
@include components/chess/engine/evaluate.js
@include components/chess/engine/search.js
@include components/chess/engine/coaching.js
  return { setFen, setHistory, fen, think, perft, legalMoves: () => legalMoves().map(uci), motifs, hanging: c => hanging(c === "w" ? 0 : 1), material, evaluate, inCheck, see: (s, by) => see(parseSq(s), by === "w" ? 0 : 1), clearTT: () => { ttLock.fill(0); } };
}

