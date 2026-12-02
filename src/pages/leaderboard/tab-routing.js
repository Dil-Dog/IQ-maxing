/* ABOUT THIS FILE
   Routing: the Leaderboard tab, Settings is a gear on Today. Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  /* ---- routing + tab bar: the Settings tab becomes Leaderboard (Settings is a gear on Today) ---- */
  const Hd = document.documentElement;
  const route0 = App.route;
  App.route = function () {
    if (location.hash !== "#boards") return route0.apply(this, arguments);
    this.skip = null; this.clean(); this.current = null; this.backTo = "";
    Hd.classList.remove("help", "sheet-open"); Hd.dataset.scr = "boards";
    renderBoards(); window.scrollTo(0, 0); Chrome.paint();
    $("#app").onclick = e => { navClick(e); };
  };
  const paint0 = Chrome.paint;
  Chrome.paint = function () {
    paint0.apply(this, arguments);
    if (!this.els) return;
    const on = Hd.dataset.scr === "boards";
    const s = this.els.tab.querySelector("[data-settings]");
    if (s) s.outerHTML = `<button data-tab="boards" class="${on ? "on" : ""}" aria-label="Leaderboard"${on ? ' aria-current="page"' : ""}>${PODIUM}Leaderboard</button>`;
    const anchor = this.els.side.querySelector('[data-tab="trials"]') || this.els.side.querySelector('[data-tab="progress"]');
    if (anchor && !this.els.side.querySelector('[data-tab="boards"]')) anchor.insertAdjacentHTML("afterend", `<button class="it${on ? " on" : ""}" data-tab="boards">${PODIUM}Leaderboard</button>`);
  };
  // Settings gear on Today
  document.addEventListener("click", e => { if (e.target.closest(".hset")) { e.preventDefault(); Chrome.openSheet(); } });

  window.Online = { result, chess, openBoard, flush, me };
  /* back online or back in the app: send what waited, and if the server was out of reach, look again (v140) */
  const retry = () => { flush(); if (up === true || navigator.onLine === false) return; pingP = ping(); pingP.then(() => { if (up && here()) renderBoards(); }); };
  window.addEventListener("online", retry);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) retry(); });
  setTimeout(() => { flush(); dayFill(); if (me()) profileSoon(); }, 3000);
  if (location.hash === "#boards") App.route(); else Chrome.paint();
