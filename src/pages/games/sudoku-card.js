/* ABOUT THIS FILE
   Sudoku: the card. A number you tap leaves the stack on its key as a small card, at once green or red, flies into the picked square and lands there (130 ms). A right one is pressed flat and
   leaves your number printed on the sheet; a wrong one is taken over by the red card that stands in the square (themes/lab/screens/sudoku-sheet.css). A part of sudoku.js.
*/
const SD_FLY = 130; // how long the card is in the air, in milliseconds
let sdDown = [0, 0]; // when the last two cards are gone from the board
const sdWait = () => FX.ok() ? Math.max(0, Math.round(sdDown[0] - performance.now())) : 0; // how long the card before the last one still lies there
function sdCard(key, cell, d, right, given, hand) { // hand: it hands the number over to the box that lifts (sudoku-lift.js)
  // given: by a hint, so not green
  if (!key || !cell || !FX.ok()) return;
  const k = key.getBoundingClientRect(), c = cell.getBoundingClientRect(), el = document.createElement("i");
  if (!k.width || !c.width) return;
  el.className = "sdcard" + (given ? " give" : right ? "" : " no"); el.textContent = d; el.setAttribute("aria-hidden", "true");
  el.style.cssText = `left:${c.left}px;top:${c.top}px;width:${c.width}px;height:${c.height}px;font-size:${getComputedStyle(cell).fontSize};font-family:${getComputedStyle(cell).fontFamily}`;
  $(".sdsay", key.parentNode).before(el); // in the pad, so that the line under the board can lie over it (.sdcard~.sdsay)
  const from = `translate(${k.left + k.width / 2 - c.left - c.width / 2}px,${k.top + k.height * .4 - c.top - c.height / 2}px) scale(1.25)`;
  const fly = [{ transform: from, easing: "cubic-bezier(.4,.1,.7,1)" }];
  // right: down on the paper, held for a moment, then only the print is left. Wrong: gone as it lands, the square's own card springs up
  const T = right && !hand ? 560 : SD_FLY, at = SD_FLY / T;
  sdDown = [sdDown[1], performance.now() + T];
  FX.a(el, right && !hand ? [...fly, { transform: "scale(1.06)", offset: at }, { transform: "scale(.93)", offset: at + .08 }, { transform: "scale(1)", opacity: 1, offset: .72 }, { transform: "scale(1)", opacity: 0 }] : [...fly, { transform: "none" }], { duration: T, fill: "both", easing: "ease-out" });
  FX.a(cell.firstChild, [{ opacity: 0 }, { opacity: 0 }], { duration: SD_FLY });
  setTimeout(() => el.remove(), T);
}
