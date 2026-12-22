/* ABOUT THIS FILE
   Backup: save progress to a file or text, and restore it.
*/
/* v70: Backup row in Settings. Save a backup file (or copy it as text), restore from a file or pasted text.
   Works in the claude.ai artifact (downloads capability, synced db) and in the Home Screen copy (Web Share, plain download). */
(() => {
  const LAST = "iqmax.lastbackup";
  // these belong to this phone only: sync marks, scores waiting to be sent, a half-finished join, the reminder
  const SKIP = [LAST, "iqmax.sync", "iqmax.w", "iqmax.oq", "iqmax.dayfill", "iqmax.remind", "iqmax.joining"];
  const HOME = !!window.IQM_HOME;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDay = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
  const summary = d => { const st = (d && d.stats) || {}; return { rounds: Object.values(st).reduce((a, s) => a + ((s && s.plays) || 0), 0), days: ((d && d.days) || []).length, games: Object.keys(st).length }; };
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

  let dl = null; // claude.ai downloads namespace, if this view has it
  const getDl = () => { if (dl !== null || !window.claude || !claude.use) return; dl = undefined; claude.use("downloads").then(n => { dl = n || false; }).catch(() => { dl = false; }); };

  function payload() {
    const keys = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("iqmax.") && !SKIP.includes(k)) { const v = localStorage.getItem(k); try { keys[k] = JSON.parse(v); } catch (e) { keys[k] = v; } } } } catch (e) {}
    keys["iqmax.v1"] = JSON.parse(JSON.stringify(Store.data));
    return { app: "IQ Maxing", kind: "backup", format: 1, saved: new Date().toISOString(), summary: summary(Store.data), keys };
  }
  const fileName = () => "iq-maxing-backup-" + todayKey() + ".json";

  // state of the row between re-renders of the sheet
  const ui = { open: false, msg: "", pending: null, text: "" };

  async function save() {
    const text = JSON.stringify(payload(), null, 1), name = fileName();
    const done = how => { ls.set(LAST, String(Date.now())); ui.msg = how; paint(); };
    try {
      if (dl) { await dl.save({ filename: name, data: text }); return done("Backup saved."); }
    } catch (e) { if (e && e.code === "declined") return; }
    try {
      const f = new File([text], name, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: "IQ Maxing backup" }); return done("Backup saved."); }
    } catch (e) { if (e && e.name === "AbortError") return; }
    try {
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      return done("Backup saved to Downloads.");
    } catch (e) {}
    ui.msg = "This view can't save files. Use Copy as text instead."; paint();
  }

  async function copy() {
    const text = JSON.stringify(payload());
    try { await navigator.clipboard.writeText(text); ls.set(LAST, String(Date.now())); ui.msg = "Copied. Paste it into Notes or Files to keep it."; ui.text = ""; paint(); return; } catch (e) {}
    ui.text = text; ui.msg = "Select all of this text and copy it:"; paint();
    const ta = document.querySelector("#bk .bkout"); if (ta) { ta.focus(); ta.select(); }
  }

  // a damaged file must not be restored: the app couldn't open with it
  const whole = d => !!d && typeof d === "object" && !!d.stats && typeof d.stats === "object" && !Array.isArray(d.stats) && Array.isArray(d.days)
    && Object.values(d.stats).every(s => s && Array.isArray(s.hist) && s.hist.every(Array.isArray));
  function parse(raw) {
    let o; try { o = JSON.parse(String(raw).trim()); } catch (e) { return null; }
    if (!o || typeof o !== "object") return null;
    if (o.kind === "backup" && o.keys && whole(o.keys["iqmax.v1"])) return o;
    if (whole(o)) return { saved: o.updated ? new Date(o.updated).toISOString() : null, keys: { "iqmax.v1": o } };
    return null;
  }
  function check(raw) {
    const b = parse(raw);
    if (!b) { ui.pending = null; ui.msg = "That isn't an IQ Maxing backup."; paint(); return; }
    ui.pending = b; ui.msg = ""; paint();
  }
  async function apply() {
    const b = ui.pending; if (!b) return;
    const DEF = { v: 1, updated: 0, stats: {}, modes: {}, chess: { rating: 1000, seen: [] }, days: [] };
    Object.entries(b.keys).forEach(([k, v]) => { if (k.startsWith("iqmax.") && k !== "iqmax.v1" && !SKIP.includes(k)) ls.set(k, typeof v === "string" ? v : JSON.stringify(v)); });
    Store.data = Object.assign(DEF, JSON.parse(JSON.stringify(b.keys["iqmax.v1"])), { epoch: Date.now() });
    Store.commit();
    try { await Promise.race([Store.q, new Promise(r => setTimeout(r, 4000))]); } catch (e) {}
    location.reload();
  }

  function rowHTML() {
    const last = +ls.get(LAST) || 0;
    const note = ui.msg ? esc(ui.msg) : last ? "Last backup " + fmtDay(last) + "." : HOME ? "Not backed up yet. Your scores live only on this phone." : "Not backed up yet.";
    let h = `<div class="srow" id="bk"><span>Backup</span><div class="bkrow"><button type="button" data-bk="save">Save backup</button><button type="button" data-bk="copy">Copy as text</button><button type="button" data-bk="open" aria-expanded="${ui.open}">Restore</button></div><small aria-live="polite">${note}</small>`;
    if (ui.text) h += `<textarea class="bkout" readonly rows="3" aria-label="Backup text">${esc(ui.text)}</textarea>`;
    if (ui.open) {
      if (ui.pending) {
        const s = summary(ui.pending.keys["iqmax.v1"]), c = summary(Store.data), when = ui.pending.saved ? fmtDay(ui.pending.saved) : "an unknown date";
        h += `<div class="bkbox"><p>Backup from <b>${esc(when)}</b>: ${plural(s.rounds, "round")}, ${plural(s.days, "day")} trained.</p><p class="bkwarn">This replaces what's here now (${plural(c.rounds, "round")}, ${plural(c.days, "day")}).</p><div class="bkrow"><button type="button" data-bk="apply" class="bkgo">Replace progress</button><button type="button" data-bk="cancel">Cancel</button></div></div>`;
      } else {
        h += `<div class="bkbox"><div class="bkrow"><button type="button" data-bk="file">Choose file</button></div><textarea class="bkin" rows="3" placeholder="Or paste backup text here" aria-label="Paste backup text"></textarea><div class="bkrow"><button type="button" data-bk="check">Check backup</button></div></div>`;
      }
    }
    return h + `<input type="file" accept=".json,application/json,text/plain" hidden data-bkfile></div>`;
  }
  function paint() {
    const old = document.getElementById("bk"); if (!old) return;
    const t = document.createElement("div"); t.innerHTML = rowHTML(); old.replaceWith(t.firstElementChild);
  }

  function onClick(e) {
    const b = e.target.closest("[data-bk]"); if (!b) return;
    e.stopPropagation();
    const a = b.dataset.bk;
    if (a === "save") save();
    else if (a === "copy") copy();
    else if (a === "open") { ui.open = !ui.open; ui.pending = null; ui.msg = ""; paint(); }
    else if (a === "file") { const f = document.querySelector("#bk [data-bkfile]"); if (f) f.click(); }
    else if (a === "check") { const ta = document.querySelector("#bk .bkin"); check(ta ? ta.value : ""); }
    else if (a === "apply") apply();
    else if (a === "cancel") { ui.pending = null; ui.open = false; paint(); }
  }
  function onChange(e) {
    const f = e.target.closest && e.target.closest("[data-bkfile]"); if (!f || !f.files || !f.files[0]) return;
    const r = new FileReader(); r.onload = () => check(r.result); r.onerror = () => { ui.msg = "Couldn't read that file."; paint(); }; r.readAsText(f.files[0]);
  }

  const orig = Chrome.openSheet;
  Chrome.openSheet = function () {
    const wasOpen = this.els && !this.els.sheet.hidden;
    if (!wasOpen) { ui.open = false; ui.pending = null; ui.msg = ""; ui.text = ""; }
    const r = orig.apply(this, arguments);
    try {
      getDl();
      const sh = this.els.sheet;
      if (!sh.dataset.bkwired) { sh.dataset.bkwired = 1; sh.addEventListener("click", onClick, true); sh.addEventListener("change", onChange); }
      const prog = [...sh.querySelectorAll(".srow")].find(r => /Progress/.test(r.firstElementChild && r.firstElementChild.textContent));
      if (prog) {
        if (HOME) { const sm = prog.querySelector("small"); if (sm && !Store.full) sm.textContent = "Saved on this phone. Works offline."; }
        prog.insertAdjacentHTML("afterend", rowHTML());
      }
    } catch (e) {}
    return r;
  };
})();
