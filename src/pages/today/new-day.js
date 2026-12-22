/* ABOUT THIS FILE
   Today turns over to the new day by itself (v178). When the app stays open past midnight, Today is drawn again:
   when the app comes back to the front, within a minute if it is on screen, or on a tap of the Today key.
*/
(() => {
  let drawn = todayKey(); // the day the screen shows
  const r0 = App.route;
  App.route = function () { drawn = todayKey(); return r0.apply(this, arguments); };
  const check = () => {
    if (drawn === todayKey() || App.current || !Chrome.els || !Chrome.els.sheet.hidden || document.querySelector(".tsheet,.rstask,.olsheet")) return;
    if (document.documentElement.dataset.scr === "home") App.route(); else { drawn = todayKey(); Chrome.paint(); }
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest('[data-tab=""]')) check(); }, true);
  setInterval(() => { if (!document.hidden) check(); }, 60000);
})();
