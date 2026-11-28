/* IQ Maxing offline worker. Version changes whenever any file changes, so the phone picks up updates on the next launch. */
const V = "iqm-5d869473c5";
const CORE = ["./", "chess.js", "fonts/Archivo-400.woff2", "fonts/IBMPlexMono-400.woff2", "fonts/IBMPlexMono-500.woff2", "fonts/IBMPlexMono-600.woff2", "fonts/IBMPlexMono-700.woff2", "fonts/fonts.css", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "sf/stockfish.wasm", "sf/stockfish.wasm.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const key = r.mode === "navigate" ? "./" : r;
  // cache first so it opens instantly and offline; refresh the copy in the background
  e.respondWith(caches.open(V).then(c => c.match(key, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok && r.mode !== "navigate") c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
