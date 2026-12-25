/* ABOUT THIS FILE
   What a round shows while you play: roundClock() writes the seconds left at the front of the status line and
   shrinks the time bar; runClock() counts up instead, in games scored by time; makeCue() is the stage above a board, which says what to do now ("Find 7", "Your turn").
   Looks: themes/lab/screens/stage.css.
   Its parts: the live line under the name (live-line.js), your best on the bar under it (race-bar.js), the question's display (question-box.js) and the key that changes the size or difficulty (mode-key.js).
*/
function roundClock(stage, left, total) {
  const line = $(".rushbar span", stage) || $(".status", stage), bar = $(".timerbar i", stage);
  if (line) line.dataset.clock = fmtTime(Math.max(0, left));
  if (bar) { bar.style.width = (left / total * 100) + "%"; bar.parentNode.classList.toggle("last", left <= 10); }
  if (line) line.classList.toggle("last", left <= 10); // the last ten seconds turn red
}
// a game whose best is a time shows that time counting up, first on the line. secs() = the seconds so far, with any penalty.
// The function it gives back stops the clock: end(wait) freezes it on the time that is saved wait seconds later, and returns that time, so the clock never runs on over a finished board
function runClock(stage, ctx, secs) {
  let last = null; const line = $(".status", stage), show = () => line.dataset.clock = fmtTime(last ?? Math.floor(secs()));
  show(); ctx.iv(show, 250); return wait => { last = secs() + wait; show(); return last; };
}
// The stage: the dark display above a board. One small line, one big value, and a row at its foot that fills as the round goes on.
// cue(small, big, "good" or "bad") sets the words: a number shows huge, words a step smaller.
// cue.foot(kind, n, k => [class, inside, style]) draws the row: "ticks", "lamps", "rules", "moves" or "tally". Only what changed is redrawn.
// With a board (the logic games) the words are one plain line over it, and cue.rack() draws the same kind of row on a rail that is part of the
// board's own frame (tall phones only). cue.rail is that rail. Looks: themes/lab/screens/logic-stage.css.
function makeCue(status, board) {
  const el = document.createElement("div"), name = board ? "lgline" : "cue"; el.className = name; status.insertAdjacentElement("afterend", el);
  el.innerHTML = `<div class="cin"><small></small><b></b><div class="cfoot" aria-hidden="true"></div></div>`;
  const [sm, b, foot] = el.firstChild.children;
  const cue = (small, big, cls = "") => {
    big = String(big); el.className = name + " " + cls; if (sm._t !== small) sm.innerHTML = sm._t = small;
    if (b._t === big) return;
    const first = b._t === undefined; b.innerHTML = b._t = big; b.className = /^\d+$/.test(big) ? "num" : "";
    if (!first && !(board && cls === "good")) FX.a(b, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 140 });
  };
  const row = foot => (kind, n, at) => {
    if (foot.children.length !== n || foot._k !== kind) { foot._k = kind; foot.className = "cfoot " + kind; foot.dataset.n = n; foot.innerHTML = "<i></i>".repeat(n); }
    [...foot.children].forEach((i, k) => {
      const [c = "", h = "", s = ""] = [].concat(at(k)); if (i.className !== c) i.className = c;
      if ((i._h || "") !== h) i.innerHTML = i._h = h; if ((i._s || "") !== s) i.style.cssText = i._s = s;
    });
  };
  cue.foot = row(foot);
  if (board) { const r = cue.rail = document.createElement("div"); r.className = "lgrail"; r.innerHTML = `<div class="cfoot" aria-hidden="true"></div>`; board.insertAdjacentElement("afterend", r); cue.rack = row(r.firstChild); }
  return cue;
}
@include pages/games/question-box.js
@include pages/games/mode-key.js
@include pages/games/race-bar.js
@include pages/games/live-line.js
