/* ABOUT THIS FILE
   Saving and loading progress: a copy in this browser plus the private per-person cloud doc.
*/
/* ---------- storage: localStorage cache + private per-person db doc ---------- */
const Store = {
  data: { v: 1, updated: 0, stats: {}, modes: {}, chess: { rating: 1000, seen: [] }, days: [] },
  ref: null, q: Promise.resolve(), synced: false, ro: false,
  load() {
    try { const s = localStorage.getItem("iqmax.v1"); if (s) Object.assign(this.data, JSON.parse(s)); } catch (e) {}
  },
  saveLocal() { try { localStorage.setItem("iqmax.v1", JSON.stringify(this.data)); } catch (e) {} },
  push() {
    if (!this.ref) return;
    const body = JSON.parse(JSON.stringify(this.data));
    this.q = this.q.then(() => this.ref.set(body)).then(() => { if (this.ro) { this.ro = false; this.synced = true; App.renderSync(); } }).catch(e => { const c = e && e.code; if (c === "invalid_argument" || c === "not_granted" || c === "permission_denied" || c === "not_writer") { this.ro = true; this.synced = false; App.renderSync(); } });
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
      const snap = await Promise.race([this.ref.get(), timeout]);
      if (!snap) return;
      const remote = snap.exists ? snap.data() : null;
      if (!remote) { this.push(); await Promise.race([this.q, timeout]); if (this.ro) return; }
      this.synced = true;
      if (remote && (remote.updated || 0) > (this.data.updated || 0)) {
        this.data = Object.assign({ v: 1, updated: 0, stats: {}, modes: {}, chess: { rating: 1000, seen: [] }, days: [] }, JSON.parse(JSON.stringify(remote)));
        this.saveLocal();
        applyTheme();
        applyLay(); if (!App.current) App.route();
      } else if (remote && (this.data.updated || 0) > (remote.updated || 0)) this.push();
      App.renderSync();
    } catch (e) {}
  }
};
const S = () => Store.data;

function statKey(id, mode) { return mode ? id + "." + mode : id; }
