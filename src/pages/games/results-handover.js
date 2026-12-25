/* ABOUT THIS FILE
   From a finished board to its result (Crowns, Trail, Sudoku, Pairs, Number Hunt, N-Back, Word Logic; and the object of a game against the clock or with a last question): the solved board stays whole for a moment, then the results page is drawn
   under it and the board (in a second #stage that lies over the first, so it keeps its looks) flies into the dial, stands there as its face and gives way to the score. handOver() returns false when there is no board, or with
   reduced motion; then the router changes the page as before. The board is the reward, so it never lands small on an empty page: it stops at about two thirds of the screen's width, right over the headline, while the
   headline, the picture and the keys come in around it and the score stands above it (HO_HOLD). Then it goes into the dial and is gone as it lands; only then the score takes its place there (holdDial() keeps the dial waiting), so the two never lie on each other.
   Where a phone is too low for both, the board goes without the score above it. The round is already saved when it starts, and the keys of the results work from the first moment.
   A part of results-page.js; called by components/router.js. Looks: results-handover.css.
*/
// what flies: a part of the stage, or a part of a part (Rotation's dial without its keys, Unscramble's wall without its bench)
const HO_BOARDS = [".crowns", ".trail", ".sd", ".pairs", ".hsheet", ".wlend", ".nbx>.nbs", ".cend", ".cboard:not(:has(~.cend))", ".mbox", ".inkbox", ".rot>.rtgt", ".qbox:not(.ttray)", ".slock", ".sign>.sign-wall", ".pgrid", ".board"].map(b => ":scope>" + b).join(), HO_STAY = 260, HO_FLY = 280, HO_FADE = 150, HO_HOLD = 460, HO_LAND = 230;
function handOver(stage, show) {
  const board = $(HO_BOARDS, stage); if (!board || !FX.ok()) return false;
  const stay = board.lookBack ? board.lookBack() : HO_STAY; // N-Back and Word Logic show the round once more before it goes, Number Hunt its golden board
  const calm = board.matches(".cboard,.cend"), disc = calm && board.dialSize; // Symbol Code goes straight into the dial and is gone before the score stands there: no stop under a second number
  let gone = false;
  const go = () => {
    if (gone) return; gone = true; stage.removeEventListener("click", tap, true);
    if (!stage.isConnected) return; // the player has left
    const name = calm && oldName();
    if (board.dusk) board.dusk(); // N-Back: the dark fades with the scene
    const r = stage.getBoundingClientRect(), old = document.createElement("div"); old.id = "stage"; old.className = "stage hoold"; old.setAttribute("aria-hidden", "true");
    old.style.cssText = stage.style.cssText + `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    old.append(...stage.childNodes); stage.after(old); show(); $(".rpage", stage).classList.add("handed"); if (name) { old.append(name); $(".gbar h2").style.opacity = 0; } if (calm) $(".rpage", stage).classList.add("hocalm", disc ? "hodisc" : "hocalm");
    // two frames later the results have fitted themselves to the phone (results-fit.js)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const dial = $(".scorewrap,.rspl .rg", stage); if (!dial || !old.isConnected) { old.remove(); if (name) $(".gbar h2").style.opacity = ""; return; }
      if (board.ownWay && $(".scorewrap", stage)) return board.ownWay(old, dial); // Number Hunt goes its own way (number-hunt-end.js), and takes the old screen away itself
      for (let e = board.parentNode; e !== old; e = e.parentNode) e.classList.add("hocase"); // what it lay in fades round it
      const mid = e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, [x, y] = mid(board), [X, Y] = mid(dial);
      const at = (dx, dy, s) => `translate(${dx}px,${dy}px) scale(${s})`, w = board.offsetWidth, h = board.offsetHeight, face = at(X - x, Y - y, disc ? disc(dial) / w : dial.offsetWidth * (calm ? .5 : .62) / Math.hypot(w, h)), anims = [], fly = { duration: HO_FLY, easing: "cubic-bezier(.45,0,.15,1)", fill: "forwards" };
      $$(":scope>*,.hocase>*", old).forEach(e => !e.contains(board) && e !== name && FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "forwards" }));
      if (!calm && holds(stage)) {
        const top = dial.getBoundingClientRect().top - 6, foot = top + 6 + $(".rsay", stage).offsetTop - dial.offsetTop - 18 /* where the headline will stand: it is still coming up */, wide = innerWidth * .66 / w, low = (foot - top) / h, TM = 46, s = Math.min(wide, (foot - top - TM) / h), tm = s * w > innerWidth * .52, k = tm ? s : Math.min(wide, low);
        const Y1 = tm ? (top + TM + foot) / 2 : foot - k * h / 2, there = at(X - x, Y1 - y, k), last = HO_FLY + HO_HOLD; holdDial(dial, HO_HOLD + 170);
        FX.a(board, [{ transform: "none" }, { transform: there }], fly);
        FX.a(board, [{ transform: there }, { transform: face }], { duration: HO_LAND, delay: last, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
        if (tm) scoreOver(old, $("#scoreN", stage), Y1 - k * h / 2 - 10, last);
        FX.a(board, [{ opacity: 1 }, { opacity: 0 }], { duration: 110, delay: last + HO_LAND - 110, easing: "ease-in", fill: "forwards" }); // gone as it lands
        anims.push(FX.a(old, [{ opacity: 1 }, { opacity: 1 }], { duration: last + HO_LAND + 30 }));
      } else {
        FX.a(board, [{ transform: "none" }, { transform: face }], fly);
        anims.push(FX.a(board, [{ opacity: 1 }, { opacity: 0 }], { duration: disc ? HO_FADE : 110, delay: disc ? HO_FLY : HO_FLY - 60, easing: "ease-in", fill: "forwards" }));
      }
      if (disc) board.meet(dial, fly); // Symbol Code: a round thing that lands as the dial itself, number on number
      if (board.land) board.land(dial, holds(stage) ? HO_FLY + HO_HOLD + HO_LAND : HO_FLY + HO_FADE); // N-Back: the ring fills as it lands
      const end = anims.pop(), off = () => { old.remove(); const h = name && $(".gbar h2"); if (h) { h.style.opacity = ""; FX.a(h, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); } };
      end.finished.then(off, off);
    }));
  }, from = performance.now(), tap = e => { if (performance.now() - from > board.tapOn) { e.stopPropagation(); board.getAnimations({ subtree: true }).forEach(a => a.finish()); go(); } };
  if (board.tapOn) stage.addEventListener("click", tap, true); // Word Logic: a tap goes on (tapOn = after how many ms)
  setTimeout(go, stay); board.goOn = go; // goOn: Symbol Code's end calls it for a tap
  return true;
}
// a low phone has the game's name small above the live line, and large on the results: the small one stays until the board is gone, so the header doesn't move above it
function oldName() {
  const h = $(".gbar h2"), q = h && h.getBoundingClientRect(); if (!h || innerHeight > 740 || innerWidth > 699) return null;
  const c = getComputedStyle(h), e = document.createElement("b"); e.textContent = h.lastChild.textContent;
  e.style.cssText = `position:fixed;left:${q.left}px;top:${q.top}px;white-space:nowrap;color:${c.color};font:${c.fontWeight} ${c.fontSize}/${c.lineHeight} ${c.fontFamily};font-variation-settings:${c.fontVariationSettings};letter-spacing:${c.letterSpacing};text-transform:${c.textTransform}`; return e;
}
// the score, standing above the board; as the board leaves for the dial it goes, and comes back in the dial when the board is gone. foot = where it stands
function scoreOver(old, num, foot, last) {
  const come = num.parentNode.getAnimations({ subtree: true }).filter(a => a.animationName === "hosay" && a.effect.target.contains(num)).map(a => { const t = a.currentTime; a.finish(); return () => { a.play(); a.currentTime = t; }; }); // the dial brings it in: measured at rest
  const q = num.getBoundingClientRect(), c = getComputedStyle(num), e = document.createElement("b"); e.textContent = num.textContent;
  e.style.cssText = `position:fixed;z-index:1;left:0;width:${2 * q.left + q.width}px;top:${q.top}px;text-align:center;white-space:nowrap;color:${c.color === "rgb(255, 255, 255)" ? "var(--ink)" : c.color};font:${c.fontWeight} ${c.fontSize}/${c.lineHeight} ${c.fontFamily};font-variation-settings:${c.fontVariationSettings};letter-spacing:${c.letterSpacing}`;
  come.forEach(f => f()); old.append(e); const s = Math.min(1, 34 / parseFloat(c.fontSize)), up = `translateY(${foot - 13 - q.top - q.height / 2}px) scale(${s})`;
  FX.a(e, [{ opacity: 0, transform: up + " translateY(14px)" }, { opacity: 1, transform: up }], { duration: 180, delay: 130, easing: "ease-out", fill: "both" });
  FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 100, delay: last - 30, fill: "forwards" });
}
// does the board stand a while before the score? (only over the plain dial, not on the page that ends Today's Six)
const holds = stage => FX.ok() && !!$(".hoold", document) && !!$(".scorewrap", stage);
// everything the dial does comes later by this much
// (Greek: the landscape behind the laurel is part of the dial and comes at once, or the top of the page would be a bare band of sky while the board stands there)
const holdDial = (dial, ms) => dial.getAnimations({ subtree: true }).forEach(a => a.effect.target === dial && !a.effect.pseudoElement && document.documentElement.dataset.skin === "greek" || a.effect.updateTiming({ delay: (a.effect.getComputedTiming().delay || 0) + ms, fill: "backwards" }));
