/* ABOUT THIS FILE
   Your best as a mark on the bar under the live line (phones). A round you play for points: the bar fills with your points towards the mark, and
   turns green once you are past it. A round you play for time: the bar fills as you get done, and the mark walks along it as your best time runs
   out; ahead of it you are on the way to a new best, and it reaches the end when that time is up. No best yet, no mark: the bar is the time left or
   how far you are. raceBar() returns what live-line.js calls when the line changes. Listed by readouts.js. Looks: themes/lab/screens/race-bar.css.
*/
function raceBar(stage, g, st) {
  const best = st && st.best, line = $(":scope>.status", stage), time = g.dir === "lo";
  if (!(best > 0) || !line || g.id === "mate" || (time ? !line.dataset.clock : !$(":scope>.timerbar", stage))) return null;
  const el = document.createElement("div"); el.className = "racebar" + (time ? " bytime" : ""); el.setAttribute("aria-hidden", "true"); el.innerHTML = "<div><i></i></div><s><u></u></s>"; line.after(el);
  const fill = el.firstChild.firstChild, mark = el.lastChild.firstChild;
  if (time) {
    const step = () => {
      const [a, b] = line.dataset.clock.split(":"), at = b ? a * 60 + +b : +a; if (el._at === at) return;
      if (at < el._at || !b) mark.style.transitionDuration = "0s"; el._at = at;
      mark.style.transform = `translateX(${Math.min(1, at / best) * 100}%)`; el.classList.toggle("over", at > best);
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
