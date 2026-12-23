/* ABOUT THIS FILE
   Chess Coach: a small still picture of a chess position, drawn from a FEN (used next to a lesson's name).
   It is a plain grid of squares with the app's own piece drawings, so it can't be tapped and has no animations.
*/
function ccMiniBoard(fen, label) {
  const rows = String(fen || "").split(" ")[0].split("/");
  if (rows.length !== 8) return "";
  let html = "";
  rows.forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { for (let i = 0; i < +ch; i++, f++) html += `<i class="${(r + f) % 2 ? "d" : "l"}"></i>`; continue; }
      const key = (ch === ch.toUpperCase() ? "w" : "b") + ch.toLowerCase();
      html += `<i class="${(r + f) % 2 ? "d" : "l"}"><span class="pc ${key[0]}"><svg viewBox="0 0 45 45">${PSVG[key] || ""}</svg></span></i>`; f++;
    }
  });
  return `<span class="ccmini" role="img" aria-label="${label || "Chess position"}">${html}</span>`;
}
