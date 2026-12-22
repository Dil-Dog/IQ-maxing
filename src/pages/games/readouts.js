/* ABOUT THIS FILE
   What a round shows while you play: roundClock() writes the seconds left at the front of the status line and
   shrinks the time bar; runClock() counts up instead, in games scored by time; makeCue() is the big line above a board that says what to do now ("Find 7", "Your turn").
   Looks: themes/lab/screens/play-cue.css. The Greek look keeps saying the cue in its status line instead.
*/
function roundClock(stage, left, total) {
  const line = $(".rushbar span,.status", stage), bar = $(".timerbar i", stage);
  if (line) line.dataset.clock = fmtTime(Math.max(0, left));
  if (bar) bar.style.width = (left / total * 100) + "%";
}
// a game whose best is a time shows that time counting up, first on the line. secs() = the seconds so far, with any penalty
function runClock(stage, ctx, secs) {
  const line = $(".status", stage), show = () => line.dataset.clock = fmtTime(Math.floor(secs()));
  show(); ctx.iv(show, 250); return show;
}
// cue(small line, big thing, "good" or "bad"): a number shows huge, words a step smaller
function makeCue(status) {
  const el = document.createElement("div"); el.className = "cue"; status.insertAdjacentElement("afterend", el);
  return (small, big, cls = "") => {
    el.className = "cue " + cls;
    el.innerHTML = (small ? `<small>${small}</small>` : "") + (big === "" ? "" : `<b class="${/^\d+$/.test(big) ? "num" : ""}">${big}</b>`);
  };
}
