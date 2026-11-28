/* IQ Maxing offline worker. The page itself comes from the network first (so a new version shows on the
   next launch), falling back to the saved copy offline. Other files are cache-first. Installs bypass the HTTP cache
   so a new worker never saves an old page. */
const V = "iqm-43349879b8-n";
const CORE = ["./", "chess.js", "fonts/Archivo-400.woff2", "fonts/IBMPlexMono-400.woff2", "fonts/IBMPlexMono-500.woff2", "fonts/IBMPlexMono-600.woff2", "fonts/IBMPlexMono-700.woff2", "fonts/fonts.css", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "sf/stockfish.wasm", "sf/stockfish.wasm.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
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
