/* ABOUT THIS FILE
   Points for a right answer: "+4" comes up beside the score (Ink also takes one away: "−1", red), in the line above the game, in the same place in every game; and the run counter in the
   message strip's right corner: five notches, one for each right answer in a row. When they are full a plate comes down over them like a stamp: ×2 pts, then ×3, ×4. A game whose next question comes at once gives a shorter time (ms), so that "+1" is gone when that question stands. Looks: themes/lab/screens/success.css.
*/
/* ---------- combo streaks ---------- */
// "+4" stands right after the words on the line, never over the board: the score beside it rolls to its new number at the same moment
function floatPts(from, text, ms = 700) {
  const stage = from && from.closest("#stage"), line = stage && $(".status", stage); if (!line || !FX.ok()) return;
  requestAnimationFrame(() => { // by now the game has written the new score
    if (!line.isConnected || !line.offsetHeight) return;
    const n = $(".rdn", line) || $("b", line); if (n && !n.getAnimations().length) { n.style.display = "inline-block"; FX.a(n, [{ transform: "translateY(12px)", opacity: 0.35 }, { transform: "translateY(-2px)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 220 }); }
    const old = $(".floatpts", stage); if (old) old.remove();
    const L = line.getBoundingClientRect(), all = document.createRange(); all.selectNodeContents(line);
    const words = [...all.getClientRects()].filter(r => r.width && r.top < L.top + 20), nb = ($("b", line) || line).getBoundingClientRect(), f = document.createElement("span");
    // what else stands on the line: the mode key, and your best when it stays beside the key
    const best = $(".gwrap:is(.bst1,.bst2) #gmeta .chip"), key = $(".mlab"), stop = Math.min(innerWidth - 12, ...[best, key].filter(e => e && e.offsetWidth).map(e => e.getBoundingClientRect()).filter(r => Math.abs(r.top - L.top) < 30).map(r => r.left - 4));
    f.className = text[0] === "+" ? "floatpts" : "floatpts off"; f.textContent = text; f.setAttribute("aria-hidden", "true"); stage.appendChild(f);
    const x = Math.max(...words.map(r => r.right), nb.right) + 8; if (x + f.offsetWidth > stop) { f.remove(); return; }
    f.style.left = x + "px"; f.style.top = nb.top + nb.height / 2 + "px";
    const off = () => f.remove(), at = (x, s) => `translate(${x}px,-50%) scale(${s})`;
    f.animate([{ transform: at(0, 0.4), opacity: 0 }, { transform: at(0, 1.12), opacity: 1, offset: 0.14 }, { transform: at(0, 1), opacity: 1, offset: 0.26 }, { transform: at(0, 1), opacity: 1, offset: 0.8 }, { transform: at(0, 0.7), opacity: 0 }], { duration: ms }).finished.then(off, off);
  });
}
function makeCombo(after, ms) {
  const box = $(".plate,.rot,.sign-wall", after.parentNode), el = document.createElement("div"); el.className = "combo"; box.appendChild(el);
  el.innerHTML = `<b></b><span aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
  const [eb, es] = el.children; let n = 0, best = 0;
  const mult = () => n >= 15 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : 1;
  const draw = up => {
    const m = mult(), on = m === 4 ? 5 : n % 5; el.className = "combo m" + m + (n ? " on" : "");
    // a higher number is stamped on: the plate falls from close by, hits the notches and settles. Back to ×1 it rolls up
    // Quick Math's plate lands almost twice as large and stands like that for a moment: there you look at the numbers, not at the corner
    if (eb._m !== m) { const old = eb.lastElementChild, u = document.createElement("u"), d = m > (eb._m || 0) ? -100 : 100; eb._m = m; u.innerHTML = `×${m}<small>pts</small>`; eb.appendChild(u);
      if (old && FX.ok() && up && box.matches(".mbox")) { old.remove(); FX.a(eb, [{ transform: "scale(3) rotate(5deg)", opacity: 0, easing: "ease-in" }, { transform: "translate(-2px,16px) scale(1.75)", opacity: 1, offset: .17 }, { transform: "translate(-2px,16px) scale(1.9)", opacity: 1, offset: .25 }, { transform: "translate(-2px,16px) scale(1.9)", opacity: 1, offset: .72, easing: "ease-in-out" }, { transform: "none", opacity: 1 }], { duration: 640, easing: "linear" }); }
      else if (old && FX.ok() && up) { old.remove(); FX.a(eb, [{ transform: "scale(2.2) rotate(5deg)", opacity: 0 }, { transform: "scale(1.85) rotate(4deg)", opacity: 1, offset: .25 }, { transform: "scale(.9)", opacity: 1, offset: .6 }, { transform: "scale(1.06)", opacity: 1, offset: .8 }, { transform: "none", opacity: 1 }], { duration: 290, easing: "ease-in" }); FX.a(es, [{ translate: "0 0" }, { translate: "0 0", offset: .58 }, { translate: "0 4px", offset: .68 }, { translate: "0 0" }], { duration: 290 }); }
      else if (old && FX.ok()) { FX.a(u, [{ transform: `translateY(${d}%)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.3,1.3,.5,1)" }); setTimeout(() => old.remove(), 230); } else if (old) old.remove(); }
    [...es.children].forEach((i, k) => i.className = k < on ? "on" : "");
  };
  draw();
  return {
    hit(anchor, w = 1) { const m0 = mult(); n++; best = Math.max(best, n); const m = m0 * w, up = mult() > m0; if (up) Sound.play("level"); floatPts(anchor, "+" + m, ms); FX.lit($(".rtgt", box) || box); draw(up); return m; },
    miss() { n = 0; draw(false); },
    get best() { return best; }, get n() { return n; }
  };
}
