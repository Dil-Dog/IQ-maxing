/* ABOUT THIS FILE
   Saving and loading progress: a copy in this browser plus the private per-person cloud doc.
*/
/* ---------- storage: localStorage cache + private per-person db doc ---------- */
const Store = {
  data: { v: 1, updated: 0, stats: {}, modes: {}, chess: { rating: 1000, seen: [] }, days: [] },
  ref: null, q: Promise.resolve(), synced: false, ro: false, ahead: false,
  load() {
    try { const s = localStorage.getItem("iqmax.v1"); if (s) Object.assign(this.data, JSON.parse(s)); } catch (e) {}
  },
  // full: the phone refused to save (its storage is full), so Settings and Today can say so
  full: false,
  saveLocal() {
    if (OtherCopies.swapped()) return;
    OtherCopies.take(); // another open copy of the app may have saved since (other-copies.js)
    try { localStorage.setItem("iqmax.v1", JSON.stringify(this.data)); OtherCopies.mark(); this.setFull(false); } catch (e) { this.setFull(true); }
  },
  // rounds that are nowhere but on this screen: the phone refused to save, and the account does not have them either
  get unsaved() { return this.full && (!this.synced || this.dirty); },
  setFull(v) { if (this.full === v) return; this.full = v; App.renderSync(); },
  /* v175: the cloud copy is always read before it is replaced. If it changed since this device last saw it (another
     device, or a brand-new browser that hasn't loaded it yet), the two are merged (merge.js). Nothing is sent until that
     read works; a failed one is tried again later. "iqmax.sync" remembers the last copy both sides agreed on:
     seen = its "updated" stamp, at = when (rounds after it are the ones the cloud doesn't have). */
  sync: { seen: null, at: null, id: null }, busy: false, dirty: false, retry: null,
  mine: false, // true once this browser's progress is known to belong to this account
  agreed(stamp, at) { this.mine = true; this.sync = { seen: stamp, at, id: this.sync.id }; try { localStorage.setItem("iqmax.sync", JSON.stringify(this.sync)); } catch (e) {} },
  push() {
    if (!this.ref) return;
    this.dirty = true; if (this.busy) return; this.busy = true;
    this.q = this.exchange().catch(() => {}).then(() => { this.busy = false; });
  },
  late(p) { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error("timeout")), 10000); })]).finally(() => clearTimeout(t)); },
  async exchange() {
    clearTimeout(this.retry);
    try {
      while (this.dirty) {
        this.dirty = false;
        const snap = await this.late(this.ref.get()), cloud = snap.exists ? snap.data() : null, stamp = cloud ? cloud.updated || 0 : null;
        if (cloud && stamp !== this.sync.seen) this.adopt(mergeProgress(this.data, cloud, this.sync.at, this.mine), cloud);
        if (cloud && stamp === (this.data.updated || 0) && !this.ahead) { this.agreed(stamp, Date.now()); this.good(); continue; }
        const body = JSON.parse(JSON.stringify(this.data)), at = Date.now();
        await this.late(this.ref.set(body));
        this.ahead = false; this.agreed(body.updated || 0, at); this.good();
      }
    } catch (e) {
      const c = e && e.code; this.dirty = true;
      if (c === "invalid_argument" || c === "not_granted" || c === "permission_denied" || c === "not_writer") { this.ro = true; this.synced = false; App.renderSync(); }
      else { this.retry = setTimeout(() => this.push(), 20000); if (this.full) App.renderSync(); }
    }
  },
  good() { const was = this.synced; this.ro = false; this.synced = true; if (!was || this.full) App.renderSync(); },
  // put a merged copy in place. A game on screen holds on to parts of the old one (the chess coach's data, a running
  // Trial), so those objects are refilled instead of swapped, and a game being played right now stays as it is.
  adopt(next, cloud) {
    const same = JSON.stringify(next) === JSON.stringify(cloud), old = this.data, live = App.current, cur = live && live.id === "coach" && old.coach ? old.coach.cur : undefined, run = live && old.trials ? old.trials.run : undefined;
    this.refill(old, next);
    if (cur !== undefined && next.coach) next.coach.cur = cur;
    if (run !== undefined) (next.trials = next.trials || {}).run = run;
    // does the merged copy hold anything the cloud's doesn't? then it still has to be sent
    this.data = next; this.ahead = !same || !!cur || !!run;
    if (this.ahead) next.updated = Math.max(Date.now(), (next.updated || 0) + 1);
    this.saveLocal(); applyTheme(); applyLay(); if (!App.current) App.route();
  },
  refill(old, next) {
    ["chess", "coach", "trials", "levels", "modes"].forEach(k => {
      if (!old[k] || !next[k] || old[k] === next[k]) return;
      Object.keys(old[k]).forEach(f => { if (!(f in next[k])) delete old[k][f]; }); next[k] = Object.assign(old[k], next[k]);
    });
  },
  commit() { this.data.updated = Date.now(); this.saveLocal(); this.push(); },
  async connect() {
    try {
      if (!window.claude || !window.claude.use) return;
      const timeout = new Promise(r => setTimeout(() => r(null), 10000));
      const [db, user] = await Promise.race([Promise.all([claude.use("db"), claude.use("user")]), timeout.then(() => [null, null])]);
      if (!db || !user) { this.ro = !window.IQM_HOME; App.renderSync(); return; }
      const id = await user.id(); if (!id) { this.ro = true; App.renderSync(); return; }
      this.ref = db.collection("data/users/" + id).doc("progress");
      try { this.sync = JSON.parse(localStorage.getItem("iqmax.sync")) || this.sync; } catch (e) {}
      this.mine = this.sync.id === id;
      if (OtherCopies.account(id)) { this.ref = null; return; } // someone else's progress was here: swapped, and the page reloads
      document.addEventListener("visibilitychange", () => { if (!document.hidden) this.push(); });
      this.push(); await this.q; App.renderSync();
    } catch (e) {}
  }
};
const S = () => Store.data;

function statKey(id, mode) { return mode ? id + "." + mode : id; }
