/* ABOUT THIS FILE
   Greek theme: olive branch on a new best.
*/
/* round 15 (Dylan 2026-11-29): a new personal best drops an olive branch into the gap at the top of the laurel ring */
(() => {
  const H = document.documentElement;
  new MutationObserver(() => {
    if (H.dataset.skin !== "greek") return;
    const w = document.querySelector(".rpage.isbest .scorewrap"); if (!w || w.querySelector(".gkolive")) return;
    w.insertAdjacentHTML("beforeend", '<i class="gkolive" aria-hidden="true"></i>');
  }).observe(document.getElementById("app"), { childList: true, subtree: true });
})();

