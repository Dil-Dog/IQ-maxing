/* ABOUT THIS FILE
   Home Screen app only: offline worker hookup, update checks, persistent storage, status-bar color.
*/
/* Home Screen copy: offline worker, persistent storage, status bar follows the app's light/dark theme */
(() => {
  /* updates: check whenever the app comes back to the front; when a new version takes over, reload on Today (never mid-game) */
  if ("serviceWorker" in navigator) {
    let reg = null, had = !!navigator.serviceWorker.controller, want = false;
    const inGame = () => (typeof App !== "undefined" && !!App.current) || (typeof GAMES !== "undefined" && GAMES.some(g => g.id === location.hash.slice(1)));
    // typing something, or Settings open: the reload waits, so nothing typed is lost
    const busy = () => { const s = document.getElementById("sheet"), asked = s && s.dataset.updating; return (s && !s.hidden && !asked) || !!document.querySelector(".rstask") || [...document.querySelectorAll("input,textarea")].some(x => x === document.activeElement || (x.type !== "range" && x.type !== "checkbox" && !x.readOnly && x.value && x.offsetParent !== null)); };
    let again = null;
    const go = () => { if (!want || inGame()) return; if (busy()) { clearTimeout(again); again = setTimeout(go, 2000); return; } want = false; location.reload(); };
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) { want = true; setTimeout(go, bar ? 900 : 0); } had = true; });
    /* update progress: a flat stick figure pushes the stone up the hill as the new version downloads */
    let bar = null, hideT = null, now = null; // now = the last progress heard, shown again after a game
    const SX = 10, SY = 60, EX = 290, EY = 34, ANG = Math.atan2(EY - SY, EX - SX) * 180 / Math.PI;
    const mk = () => {
      bar = document.createElement("div"); bar.id = "upd"; bar.setAttribute("role", "status");
      bar.innerHTML = `<div class="ut"><span>Updating</span><em>0%</em></div><svg viewBox="0 0 300 66" aria-hidden="true">
        <line class="ug" x1="${SX}" y1="${SY}" x2="${EX}" y2="${EY}"/><line class="ur" x1="${SX}" y1="${SY}" x2="${SX}" y2="${SY}"/>
        <g class="um"><circle class="us" cx="0" cy="-9" r="9"/>
          <g class="uf"><circle cx="-12" cy="-30" r="3.6"/><path d="M-15 -25 L-23 -13 M-16 -23 L-9 -14 M-15.5 -24 L-9 -18"/>
          <path class="l1" d="M-23 -13 L-29 0 M-23 -13 L-17 -6 L-19 0"/><path class="l2" d="M-23 -13 L-23 -5 L-27 0 M-23 -13 L-15 0"/></g></g></svg>`;
      document.body.appendChild(bar);
    };
    const hide = () => { clearTimeout(hideT); now = null; if (bar) { bar.hidden = true; bar.classList.remove("done"); bar.querySelector("span").textContent = "Updating"; } };
    const show = (p, ready) => {
      now = ready ? null : p;
      if (inGame()) { clearTimeout(hideT); if (bar) bar.hidden = true; hideT = setTimeout(hide, 20000); return; } // never over a game's keys (v178)
      if (!bar) mk(); clearTimeout(hideT); bar.hidden = false;
      const t = 0.11 + 0.86 * p, x = SX + (EX - SX) * t, y = SY + (EY - SY) * t;
      bar.querySelector(".um").setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ANG.toFixed(2)})`);
      const r = bar.querySelector(".ur"); r.setAttribute("x2", x.toFixed(1)); r.setAttribute("y2", y.toFixed(1));
      bar.querySelector("em").textContent = Math.round(p * 100) + "%";
      const tb = document.getElementById("tabbar"); bar.style.bottom = ((tb && tb.offsetHeight) || 0) + 10 + "px";
      if (!ready) hideT = setTimeout(hide, 20000); // nothing heard for 20 s: the download has stopped
      else {
        bar.classList.add("done");
        bar.querySelector("span").textContent = "Updated";
        hideT = setTimeout(hide, 2600);
      }
    };
    navigator.serviceWorker.addEventListener("message", e => { const d = e.data || {}; if (d.t !== "upd" || !had) return; if (d.fail) { hide(); const s = document.getElementById("sheet"), m = s && s.dataset.updating && s.querySelector("#ver .vermsg"); if (m) { delete s.dataset.updating; m.textContent = "The update didn't finish. Try again in a few minutes."; } } else show(Math.max(0, Math.min(1, d.p || 0)), !!d.ready); });
    addEventListener("hashchange", () => setTimeout(() => { if (inGame()) { if (bar) bar.hidden = true; } else if (now != null) show(now, false); go(); }, 50));
    window.IQM_checkUpdate = () => { if (!reg) return Promise.resolve(false); const was = reg.active; return reg.update().then(() => !!(reg.installing || reg.waiting) || want || reg.active !== was); }; // a quick update may be in already
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(r => { reg = r; }).catch(() => {}));
    document.addEventListener("visibilitychange", () => { if (!document.hidden && reg) reg.update().catch(() => {}); });
  }
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  const m = document.querySelector('meta[name="theme-color"]');
  // the strip around the clock: as dark as the screen is, also in a memory game, whose whole screen is a dark room
  const root = document.documentElement, room = () => root.dataset.scr === "game" && root.hasAttribute("data-room") && !root.classList.contains("help") && innerWidth < 700;
  const sync = () => { try { const c = root.dataset.theme === "dark" ? "#0E0E11" : room() ? "#24242B" : "#F4F4F5"; if (m.content !== c) m.content = c; } catch (e) {} };
  sync(); new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-room", "data-scr", "class"] });
})();
