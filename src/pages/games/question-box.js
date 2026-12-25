/* ABOUT THIS FILE
   The question's display: one dark box that holds the question, what you type, and what the game says about it.
   Its first line is always the game's voice: what to do (sayAsk), then the verdict and the reason (sayVerdict).
   typedInto() keeps a game's real input box out of sight and draws what is typed inside the display instead.
   Listed by readouts.js. Looks: themes/lab/screens/question-box.css.
*/
const QMARK = {
  ok: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10.5l4.5 4.5L16.5 5.5"/></svg>',
  no: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11"/></svg>'
};
@include pages/games/round-lamps.js
function sayAsk(el, text) { el.className = "say"; el.innerHTML = text ? `<span>${text}</span>` : ""; }
// after an answer. Right: a tick and the reason. Wrong with a reason: the reason alone, in the strip's own ink, because a cross beside it would say the reason is wrong; the verdict
// and its cross then stand on the key you pressed (answerTab) or on what you typed. No reason: the verdict itself, also without a mark. note: a quiet second line
function sayVerdict(el, ok, big, why = "", note = "") {
  const own = ok && !!el.closest(".ttray,.mxbox,.slock"); // these say "right" with the thing itself
  el.className = "say " + (ok ? "ok" : "no") + ((why || big).replace(/\.$/, "").length < 24 && !note ? " wy1" : ""); // wy1: short enough for one large line
  el.innerHTML = `${ok ? `<i class="ans-mark">${QMARK.ok}</i>` : ""}<span class="ans-why">${why ? `<u>${big}. </u>` : ""}${why || big}${note ? `<small>${note}</small>` : ""}</span>`;
  if (ok && !own) FX.lit(el.closest(".plate"));
  FX.a(el.lastElementChild, [{ transform: "translateY(8px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180 });
  if (el.children[1]) FX.a(el.firstElementChild, [{ transform: "scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180 });
}
// the name plate along the foot of a key: "Answer" on the one you did not find, the verdict with its cross on the wrong one you pressed (looks: themes/lab/screens/answer-keys.css)
function answerTab(key, text = "Answer", cls = "okt") { const t = document.createElement("span"); t.className = "rtag " + cls; t.innerHTML = (cls === "bad" ? QMARK.no : "") + text; key.appendChild(t); }
// a wrong key drops: it jumps in its place, falls and stays down (looks: themes/lab/screens/answer-keys.css)
function keyDrop(key) { FX.solo(key, [{ transform: "translateY(-6px)" }, { transform: "translateY(3px)", offset: .55 }, { transform: "translateY(-1px)", offset: .8 }, { transform: "none" }], { duration: 260, easing: "ease-in" }); }
// draw(what is typed, with a real minus sign) runs on every key press; call the function it returns after clearing the box
function typedInto(inp, draw) {
  inp.classList.add("typed"); const show = () => draw(inp.value.replace("-", "\u2212"));
  inp.addEventListener("input", show); return show;
}
