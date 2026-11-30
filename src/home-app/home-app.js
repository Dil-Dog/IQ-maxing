/* ABOUT THIS FILE
   Home Screen app only: offline worker hookup, update checks, persistent storage, status-bar color.
*/
/* Home Screen copy: offline worker, persistent storage, status bar follows the app's light/dark theme */
(() => {
  /* updates: check whenever the app comes back to the front; when a new version takes over, reload on Today (never mid-game) */
  if ("serviceWorker" in navigator) {
    let reg = null, had = !!navigator.serviceWorker.controller, want = false;
    const go = () => { if (!want) return; const h = location.hash.slice(1); if ((window.App && App.current) || (typeof GAMES !== "undefined" && GAMES.some(g => g.id === h))) return; want = false; location.reload(); };
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) { want = true; setTimeout(go, bar ? 900 : 0); } had = true; });
    /* update progress: a flat stick figure pushes the stone up the hill as the new version downloads */
    let bar = null, hideT = null;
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
    const show = (p, ready) => {
      if (!bar) mk(); clearTimeout(hideT); bar.hidden = false;
      const t = 0.11 + 0.86 * p, x = SX + (EX - SX) * t, y = SY + (EY - SY) * t;
      bar.querySelector(".um").setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ANG.toFixed(2)})`);
      const r = bar.querySelector(".ur"); r.setAttribute("x2", x.toFixed(1)); r.setAttribute("y2", y.toFixed(1));
      bar.querySelector("em").textContent = Math.round(p * 100) + "%";
      const tb = document.getElementById("tabbar"); bar.style.bottom = ((tb && tb.offsetHeight) || 0) + 10 + "px";
      if (ready) {
        bar.classList.add("done");
        bar.querySelector("span").textContent = (window.App && App.current) ? "Updated · opens on Today" : "Updated";
        hideT = setTimeout(() => { bar.hidden = true; bar.classList.remove("done"); bar.querySelector("span").textContent = "Updating"; }, 2600);
      }
    };
    navigator.serviceWorker.addEventListener("message", e => { const d = e.data || {}; if (d.t === "upd" && had) show(Math.max(0, Math.min(1, d.p || 0)), !!d.ready); });
    addEventListener("hashchange", () => setTimeout(go, 50));
    window.IQM_checkUpdate = () => reg ? reg.update().then(() => !!(reg.installing || reg.waiting)) : Promise.resolve(false);
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(r => { reg = r; }).catch(() => {}));
    document.addEventListener("visibilitychange", () => { if (!document.hidden && reg) reg.update().catch(() => {}); });
  }
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  const m = document.querySelector('meta[name="theme-color"]');
  const sync = () => { try { m.content = document.documentElement.dataset.theme === "dark" ? "#0E0E11" : "#F4F4F5"; } catch (e) {} };
  sync(); new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
