/* ABOUT THIS FILE
   Sudoku: what a finished box does.
   sdLift(): the box you have just finished comes off the sheet as one card with its nine numbers on it, a light runs over it, and it drops back into the paper, where its green edge stays (sudoku-lock.css).
   Its numbers can be read all the time, and it rises so little that it covers no number beside it.
   sdAir(): it lies over the board and goes by itself, also when you pick the next square or place the next number meanwhile; a hint takes it away at once. Looks: themes/lab/screens/sudoku-lift.css. A part of sudoku.js.
*/
const SD_LIFT = 760; // how long a box is off the paper, in milliseconds
// what is still over the board when it is drawn again (it goes on where it was). A box that is no longer right, after Undo, is not kept, and nothing is when all is solved
const sdAir = (sg, flat) => flat.size > 8 ? [] : $$(".sdhole,.sdcardbox", sg).filter(el => flat.has(+el.dataset.box));
function sdLift(sg, i) { // i: the square of the last number
  const u = SD_UNIT(2, SD_AT(i)[2]), A = sg.children[u[0]], B = sg.children[u[8]], hole = document.createElement("i"), card = document.createElement("div"), x = A.offsetLeft, y = A.offsetTop, w = B.offsetLeft + B.offsetWidth - x, h = B.offsetTop + B.offsetHeight - y;
  hole.className = "sdhole"; card.className = "sdcardbox"; card.setAttribute("aria-hidden", "true");
  hole.style.cssText = card.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; card.style.setProperty("--sdfz", getComputedStyle(A).fontSize);
  card.innerHTML = u.map(j => `<b class="${j === i ? "sdl" : sg.children[j].classList.contains("user") ? "sdm" : ""}">${sg.children[j].textContent}</b>`).join("") + "<s><i></i></s>";
  hole.dataset.box = card.dataset.box = SD_AT(i)[2]; sg.append(hole, card); const T = { duration: SD_LIFT, delay: SD_FLY, fill: "both", easing: "linear" }, up = "translateY(-4px) scale(1.045)", ease = "cubic-bezier(.2,.8,.3,1)";
  FX.a(hole, [{ opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .86 }, { opacity: 0 }], T);
  FX.a(card, [{ transform: "none", easing: ease }, { transform: up, offset: .3 }, { transform: up, offset: .66, easing: "cubic-bezier(.6,0,1,.7)" }, { transform: "scale(.985)", offset: .86, easing: "ease-out" }, { transform: "none" }], T);
  FX.a(card.querySelector(".sdl"), [{ opacity: 0 }, { opacity: 0 }], { duration: SD_FLY }); // its number is still on the way
  FX.a(card.querySelector("s i"), [{ transform: "translateX(-130%)" }, { transform: "translateX(130%)" }], { duration: 430, delay: SD_FLY + 150, fill: "both", easing: "cubic-bezier(.4,.1,.6,1)" });
  setTimeout(() => { hole.remove(); FX.a(card, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "both" }).finished.then(() => card.remove(), () => card.remove()); }, SD_FLY + SD_LIFT);
}
