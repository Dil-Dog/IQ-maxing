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
function sayVerdict(el, ok, big, why = "") {
  // the word and reasoning games say "right" with the thing itself, so the strip has one quiet line: a tick and the reason
  const own = ok && !!el.closest(".ttray,.mxbox,.sebox"), one = own && why && big === "Correct";
  el.className = "say " + (ok ? "ok" : "no") + (one ? " one" : "");
  el.innerHTML = `<b>${QMARK[ok ? "ok" : "no"]}${one ? `<u>${big}. </u>` : big}</b>${why ? `<span>${why}</span>` : ""}`;
  if (ok && !own) FX.lit(el.closest(".plate"));
  FX.a(el.firstElementChild, [{ transform: "translateY(8px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180 });
}
// draw(what is typed, with a real minus sign) runs on every key press; call the function it returns after clearing the box
function typedInto(inp, draw) {
  inp.classList.add("typed"); const show = () => draw(inp.value.replace("-", "\u2212"));
  inp.addEventListener("input", show); return show;
}
