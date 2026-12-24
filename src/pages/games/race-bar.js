/* ABOUT THIS FILE
   Your best as a mark on the bar under the live line (phones). A round you play for points: the bar fills with your points towards the mark, and
   turns green once you are past it. A round you play for time: the bar fills as you get done, and the same mark moves along it at the pace of your best
   ("Best pace 19.8s" stands above): as long as the bar is ahead of the mark you are on the way to a new best. Your best itself stays at the right end of the line above, in the same gray. The board games (Trail, Crowns, Sudoku) say on their board how far you
   are, so there the bar is one thing only: your best time, running out like the time bar of every other game. No best yet, no mark: the bar is the time left or
   how far you are. raceBar() returns what live-line.js calls when the line changes. Listed by readouts.js. Looks: themes/lab/screens/race-bar.css.
*/
function raceBar(stage, g, st) {
  const best = st && st.best, line = $(":scope>.status", stage), time = g.dir === "lo", drain = time && g.cat === "logic";
  if (!(best > 0) || !line || g.id === "mate" || (time ? !line.dataset.clock : !$(":scope>.timerbar", stage))) return null;
  const el = document.createElement("div"); el.className = "racebar" + (drain ? " drain" : time ? " bytime" : ""); el.setAttribute("aria-hidden", "true"); el.innerHTML = "<div><i></i></div>" + (drain ? "" :  "<s><u></u></s>"); line.after(el);
  const word = time && !drain && $("#gmeta .chip:only-child"); if (word) word.firstChild.data = "Best pace ";
  const fill = el.firstChild.firstChild, mark = drain ? fill : $("u", el);
  if (time) {
    const step = () => {
      const [a, b] = line.dataset.clock.split(":"), at = b ? a * 60 + +b : parseFloat(a); // "0:42" or "12.3 s"
       if (el._at === at) return;
      if (at < el._at || !b) mark.style.transitionDuration = "0s"; el._at = at;
      mark.style.transform = `translateX(${Math.min(1, at / best) * (drain ? -100 : 100)}%)`; el.classList.toggle("over", at > best); el.classList.toggle("late", at > best * .85); /* the flag of Number Hunt then hangs to the left */
    };
    step(); new MutationObserver(step).observe(line, { attributes: true, attributeFilter: ["data-clock"] }); return null;
  }
  const MARK = 0.86; mark.style.transform = `translateX(${MARK * 100}%)`; // the mark stands under the words "Best 42 pts"
  return l => {
    const n = $(".rdn", l), v = n ? parseFloat(n.textContent.replace("−", "-")) : NaN; if (isNaN(v) || el._at === v) return; el._at = v;
    fill.style.transform = `translateX(${Math.min(1, Math.max(0, v) / best * MARK) * 100 - 100}%)`;
    if (v > best && !el.classList.contains("past")) { el.classList.add("past"); FX.a(fill, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 260 }); }
  };
}
