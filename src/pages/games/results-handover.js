/* ABOUT THIS FILE
   From a finished board to its result (Crowns, Trail, Sudoku, Pairs, Number Hunt): the solved board stays whole for a moment, then the results page is drawn
   under it and the board (in a second #stage that lies over the first, so it keeps its looks) flies into the dial, stands there as its face and gives way to the score. handOver() returns false when there is no board, or with
   reduced motion; then the router changes the page as before. Trail's rope is the reward: its board stops
   half as wide as the screen, right over the headline, stands there for HO_HOLD, and only then the dial draws itself (holdDial()). The round is already saved when it starts, and the keys of the results work from the first moment.
   A part of results-page.js; called by components/router.js. Looks: results-handover.css.
*/
const HO_BOARDS = [".crowns", ".trail", ".sd", ".pairs", ".hsheet"].map(b => ":scope>" + b).join(), HO_STAY = 300, HO_FLY = 280, HO_FADE = 150, HO_HOLD = 620;
function handOver(stage, show) {
  const board = $(HO_BOARDS, stage); if (!board || !FX.ok()) return false;
  setTimeout(() => {
    if (!stage.isConnected) return; // the player has left
    const r = stage.getBoundingClientRect(), old = document.createElement("div"); old.id = "stage"; old.className = "stage hoold"; old.setAttribute("aria-hidden", "true");
    old.style.cssText = stage.style.cssText + `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    old.append(...stage.childNodes); stage.after(old); show(); $(".rpage", stage).classList.add("handed");
    // two frames later the results have fitted themselves to the phone (results-fit.js)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const dial = $(".scorewrap,.rspl .rg", stage); if (!dial || !old.isConnected) { old.remove(); return; }
      const mid = e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, [x, y] = mid(board), [X, Y] = mid(dial);
      const hold = holds(stage) ? HO_HOLD : 0, s = hold ? Math.min(innerWidth * .52 / board.offsetWidth, dial.offsetHeight * .98 / board.offsetHeight) : dial.offsetWidth * .62 / Math.hypot(board.offsetWidth, board.offsetHeight), there = `translate(${X - x}px,${Y - y}px) scale(${s})`;
      [...old.children].forEach(e => e !== board && FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "forwards" }));
      FX.a(board, [{ transform: "none" }, { transform: there }], { duration: HO_FLY, easing: "cubic-bezier(.45,0,.15,1)", fill: "forwards" });
      if (hold) { holdDial(dial, hold + 70); FX.a(board, [{ transform: there }, { transform: `translate(${X - x}px,${Y - y}px) scale(${s * .7})` }], { duration: HO_FADE + 60, delay: HO_FLY + hold, easing: "ease-in", fill: "forwards", composite: "replace" }); }
      const end = FX.a(board, [{ opacity: 1 }, { opacity: 0 }], { duration: HO_FADE, delay: HO_FLY + hold, easing: "ease-in", fill: "forwards" }), off = () => old.remove();
      end.finished.then(off, off);
    }));
  }, HO_STAY);
  return true;
}
// does the board stand a while before the score? (only over the plain dial, not on the page that ends Today's Six)
const holds = stage => FX.ok() && !!$(".hoold>.trail") && !!$(".scorewrap", stage);
// everything the dial does comes later by this much
const holdDial = (dial, ms) => dial.getAnimations({ subtree: true }).forEach(a => a.effect.updateTiming({ delay: (a.effect.getComputedTiming().delay || 0) + ms, fill: "backwards" }));
