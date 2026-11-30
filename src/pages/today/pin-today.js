/* ABOUT THIS FILE
   Today stays still when it fits the screen.
*/
/* v82: pin Today when its content fits the screen */
(() => {
  const root = document.documentElement;
  const px = v => parseFloat(v) || 0;
  const fits = () => {
    const app = document.getElementById("app"); if (!app) return false;
    let bottom = 0;
    for (const c of app.children) { const r = c.getBoundingClientRect(); if (r.height) bottom = Math.max(bottom, r.bottom + scrollY + px(getComputedStyle(c).marginBottom)); }
    const w = document.querySelector(".wrap"); if (w && w.style.transform) return root.classList.contains("pin");
    const need = bottom + px(getComputedStyle(app).paddingBottom) + px(getComputedStyle(document.body).paddingBottom);
    return need <= innerHeight + 1;
  };
  let raf = 0;
  const check = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
    const home = root.dataset.scr === "home" && !(window.App && App.current);
    const on = home && fits();
    if (on && !root.classList.contains("pin") && scrollY) scrollTo(0, 0);
    root.classList.toggle("pin", on);
  }); };
  new MutationObserver(check).observe(root, { attributes: true, attributeFilter: ["data-scr", "class"], childList: true, subtree: true });
  addEventListener("resize", check); addEventListener("orientationchange", check);
  try { document.fonts && document.fonts.ready.then(check); } catch (e) {}
  /* iOS can still pan a locked page: stop that, unless the finger is in something that scrolls itself */
  const scrollsItself = el => { for (; el && el !== document.body; el = el.parentElement) { const s = getComputedStyle(el); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) return true; } return false; };
  addEventListener("touchmove", e => { if (root.classList.contains("pin") && e.cancelable && !scrollsItself(e.target)) e.preventDefault(); }, { passive: false });
  check();
})();
