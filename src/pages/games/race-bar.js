/* ABOUT THIS FILE
   Your best as a mark on the bar under the live line (phones). A round you play for points: the bar fills with your points towards the mark, and
   turns green once you are past it. A round you play for time: the bar fills as you get done, and the same mark moves along it at the pace of your best
   ("Best pace 19.8s" stands above): as long as the bar is ahead of the mark you are on the way to a new best. Your best itself stays at the right end of the line above, in the same gray. Trail, Crowns and Sudoku say on their board how far you
   are, so there the bar is one thing only, your time: it fills towards the mark, which is your best, and goes gray once it is past it. No best yet, no mark: the bar is the time left or
   how far you are. raceBar() returns what live-line.js calls when the line changes. Listed by readouts.js. Looks: themes/lab/screens/race-bar.css.
*/
// the best a game's live number can pass while you play: only where that number is what counts in the end (in a memory game it is the length you are trying)
const liveBest = (g, st) => st && g.dir === "hi" && g.cat !== "memory" && g.id !== "mate" ? st.best : 0;
// "Best 17 pts" turns green while your number is higher (live-line.css)
function bestPassed(line, best) {
  const n = $(".rdn", line), v = n ? parseFloat(n.textContent.replace("−", "-")) : NaN; if (!isNaN(v)) $(".gwrap").classList.toggle("bstpast", v > best);
}
function raceBar(stage, g, st) {
  const best = st && st.best, line = $(":scope>.status", stage), time = g.dir === "lo", own = time && g.cat === "logic", MARK = 0.86; // where the mark stands: under the words "Best 42 pts"
  if (!(best > 0) || !line || g.id === "mate" || (time ? !line.dataset.clock : !$(":scope>.timerbar", stage))) return null;
  const el = document.createElement("div"); el.className = "racebar" + (own ? " own" : time ? " bytime" : ""); el.setAttribute("aria-hidden", "true"); el.innerHTML = "<div><i></i></div>" + "<s><u></u></s>"; line.after(el);
  const word = time && !own && $("#gmeta .chip:only-child"); if (word) word.firstChild.data = "Best pace ";
  const fill = el.firstChild.firstChild, mark = $("u", el);
  if (mark && (own || !time)) mark.style.transform = `translateX(${MARK * 100}%)`;
  if (time) {
    const go = own ? fill : mark, place = own ? r => Math.min(1, r * MARK) * 100 - 100 : r => Math.min(1, r) * 100; // what moves with the clock, and where to (in %)
    const step = () => {
      const [a, b] = line.dataset.clock.split(":"), at = b ? a * 60 + +b : parseFloat(a); // "0:42" or "12.3 s"
       if (el._at === at) return;
      if (at < el._at || !b) go.style.transitionDuration = "0s"; el._at = at;
      go.style.transform = `translateX(${place(at / best)}%)`; el.classList.toggle("over", at > best);
    };
    step(); new MutationObserver(step).observe(line, { attributes: true, attributeFilter: ["data-clock"] }); return null;
  }
  return l => {
    const n = $(".rdn", l), v = n ? parseFloat(n.textContent.replace("−", "-")) : NaN; if (isNaN(v) || el._at === v) return; el._at = v;
    fill.style.transform = `translateX(${Math.min(1, Math.max(0, v) / best * MARK) * 100 - 100}%)`;
    if (v > best && !el.classList.contains("past")) { el.classList.add("past"); FX.a(fill, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 260 }); }
  };
}
