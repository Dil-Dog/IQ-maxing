/* ABOUT THIS FILE
   Chess Coach: a small still picture of a chess position, drawn from a FEN (used next to a lesson's name).
   It is a plain grid of squares with the app's own piece drawings, so it can't be tapped and has no animations.
*/
// marks: squares to tint, such as ["e3", "e5"]; flip: seen from Black's side
function ccMiniBoard(fen, label, marks = [], flip = false) {
  const rows = String(fen || "").split(" ")[0].split("/");
  if (rows.length !== 8) return "";
  const cells = [];
  const at = (r, f) => marks.includes("abcdefgh"[f] + (8 - r)) ? " mkd" : "";
  rows.forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { for (let i = 0; i < +ch; i++, f++) cells.push(`<i class="${(r + f) % 2 ? "d" : "l"}${at(r, f)}"></i>`); continue; }
      const key = (ch === ch.toUpperCase() ? "w" : "b") + ch.toLowerCase();
      cells.push(`<i class="${(r + f) % 2 ? "d" : "l"}${at(r, f)}"><span class="pc ${key[0]}"><svg viewBox="0 0 45 45">${PSVG[key] || ""}</svg></span></i>`); f++;
    }
  });
  return `<span class="ccmini" role="img" aria-label="${label || "Chess position"}">${(flip ? cells.reverse() : cells).join("")}</span>`;
}
