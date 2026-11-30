/* ABOUT THIS FILE
   Runs the chess engine in the background so the screen never freezes.
*/
/* worker wrapper: messages {id, fen, hist?, op:"think"|"motifs"|"hanging", ...} */
function LabEngineHost(scope) {
  const E = LabEngine();
  scope.onmessage = e => {
    const q = e.data; let res;
    try {
      if (q.op === "new") { E.clearTT(); res = true; }
      else {
        E.setHistory(q.hist || []); E.setFen(q.fen);
        if (q.op === "think") res = E.think(q);
        else if (q.op === "motifs") res = E.motifs(q.move);
        else if (q.op === "hanging") res = E.hanging(q.color);
        else if (q.op === "eval") res = E.evaluate();
      }
      scope.postMessage({ id: q.id, res });
    } catch (err) { scope.postMessage({ id: q.id, err: String(err && err.stack || err) }); }
  };
}


