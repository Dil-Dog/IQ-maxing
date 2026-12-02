/* ABOUT THIS FILE
   Evening streak reminder (Home Screen app only, off until the player turns it on in Settings).
   Turning it on asks for notification permission, signs this phone up for Web Push and tells the server
   (the Cloudflare Worker, app-src/cloud/push.js) the phone's time zone. After every round, and whenever
   the app comes back to the front, it tells the server the last day played and the streak. The server sends
   one notification after 8 PM local time only if the player played yesterday and not yet today.
   Saved on this phone only: localStorage "iqmax.remind" = { on, at } (at = time of the last sync).
*/
const Reminder = (() => {
  const KEY = "iqmax.remind", HOUR = 20;
  const VAPID = "BCVoeyPIKRF0P4KaFgZ-EW6lJDG5AJOrneKvPXwTqXOWrjDrs6pzKGGWEul26wMlbnXqTE6OCt1Vv4I2wjfxtII";
  const can = () => !!(window.IQM_HOME && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window);
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const put = o => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(get(), o))); } catch (e) {} };
  const key = () => Uint8Array.from(atob(VAPID.replace(/-/g, "+").replace(/_/g, "/") + "="), c => c.charCodeAt(0));
  const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (e) { return "UTC"; } };
  const status = () => { let d = null, n = 0; try { d = S().days.slice().sort().pop() || null; n = streak(); } catch (e) {} return { day: d, streak: n, tz: tz() }; };
  const post = (path, body) => fetch((window.IQM_API || "https://iqmaxing-api.iqmaxing.workers.dev") + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(r => r.json().then(j => { if (!r.ok) throw new Error(j.error || "http " + r.status); return j; }));
  const sub = () => navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription().then(s => s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key() })));
  let note = "", busy = false;
  const repaint = () => { try { if (!Chrome.els.sheet.hidden) Chrome.openSheet(); } catch (e) {} };

  // turning it on must start inside the tap (iPhone only shows the permission question then)
  function turnOn() {
    if (busy) return; busy = true; note = "Turning on…"; repaint();
    const ask = Notification.permission === "default" ? Notification.requestPermission() : Promise.resolve(Notification.permission);
    ask.then(p => {
      if (p !== "granted") throw Object.assign(new Error("denied"), { denied: true });
      return sub();
    }).then(s => post("/push/sub", Object.assign({ sub: s.toJSON(), hour: HOUR, hello: 1 }, status())))
      .then(() => { put({ on: true, at: Date.now() }); note = ""; })
      .catch(e => { put({ on: false }); note = e.denied ? "Notifications are off for IQ Maxing. Turn them on in iPhone Settings > Notifications." : "Couldn't turn it on. Check your connection and try again."; })
      .finally(() => { busy = false; repaint(); });
  }
  function turnOff() {
    put({ on: false }); note = ""; repaint();
    navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(s => { if (!s) return; post("/push/off", { endpoint: s.endpoint }).catch(() => {}); return s.unsubscribe(); }).catch(() => {});
  }
  // keep the server's "last day played" up to date; quietly switch off if the phone dropped the subscription
  function sync(force) {
    const st = get(); if (!can() || !st.on || busy) return;
    if (!force && st.at && Date.now() - st.at < 10 * 60 * 1000) return;
    navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(s => {
      if (!s) { if (Notification.permission !== "granted") { put({ on: false }); return; } return sub().then(n => post("/push/sub", Object.assign({ sub: n.toJSON(), hour: HOUR }, status()))); }
      return post("/push/played", Object.assign({ endpoint: s.endpoint }, status()));
    }).then(() => { if (get().on) put({ at: Date.now() }); }).catch(() => put({ at: 0 }));
  }
  if (can()) {
    const r0 = record;
    record = function () { const x = r0.apply(this, arguments); setTimeout(() => sync(true), 0); return x; };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(false); });
    addEventListener("load", () => setTimeout(() => sync(false), 3000));
  }
  return { can, on: () => !!get().on, turnOn, turnOff, note: () => note, busy: () => busy, HOUR };
})();
