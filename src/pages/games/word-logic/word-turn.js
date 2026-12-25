/* ABOUT THIS FILE
   Word Logic: from an answer to the next question. The reason stays long enough to be read; a tap anywhere on the game (or Enter, Space or a number key) goes on at once: wlGoOn().
   The small arrow at the end of the name bar says so (word-name.css). wlAsk() words the question, wlLevelUp() says that a new level has begun. Listed by word-logic.js.
*/
const WL_STAY = { ok: 2700, no: 4200 }, WL_DEAF = { ok: 450, no: 800 }; // how long a reason stays (right: 2.2 s once the bar lies there), and how long a tap still belongs to the answer
const WL_NUMBER = /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)$/i;
const wlAsk = opts => `Which ${opts.every(w => WL_NUMBER.test(w)) ? "number" : "word"} doesn’t belong?`;
// "Level 2" beside the points until the next question stands
function wlLevelUp(line, level) {
  const s = document.createElement("span"); s.className = "wllv"; s.textContent = "Level " + level; $("b", line).after(s);
  FX.a(s, [{ transform: "translateY(8px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, delay: 260, fill: "backwards" });
}
// wait(ok, next) starts the pause after an answer. fresh() is true for a blink after a tap went on, so a double tap does not answer the next question
function wlGoOn(stage, ctx, sign) {
  let next = null, from = 0, turn = 0, went = -1e9;
  const go = () => { const f = next; next = null; stage.removeEventListener("click", tap, true); if (f) f(); };
  const early = () => { if (!next || performance.now() < from) return false; went = performance.now(); go(); return true; };
  const tap = e => { if (!sign.isConnected) return stage.removeEventListener("click", tap, true); if (next) e.stopPropagation(); early(); };
  ctx.key(e => { if (/^([1-5 ]|Enter)$/.test(e.key) && next) { e.preventDefault(); early(); } });
  return {
    wait(ok, f) { const n = ++turn, k = ok ? "ok" : "no"; next = f; from = performance.now() + WL_DEAF[k]; stage.addEventListener("click", tap, true); ctx.t(() => { if (n === turn) go(); }, WL_STAY[k]); },
    fresh: () => performance.now() - went < 250
  };
}
