/* ABOUT THIS FILE
   Mate Finder: the large king that stands behind the board, in the color of the side to move. When it is mated it lies down there.
   Two pictures made by the tool in assets/chess/make/ (Lab); Greek shows its own drawn king. Listed by mate-finder.js. Looks: themes/lab/screens/mate-scene.css.
*/
const MATE_KINGS = { w: "data:image/webp;base64,{{base64 assets/chess/wk-large.webp}}", b: "data:image/webp;base64,{{base64 assets/chess/bk-large.webp}}" };
// puts the king into the line over the board; the answer sets it: show("w" or "b", true when it is mated)
function mateKing(line) {
  const el = document.createElement("i"); el.className = "mtking"; el.setAttribute("aria-hidden", "true"); line.prepend(el); let was = "";
  return (color, down) => {
    if (was !== color) el.innerHTML = `<img src="${MATE_KINGS[color]}" alt=""><svg viewBox="7 3 31 39">${PSVG[color + "k"]}</svg>`;
    was = color; el.classList.toggle("down", !!down);
  };
}
