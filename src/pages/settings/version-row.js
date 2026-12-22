/* ABOUT THIS FILE
   Version row in Settings, with an update check in the Home Screen app.
*/
window.IQM_VERSION = 178;
/* v83: version row at the end of Settings, with an update check in the Home Screen app */
(() => {
  const V = window.IQM_VERSION, HOME = !!window.IQM_HOME;
  const row = () => `<div class="srow" id="ver"><span>Version</span><div class="verln"><b>${V}</b><small>${HOME ? "Home Screen app" : "Updates by itself"}</small>${HOME ? '<button type="button" data-ver="check">Check for update</button>' : ""}</div><small class="vermsg" aria-live="polite"></small></div>`;
  const orig = Chrome.openSheet;
  Chrome.openSheet = function () {
    const r = orig.apply(this, arguments);
    try {
      const sh = this.els.sheet; if (sh.querySelector("#ver")) return r;
      const rows = sh.querySelectorAll(".srow"); const last = rows[rows.length - 1]; if (!last) return r;
      last.insertAdjacentHTML("afterend", row());
      const b = sh.querySelector('[data-ver="check"]');
      if (b) b.addEventListener("click", () => {
        const m = sh.querySelector("#ver .vermsg"); delete sh.dataset.updating; m.textContent = "Checking…"; b.disabled = true;
        const t = setTimeout(() => { m.textContent = "Couldn't check. Are you offline?"; b.disabled = false; }, 8000);
        (window.IQM_checkUpdate ? IQM_checkUpdate() : Promise.resolve(false)).then(found => {
          clearTimeout(t); b.disabled = false;
          if (found) sh.dataset.updating = 1; m.textContent = found ? "New version found. Updating…" : "You're up to date.";
        }).catch(() => { clearTimeout(t); b.disabled = false; m.textContent = "Couldn't check. Are you offline?"; });
      });
    } catch (e) {}
    return r;
  };
})();
