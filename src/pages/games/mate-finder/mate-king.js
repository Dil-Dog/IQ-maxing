/* ABOUT THIS FILE
   Mate Finder: the large king that stands behind the board, in the color of the side to move. After a mate the winner's king stands there and the mated one falls at his foot, as on Chess Coach's result.
   Two pictures made by the tool in assets/chess/make/ (Lab); Greek shows its own drawn king. Listed by mate-finder.js. Looks: themes/lab/screens/mate-scene.css.
*/
const MATE_KINGS = { w: "data:image/webp;base64,{{base64 assets/chess/wk-large.webp}}", b: "data:image/webp;base64,{{base64 assets/chess/bk-large.webp}}" };
// puts the king into the line over the board; the answer sets it: show("w" or "b", true when it is mated: then the other king stands and this one lies)
function mateKing(line) {
  const el = document.createElement("i"); el.className = "mtkings"; el.setAttribute("aria-hidden", "true"); line.prepend(el); let was = "";
  const king = (color, cls) => `<i class="mtking ${color === "b" ? "bk" : ""} ${cls}"><img src="${MATE_KINGS[color]}" alt=""><svg viewBox="7 3 31 39">${PSVG[color + "k"]}</svg></i>`;
  return (color, down) => {
    const now = color + !!down; if (was === now) return; was = now;
    el.innerHTML = down ? king(color, "down") + king(color === "w" ? "b" : "w", "won") : king(color, "");
  };
}
