/* IQ Maxing offline worker. Every file, the page included, opens from the copy saved on the phone (cache-first),
   so launches are instant and work offline. Installs bypass the HTTP cache so a new worker never saves an old page. */
const V = "iqm-6f0ef6bcc4-n";
const CORE = [["./", 3075638], ["chess.js", 47552], ["fonts/Archivo-400.woff2", 90096], ["fonts/IBMPlexMono-400.woff2", 10016], ["fonts/IBMPlexMono-500.woff2", 10056], ["fonts/IBMPlexMono-600.woff2", 10108], ["fonts/IBMPlexMono-700.woff2", 10128], ["fonts/fonts.css", 1775], ["icon-180.png", 18274], ["icon-192.png", 19715], ["icon-512.png", 47405], ["index.html", 3075638], ["manifest.webmanifest", 498], ["sf/stockfish.wasm", 558861], ["sf/stockfish.wasm.js", 96597]];
const VC = "iqm-voice"; // the coach's recordings: their names change when they change, so they are kept across versions
const send = m => self.clients.matchAll({ includeUncontrolled: true, type: "window" }).then(cs => cs.forEach(c => c.postMessage(m)));
self.addEventListener("install", e => { e.waitUntil((async () => {
  const c = await caches.open(V), total = CORE.reduce((a, f) => a + f[1], 0); let done = 0; send({ t: "upd", p: 0 });
  for (const [u, n] of CORE) { const res = await fetch(new Request(u, { cache: "reload" })); if (!res.ok) throw new Error(u); await c.put(u, res); done += n; send({ t: "upd", p: done / total }); }
  send({ t: "upd", p: 1, ready: 1 }); await self.skipWaiting();
})()); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== VC).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  /* v140: everything opens from the phone first, so the app starts instantly and works with no signal.
     New versions still arrive: the browser checks sw.js on every launch, and a changed one downloads the new files
     (the 'Updating' card), then the app reloads itself on Today. The network is only used for files not saved yet. */
  if (u.pathname.includes("/voice/")) { e.respondWith(caches.open(VC).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; })))); return; }
  const page = r.mode === "navigate" && /\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(V).then(c => c.match(page ? "./" : r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res.ok && !page && r.mode !== "navigate") c.put(r, res.clone());
    return res;
  }))));
});
self.addEventListener("push", e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (er) {}
  e.waitUntil(self.registration.showNotification(m.title || "IQ Maxing", {
    body: m.body || "Your streak ends at midnight. One round keeps it.",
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
