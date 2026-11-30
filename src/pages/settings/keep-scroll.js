/* ABOUT THIS FILE
   Settings keeps its scroll position when a setting changes.
*/
/* v123: Settings no longer jumps when a setting changes: a re-render keeps the scroll position and does not replay the slide-up */
(() => {
  const o = Chrome.openSheet;
  Chrome.openSheet = function () {
    const sh = this.els && this.els.sheet, was = sh && !sh.hidden, p0 = was && sh.querySelector(".shp"), top = p0 ? p0.scrollTop : 0;
    const r = o.apply(this, arguments);
    if (was) { const p = sh.querySelector(".shp"), bg = sh.querySelector(".shbg"); [p, bg].forEach(e => { if (e) e.style.animation = "none"; }); if (p) p.scrollTop = top; }
    return r;
  };
})();

