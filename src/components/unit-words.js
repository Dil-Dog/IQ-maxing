/* ABOUT THIS FILE
   Wording: '1 step', '1 digit', '1 move' instead of '1 steps' on results and Progress.
*/
(() => {
  /* ---------- "1 steps" -> "1 step" on results and Progress ---------- */
  [["sequence", "square"], ["span", "digit"], ["pairs", "move"]].forEach(([id, w]) => { const g = gameById(id); if (g) g.fmt = s => s + " " + w + (s === 1 ? "" : "s"); });
})();
