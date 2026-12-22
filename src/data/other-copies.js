/* ABOUT THIS FILE
   Keeps two copies of the app on one device from overwriting each other (v178).
   1. The app open twice (two browser tabs, or the installed app and a tab): both save to the same place. Each save leaves
      a mark (localStorage "iqmax.w"). A copy that finds a mark that isn't its own takes in the other's rounds first.
   2. Two people signed in one after the other in the same browser: the first one's saved progress is put aside
      (localStorage "iqmax-aside", by account) and comes back when they sign in again.
   Used by store.js.
*/
const OtherCopies = {
  me: Math.random().toString(36).slice(2, 8), n: 0, w: null, at: Date.now(), busy: false,
  now() { try { return localStorage.getItem("iqmax.w"); } catch (e) { return null; } },
  // called right after this copy has saved
  mark() { this.w = this.me + "." + ++this.n; this.at = Date.now(); localStorage.setItem("iqmax.w", this.w); },
  // another account was opened in this browser (another tab swapped the saved progress): start again as that person, save nothing
  swapped() {
    let id = null; try { id = (JSON.parse(localStorage.getItem("iqmax.sync")) || {}).id; } catch (e) {}
    if (!id || !Store.sync.id || id === Store.sync.id) return false;
    Store.ref = null; location.reload(); return true;
  },
  // called before saving, when another copy saves, and when the app comes back to the front
  take() {
    const w = this.now(); if (this.busy || !w || w === this.w) return false;
    this.busy = true;
    try {
      const other = JSON.parse(localStorage.getItem("iqmax.v1")); this.w = w; if (!other || !other.stats) return false;
      const old = Store.data, next = mergeProgress(old, other, this.at), live = App.current;
      if (live && live.id === "coach" && old.coach && next.coach) next.coach.cur = old.coach.cur; // a game on screen stays as it is
      if (live && old.trials && old.trials.run) (next.trials = next.trials || {}).run = old.trials.run;
      Store.refill(old, next); Store.data = next; this.at = Date.now(); return true;
    } catch (e) { return false; } finally { this.busy = false; }
  },
  account(id) {
    const was = Store.sync.id; Store.sync.id = id; if (!was || was === id) return false;
    const mine = {}, clear = () => Object.keys(localStorage).filter(k => k.startsWith("iqmax.")).forEach(k => localStorage.removeItem(k));
    try {
      Object.keys(localStorage).filter(k => k.startsWith("iqmax.")).forEach(k => { mine[k] = localStorage.getItem(k); });
      const all = JSON.parse(localStorage.getItem("iqmax-aside") || "{}"); clear();
      const back = all[id]; delete all[id]; all[was] = mine;
      Object.entries(back || {}).forEach(([k, v]) => localStorage.setItem(k, v));
      if (!back) localStorage.setItem("iqmax.sync", JSON.stringify({ seen: null, at: null, id }));
      localStorage.setItem("iqmax-aside", JSON.stringify(all));
    } catch (e) { // no room to put the first person's progress aside: put it back, and don't connect it to this account
      try { if (mine["iqmax.v1"]) clear(); Object.entries(mine).forEach(([k, v]) => localStorage.setItem(k, v)); } catch (x) {}
      Store.sync.id = was; Store.ref = null; Store.ro = true; App.renderSync(); return true;
    }
    location.reload(); return true;
  },
  init() {
    this.w = this.now();
    const look = () => { if (this.swapped()) return; if (this.take()) { applyTheme(); if (!App.current) App.route(); } };
    addEventListener("storage", e => { if (e.key === "iqmax.w") look(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) look(); });
  }
};
