/* ABOUT THIS FILE
   Word Logic: the end of a round. All twelve questions of the round come together as one stack of plates: the pair with its link under it ("hot : cold", Opposites), or the odd word and why it is odd; solid green with a check where you found it, pale where it was shown to you.
   The round is saved at once; the stack stands for a moment (lookBack), or until you tap (tapOn), and then goes round the score as a ring (word-ring.js, called by pages/games/results-handover.js).
   names: [the pair or the odd word, its link or why it is odd, found, the word for the ring] for each question. Looks: themes/lab/screens/word-end.css. Listed by word-logic.js.
*/
function wlWall(stage, names) {
  const board = $(".qbox", stage), s = stage.getBoundingClientRect(), at = board.getBoundingClientRect(), foot = Math.max(at.bottom, $(".vopts", stage).getBoundingClientRect().bottom) /* not the last child: that can be the "+2" still in the air after a quick tap */, box = document.createElement("div");
  box.className = "wlend"; box.setAttribute("aria-hidden", "true"); box.innerHTML = names.map(([n, why, ok]) => `<div class="${ok ? "won" : ""}"><b>${n}</b><small>${why === why.toUpperCase() ? why[0] + why.slice(1).toLowerCase() : why}</small>${ok ? QMARK.ok : ""}</div>`).join("");
  box.style.cssText = `left:${at.left - s.left}px;top:${at.top - s.top}px;width:${at.width}px;height:${Math.min(foot - at.top - 6, 700)}px`;
  [...stage.children].forEach(e => { if (!e.matches(".status,.rlamps")) FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished.then(() => e.style.visibility = "hidden", () => {}); });
  stage.append(box);
  const bars = [...box.children], b = bars.map(x => x.firstChild), size = parseFloat(getComputedStyle(b[0]).fontSize), wide = Math.max(...b.map(x => x.offsetWidth)), room = bars[0].clientWidth - 84;
  if (wide > room) box.style.setProperty("--we", Math.max(15, size * room / wide) + "px"); // one size for all twelve; only a very long pair is set smaller by itself
  b.forEach(x => { if (x.offsetWidth > room + 50) x.style.fontSize = Math.max(13, 15 * (room + 50) / x.offsetWidth) + "px"; });
  // they fall on to the stack from below up, the last one on top
  bars.forEach((x, k) => FX.a(x, [{ transform: "translateY(-34px)", opacity: 0, easing: "ease-in" }, { transform: "translateY(2px)", opacity: 1, offset: .8 }, { transform: "none", opacity: 1 }], { duration: 190, delay: 90 + (bars.length - 1 - k) * 38, fill: "backwards" }));
  box.ownWay = (old, dial) => wlRingEnd(old, dial, names); // word-ring.js; the page that ends Today's Six has no dial: there the stack flies as it is
  box.lookBack = () => 2900; box.tapOn = 350; // ms, read by results-handover.js: all twelve lie there after 0.7 s, then 2.2 s to read them; a tap goes on at once, but the second of a quick double tap does not
}
