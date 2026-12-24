/* IQ Maxing offline worker. Every file, the page included, opens from the copy saved on the phone (cache-first),
   so launches are instant and work offline. Installs bypass the HTTP cache so a new worker never saves an old page. */
const V = "iqm-f551554fc4-n";
const CORE = [["chess.js", 47552, "b54900e8fec1"], ["fonts/Archivo-400.woff2", 90096, "510b810080cd"], ["fonts/IBMPlexMono-400.woff2", 10016, "acb0f0a4f777"], ["fonts/IBMPlexMono-500.woff2", 10056, "117e8850f882"], ["fonts/IBMPlexMono-600.woff2", 10108, "8e89c0d5c88e"], ["fonts/IBMPlexMono-700.woff2", 10128, "1888f032996e"], ["fonts/fonts.css", 1775, "08ac0d2a46d6"], ["icon-180.png", 18274, "f6044786b3dc"], ["icon-192.png", 19715, "3b0f6c0f9592"], ["icon-512.png", 47405, "57cd9f4fe1f5"], ["./", 4881410, "caa7b8b3c135"], ["manifest.webmanifest", 498, "377a51d12fdf"], ["sf/stockfish.wasm", 558861, "bf279e68a2ea"], ["sf/stockfish.wasm.js", 96597, "0e3773d680ff"]];
/* The coach's voice files: kept across versions (their names change when they change), but only the most recently
   used 5 MB stay on the phone, oldest dropped first, so the app never slowly fills up. */
const VC = "iqm-voice2", VMAX = 5e6, VIDX = "index-ca31c374df.json", nameOf = r => new URL(r.url).pathname.split("/").pop();
async function voiceFetch(r) {
  const c = await caches.open(VC), hit = await c.match(r);
  if (hit) { const b = await hit.blob(), h = hit.headers; await c.delete(r); await c.put(r, new Response(b, { headers: h })); return new Response(b, { headers: h }); }
  const res = await fetch(r); if (!res.ok) return res;
  await c.put(r, res.clone()); trimVoice(c).catch(() => {}); return res;
}
async function trimVoice(c) {
  const ks = [], sz = []; let tot = 0;
  // the index says where every line is, so the current one always stays; older ones go
  for (const k of await c.keys()) { const n = nameOf(k); if (n === VIDX) continue; if (n.startsWith("index-")) await c.delete(k); else ks.push(k); }
  for (const k of ks) { const x = await c.match(k); const n = x ? (await x.blob()).size : 0; sz.push(n); tot += n; }
  for (let i = 0; i < ks.length - 1 && tot > VMAX; i++) { await c.delete(ks[i]); tot -= sz[i]; }
}
/* The chess bots' human move network (hm/, about 5 MB; the game review's rating uses it too): fetched the first time a bot needs them and
   kept across versions (their names change when they change), so bots keep playing like people offline. */
const HC = "iqm-hm", HM = "hm-one-84deb7ea01.json";
async function hmFetch(r) {
  const c = await caches.open(HC), hit = await c.match(r); if (hit) return hit;
  const res = await fetch(r); if (!res.ok) return res;
  await c.put(r, res.clone());
  return res;
}
const send = m => self.clients.matchAll({ includeUncontrolled: true, type: "window" }).then(cs => cs.forEach(c => c.postMessage(m)));
/* Each file is checked against its fingerprint (v178): a file that hasn't changed is copied from the version already on
   the phone, and a web host still handing out the old page can't be saved under the new version. */
const print = async b => self.crypto && crypto.subtle ? [...new Uint8Array(await crypto.subtle.digest("SHA-1", b))].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 12) : null;
const pack = async (res, h) => { const b = await res.arrayBuffer(), p = await print(b); return p && p !== h ? null : new Response(b, { headers: res.headers }); };
async function saved(u, h) {
  if (!(self.crypto && crypto.subtle)) return null;
  for (const k of await caches.keys()) { if (k === V || k === VC || k === HC) continue; const r = await (await caches.open(k)).match(u); const x = r && await pack(r, h); if (x) return x; }
  return null;
}
async function fresh(u, h) {
  const res = await fetch(new Request(u, { cache: "reload" })); if (!res.ok) throw new Error(u);
  const x = await pack(res, h); if (!x) throw new Error("not the new version yet: " + u); return x;
}
self.addEventListener("install", e => { e.waitUntil((async () => {
  const c = await caches.open(V), total = CORE.reduce((a, f) => a + f[1], 0); let done = 0; send({ t: "upd", p: 0 });
  try {
    for (const [u, n, h] of CORE) { await c.put(u, await saved(u, h) || await fresh(u, h)); done += n; send({ t: "upd", p: done / total }); }
  } catch (err) { send({ t: "upd", p: 1, ready: 1, fail: 1 }); await caches.delete(V); throw err; } // the browser tries again at the next check
  send({ t: "upd", p: 1, ready: 1 }); await self.skipWaiting();
})()); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== VC && k !== HC).map(k => caches.delete(k)))).then(async () => { // the bots' old per-rating networks (7 MB, unused since v176) and older copies go too
  const c = await caches.open(HC); for (const k of await c.keys()) if (nameOf(k) !== HM) await c.delete(k); }).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  /* v140: everything opens from the phone first, so the app starts instantly and works with no signal.
     New versions still arrive: the browser checks sw.js on every launch, and a changed one downloads the new files
     (the 'Updating' card), then the app reloads itself on Today. The network is only used for files not saved yet. */
  if (u.pathname.includes("/voice/")) { e.respondWith(voiceFetch(r).catch(() => fetch(r))); return; }
  if (u.pathname.includes("/hm/")) { e.respondWith(hmFetch(r).catch(() => fetch(r))); return; }
  const page = r.mode === "navigate" && /\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(V).then(c => c.match(page ? "./" : r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res.ok && !page && r.mode !== "navigate") c.put(r, res.clone());
    return res;
  }))));
});
self.addEventListener("push", e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (er) {}
  e.waitUntil(self.registration.showNotification(m.title || "IQ Maxing", {
    body: m.body || "One round adds today to your days played.",
    tag: m.tag || "streak", icon: "icon-192.png", badge: "icon-192.png", data: { url: "./" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => "focus" in x); if (c) return c.focus();
    return self.clients.openWindow("./");
  }));
});
