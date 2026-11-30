/* ABOUT THIS FILE
   Activity sits lower on Progress, after the skill sections.
*/
/* v76: Activity sits lower on Progress, after the skill sections */
(() => {
  const rp0 = renderProgress;
  renderProgress = function () {
    const out = rp0.apply(this, arguments);
    const move = () => {
      const h = document.querySelector(".prog .heat"); if (!h) return;
      const every = [...document.querySelectorAll(".prog .plab")].find(x => /every game/i.test(x.textContent));
      const at = every || document.querySelector(".prog .pcat"); if (at) at.before(h);
    };
    move(); requestAnimationFrame(move); setTimeout(move, 60);
    return out;
  };
  if (location.hash === "#progress") App.route();
})();
