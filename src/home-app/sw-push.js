/* ABOUT THIS FILE
   Home Screen app only: the part of the offline worker that shows the evening streak reminder and opens the app when
   it is tapped. build.py adds it to the end of sw.js. The server that sends it is the Cloudflare Worker (push.js).
*/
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
