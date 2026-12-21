/* IQ Maxing offline worker. Every file, the page included, opens from the copy saved on the phone (cache-first),
   so launches are instant and work offline. Installs bypass the HTTP cache so a new worker never saves an old page. */
const V = "iqm-962fa74056-n";
const CORE = [["./", 3148304], ["chess.js", 47552], ["fonts/Archivo-400.woff2", 90096], ["fonts/IBMPlexMono-400.woff2", 10016], ["fonts/IBMPlexMono-500.woff2", 10056], ["fonts/IBMPlexMono-600.woff2", 10108], ["fonts/IBMPlexMono-700.woff2", 10128], ["fonts/fonts.css", 1775], ["icon-180.png", 18274], ["icon-192.png", 19715], ["icon-512.png", 47405], ["index.html", 3148304], ["manifest.webmanifest", 498], ["sf/stockfish.wasm", 558861], ["sf/stockfish.wasm.js", 96597]];
/* The coach's voice files: kept across versions (their names change when they change), but only the most recently
   used 5 MB stay on the phone, oldest dropped first, so the app never slowly fills up. */
const VC = "iqm-voice2", VMAX = 5e6;
async function voiceFetch(r) {
  const c = await caches.open(VC), hit = await c.match(r);
  if (hit) { const b = await hit.blob(), h = hit.headers; await c.delete(r); await c.put(r, new Response(b, { headers: h })); return new Response(b, { headers: h }); }
  const res = await fetch(r); if (!res.ok) return res;
  await c.put(r, res.clone()); trimVoice(c).catch(() => {}); return res;
}
async function trimVoice(c) {
  const ks = await c.keys(), sz = []; let tot = 0;
  for (const k of ks) { const x = await c.match(k); const n = x ? (await x.blob()).size : 0; sz.push(n); tot += n; }
  for (let i = 0; i < ks.length - 1 && tot > VMAX; i++) { await c.delete(ks[i]); tot -= sz[i]; }
}
/* The chess bots' human move network (hm/, about 5 MB; the game review's rating uses it too): fetched the first time a bot needs them and
   kept across versions (their names change when they change), so bots keep playing like people offline. */
const HC = "iqm-hm";
async function hmFetch(r) {
  const c = await caches.open(HC), hit = await c.match(r); if (hit) return hit;
  const res = await fetch(r); if (!res.ok) return res;
  await c.put(r, res.clone());
  const keep = new URL(r.url).pathname.split("/").pop().replace(/-[0-9a-f]+\.json$/, ""); // drop older copies of this band
  for (const k of await c.keys()) { const n = new URL(k.url).pathname.split("/").pop(); if (n !== new URL(r.url).pathname.split("/").pop() && n.replace(/-[0-9a-f]+\.json$/, "") === keep) await c.delete(k); }
  return res;
}
const send = m => self.clients.matchAll({ includeUncontrolled: true, type: "window" }).then(cs => cs.forEach(c => c.postMessage(m)));
self.addEventListener("install", e => { e.waitUntil((async () => {
  const c = await caches.open(V), total = CORE.reduce((a, f) => a + f[1], 0); let done = 0; send({ t: "upd", p: 0 });
  for (const [u, n] of CORE) { const res = await fetch(new Request(u, { cache: "reload" })); if (!res.ok) throw new Error(u); await c.put(u, res); done += n; send({ t: "upd", p: done / total }); }
  send({ t: "upd", p: 1, ready: 1 }); await self.skipWaiting();
})()); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== VC && k !== HC).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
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
