/* ABOUT THIS FILE
   Online: the server address, your player id and key, and sending requests. Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  const API = "https://iqmaxing-api.iqmaxing.workers.dev";
  window.IQM_API = API; // the evening reminder (data/reminder.js) talks to the same server
  const K_ME = "iqmax.online", K_Q = "iqmax.oq";
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
  const me = () => ls.get(K_ME);
  const gameOf = key => { try { return gameById(String(key).split(".")[0]); } catch (e) { return null; } };
  // a score key the app still uses today: the game exists and the mode is one it still offers (Mate Finder's rating is the bare "mate").
  // Old keys (Series before Easy/Medium/Hard, Symbol Code points, scores cleared when a game was rebuilt) stay saved but are not shown.
  const liveKey = (key, st) => { const g = gameOf(key); if (!g || !st || st.best == null) return false; const m = String(key).split(".")[1];
    return g.modes ? (m ? g.modes.some(x => x.k === m) : g.id === "mate") : !m; };
  const isLo = key => { const g = gameOf(key); return !!(g && g.dir === "lo"); };
  const label = key => { const g = gameOf(key); if (!g) return key; const m = key.split(".")[1], md = m && g.modes ? g.modes.find(x => x.k === m) : null; return g.name + (md ? " · " + md.label : ""); };
  const fmt = (key, v) => { const g = gameOf(key); try { return g && g.fmt ? g.fmt(v) : String(v); } catch (e) { return String(v); } };

  async function call(path, body) {
    /* v140: give up after 8 s, so a weak signal never leaves a screen waiting; unsent scores wait in the outbox */
    const ctl = window.AbortController ? new AbortController() : null, stop = ctl && setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(API + path, Object.assign(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}, ctl ? { signal: ctl.signal } : {})).finally(() => clearTimeout(stop));
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || "http " + r.status); e.status = r.status; throw e; }
    return j;
  }
  let up = null; // can this view reach the server at all? (the claude.ai artifact frame may block it)
  const ping = () => call("/health").then(() => { up = true; }, () => { if (up !== true) up = false; });
  let pingP = ping();
  const signed = (path, o) => { const m = me(); return call(path, Object.assign({ id: m.id, key: m.key }, o)); };

