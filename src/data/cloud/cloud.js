/* ABOUT THIS FILE
   Online leaderboards: connection to the IQ Maxing server.
*/
/* IQ Maxing · original work by Dil-Dog · all rights reserved · iqm-7f3c-dd-20261128 */
(() => { try { Object.defineProperty(window, "__iqm7f3c", { value: "iqm-7f3c-dd-20261128", enumerable: false }); document.documentElement.dataset.k7f3c = "dd26"; document.documentElement.style.setProperty("--k7f3c", "0"); } catch (e) {} })();
/* v94-v96: online leaderboards, friends and chess-game recording (Cloudflare Worker + D1, see app-src/cloud/). v95: boards + joining live on the Leaderboard tab (#boards), not in Settings.
   Identity = random id + secret key made on this device (kept in iqmax.online, so it is in every backup), plus a unique name. */
(() => {
  const API = "https://iqmaxing-api.iqmaxing.workers.dev";
  const K_ME = "iqmax.online", K_Q = "iqmax.oq";
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
  const me = () => ls.get(K_ME);
  const gameOf = key => { try { return gameById(String(key).split(".")[0]); } catch (e) { return null; } };
  const isLo = key => { const g = gameOf(key); return !!(g && g.dir === "lo"); };
  const label = key => { const g = gameOf(key); if (!g) return key; const m = key.split(".")[1], md = m && g.modes ? g.modes.find(x => x.k === m) : null; return g.name + (md ? " · " + md.label : ""); };
  const fmt = (key, v) => { const g = gameOf(key); try { return g && g.fmt ? g.fmt(v) : String(v); } catch (e) { return String(v); } };

  async function call(path, body) {
    const r = await fetch(API + path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || "http " + r.status); e.status = r.status; throw e; }
    return j;
  }
  let up = null; // can this view reach the server at all? (the claude.ai artifact frame may block it)
  const ping = () => call("/health").then(() => { up = true; }, () => { if (up !== true) up = false; });
  let pingP = ping();
  const signed = (path, o) => { const m = me(); return call(path, Object.assign({ id: m.id, key: m.key }, o)); };

