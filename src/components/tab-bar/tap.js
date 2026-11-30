/* ABOUT THIS FILE
   Tab bar tap animations. This file continues the code from the file listed just before it in src/app.html.
*/
   The bar is rebuilt on every route, so the tapped tab is re-marked after Chrome.paint. */
(() => {
  let last = null;
  const mark = () => {
    if (!last || Date.now() - last.t > 900) return;
    const b = document.querySelector(`#tabbar [data-tab="${last.k}"]`);
    if (!b || b.classList.contains("tap")) return;
    b.querySelectorAll("svg path").forEach(p => p.setAttribute("pathLength", "1"));
    b.classList.add("tap"); setTimeout(() => b.classList.remove("tap"), 750);
  };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#tabbar [data-tab]"); if (!b) return;
    last = { k: b.dataset.tab, t: Date.now() }; mark();
  }, true);
  const p0 = Chrome.paint;
  Chrome.paint = function () { const r = p0.apply(this, arguments); try { mark(); } catch (e) {} return r; };
})();
