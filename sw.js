/* IQ Maxing offline worker. The page itself comes from the network first (so a new version shows on the
   next launch), falling back to the saved copy offline. Other files are cache-first. Installs bypass the HTTP cache
   so a new worker never saves an old page. */
const V = "iqm-17b5df1099-n";
const CORE = [["./", 1319693], ["chess.js", 47552], ["fonts/Archivo-400.woff2", 90096], ["fonts/IBMPlexMono-400.woff2", 10016], ["fonts/IBMPlexMono-500.woff2", 10056], ["fonts/IBMPlexMono-600.woff2", 10108], ["fonts/IBMPlexMono-700.woff2", 10128], ["fonts/fonts.css", 1775], ["icon-180.png", 18274], ["icon-192.png", 19715], ["icon-512.png", 47405], ["index.html", 1319693], ["manifest.webmanifest", 498], ["sf/stockfish.wasm", 558861], ["sf/stockfish.wasm.js", 96597]];
const send = m => self.clients.matchAll({ includeUncontrolled: true, type: "window" }).then(cs => cs.forEach(c => c.postMessage(m)));
self.addEventListener("install", e => { e.waitUntil((async () => {
  const c = await caches.open(V), total = CORE.reduce((a, f) => a + f[1], 0); let done = 0; send({ t: "upd", p: 0 });
  for (const [u, n] of CORE) { const res = await fetch(new Request(u, { cache: "reload" })); if (!res.ok) throw new Error(u); await c.put(u, res); done += n; send({ t: "upd", p: done / total }); }
  send({ t: "upd", p: 1, ready: 1 }); await self.skipWaiting();
})()); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(caches.open(V).then(c => {
      const net = fetch(r, { cache: "no-cache" }).then(res => { if (res.ok) c.put("./", res.clone()); return res; });
      const late = new Promise(ok => setTimeout(ok, 3000)).then(() => c.match("./"));
      return Promise.race([net.catch(() => c.match("./")), late.then(h => h || net)]).then(res => res || net);
    }));
    return;
  }
  e.respondWith(caches.open(V).then(c => c.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
