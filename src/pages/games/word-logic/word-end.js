/* ABOUT THIS FILE
   Word Logic: the end of a round. All twelve links of the round come together as one stack of name plates: solid green with a check where you found the link, a pale plate where it was shown to you.
   The round is saved at once; the stack stands for a moment (lookBack) and then travels into the results dial (pages/games/results-handover.js flies whatever carries the class "wlend").
   names: [name, found] for each question. Looks: themes/lab/screens/word-end.css. Listed by word-logic.js.
*/
function wlWall(stage, names) {
  const board = $(".qbox", stage), s = stage.getBoundingClientRect(), at = board.getBoundingClientRect(), foot = Math.max(at.bottom, $(".vopts", stage).getBoundingClientRect().bottom) /* not the last child: that can be the "+2" still in the air after a quick tap */, box = document.createElement("div");
  box.className = "wlend"; box.setAttribute("aria-hidden", "true"); box.innerHTML = names.map(([n, ok]) => `<div class="${ok ? "won" : ""}"><b>${n}</b>${ok ? QMARK.ok : ""}</div>`).join("");
  box.style.cssText = `left:${at.left - s.left}px;top:${at.top - s.top}px;width:${at.width}px;height:${Math.min(foot - at.top - 6, 700)}px`;
  [...stage.children].forEach(e => { if (!e.matches(".status,.rlamps")) FX.a(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished.then(() => e.style.visibility = "hidden", () => {}); });
  stage.append(box);
  const bars = [...box.children], b = bars.map(x => x.firstChild), size = parseFloat(getComputedStyle(b[0]).fontSize), wide = Math.max(...b.map(x => x.offsetWidth)), room = bars[0].clientWidth - 84;
  if (wide > room) box.style.setProperty("--we", Math.max(13, size * room / wide) + "px"); // one size for all twelve
  // they fall on to the stack from below up, the last one on top
  bars.forEach((x, k) => FX.a(x, [{ transform: "translateY(-34px)", opacity: 0, easing: "ease-in" }, { transform: "translateY(2px)", opacity: 1, offset: .8 }, { transform: "none", opacity: 1 }], { duration: 190, delay: 90 + (bars.length - 1 - k) * 38, fill: "backwards" }));
  box.lookBack = () => 1750; // ms, read by results-handover.js
}
