/* ABOUT THIS FILE
   Greek theme: the papyrus Settings scroll stays still and rolls down on close.
*/
/* round 20 (Dylan 2026-11-29): the papyrus Settings scroll no longer jumps. Tapping a choice re-draws the sheet without
   replaying the slide-up, and closing rolls it back down instead of vanishing. */
(() => {
  const H = document.documentElement, rm = matchMedia("(prefers-reduced-motion: reduce)");
  let t = 0;
  const o0 = Chrome.openSheet, c0 = Chrome.closeSheet;
  Chrome.openSheet = function () {
    const el = this.els && this.els.sheet, was = el && !el.hidden && !el.classList.contains("closing");
    if (t) { clearTimeout(t); t = 0; } if (el) el.classList.remove("closing");
    const r = o0.apply(this, arguments);
    if (el) el.classList.toggle("keep", !!was);
    return r;
  };
  Chrome.closeSheet = function () {
    const el = this.els && this.els.sheet, self = this;
    if (!el || el.hidden || H.dataset.skin !== "greek" || rm.matches) { if (el) el.classList.remove("keep", "closing"); return c0.apply(this, arguments); }
    if (el.classList.contains("closing")) return;
    el.classList.add("closing");
    t = setTimeout(() => { t = 0; el.classList.remove("closing", "keep"); c0.call(self); }, 260);
  };
})();
