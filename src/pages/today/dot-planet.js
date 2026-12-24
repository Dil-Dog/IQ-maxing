/* ABOUT THIS FILE
   Today's globe as a dot planet with six moons. On the results page that ends the day (.rspl) and with all six done, the planet fills
   with the accent from its middle and its moons stand on one bright ring.
*/
/* v63: Today globe = dot planet with six moons on one orbit (hollow until played, then red).
   The planet turns; the moons keep their places on the part of the orbit nobody can hide, from the far left past the front to the far right, and only sway,
   so all six can always be counted */
(() => {
  const FIB = Array.from({ length: 520 }, (_, i) => { const y = 1 - (i + .5) / 520 * 2; return [Math.asin(y), i * 2.39996]; });
  const land = (la, lo) => Math.sin(lo * 2 + 0.6) * Math.cos(la * 3) + Math.sin(lo * 5 + la * 2) * 0.45 + Math.cos(la * 1.2 + lo) * 0.3 > 0.35;
  const LAND = FIB.map(([a, b]) => land(a, b));
  const TILT = -.32, FLAT = .3;
  const hex = (h, a) => { h = h.trim(); if (h.startsWith("rgb")) { const m = h.match(/[\d.]+/g); return `rgba(${m[0]},${m[1]},${m[2]},${a})`; } h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); const n = parseInt(h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return getComputedStyle(document.documentElement).backgroundColor || "#fff"; };
  let col = null, colT = 0, info = { n: 0, k: 6 }, infoT = 0, pop = { i: -1, t0: 0 };
  const today = () => new Date().toDateString();
  const getInfo = now => { if (now - infoT > 1000) { infoT = now; try { const d = dayInfo(); info = { n: d.doneN, k: d.picks.length || 6 }; } catch (e) {} } return info; };
  const live = new Set();
  let kick = () => {};
  function draw(cv, now) {
    const S = cv._s, g = cv.getContext("2d"), dpr = cv._dpr, t = reduced ? 1.2 : now / 1000;
    if (!col || now - colT > 1000) { colT = now; const cs = getComputedStyle(document.documentElement); col = { ink: cs.getPropertyValue("--ink") || "#111114", red: cs.getPropertyValue("--red") || "#E5242B" }; col.tod = window.IQTOD.get(col.ink); }
    if (!cv._bg || now - (cv._bgT || 0) > 1000) { cv._bg = bgOf(cv.parentElement); cv._bgT = now; }
    const { n, k } = getInfo(now), won = cv._end && n >= k; // the day is complete, on the page that says so
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, S, S);
    const C = S / 2, sc = .62, R = S * .43 * sc, rot = t * .35, ptilt = .3, sway = Math.sin(t * .5) * .05, moonAt = i => Math.PI * (k < 2 ? .5 : 1.2 - 1.4 * i / (k - 1)) + sway;
    const rp = u => { const x = Math.cos(u) * .45 * S, y = Math.sin(u) * .45 * S * FLAT; return [C + x * Math.cos(TILT) - y * Math.sin(TILT), C + x * Math.sin(TILT) + y * Math.cos(TILT), Math.sin(u) < 0]; };
    const layer = front => {
      const step = S < 60 ? 3 : 1;
      if (won) { g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = rp((front ? 0 : Math.PI) + i / 60 * Math.PI); g.lineTo(x, y); }
        if (front) { g.strokeStyle = cv._bg; g.lineWidth = S * .023; g.stroke(); } g.strokeStyle = hex(col.red, front ? 1 : .4); g.lineWidth = S * .0085; g.stroke(); }
      else for (let i = 0; i < 120; i += step) { const [x, y, back] = rp(i / 120 * Math.PI * 2); if (back === front) continue; g.fillStyle = hex(col.ink, back ? .08 : .2); g.fillRect(x - .5, y - .5, Math.max(1, S * .006), Math.max(1, S * .006)); }
      for (let i = 0; i < k; i++) { const u = moonAt(i), [x, y, back] = rp(u); if (back === front) continue;
        const on = i < n; let sz = S * (S < 100 ? .046 : .034) * (back ? .92 : 1.1) * (won ? 1.08 : 1);
        if (i === pop.i) { const e = Math.max(0, Math.min(1, (now - pop.t0) / 900)); sz *= 1 + 1.2 * (1 - e) * (1 - e); if (e < 1) { g.strokeStyle = hex(col.red, .5 * (1 - e)); g.lineWidth = S * .01; g.beginPath(); g.arc(x, y, sz * (1 + 2 * e), 0, 7); g.stroke(); } }
        if (won) { g.fillStyle = cv._bg; g.beginPath(); g.arc(x, y, sz + S * .008, 0, 7); g.fill(); } // a rim of page color, so a moon stands clear of the red planet
        g.beginPath(); g.arc(x, y, sz, 0, 7);
        if (on) { g.fillStyle = col.red; g.fill(); } else { g.fillStyle = cv._bg; g.fill(); g.strokeStyle = hex(col.ink, .55); g.lineWidth = Math.max(1, S * .008); g.stroke(); } }
    };
    layer(false);
    g.fillStyle = cv._bg; g.beginPath(); g.arc(C, C, R * 1.02, 0, 7); g.fill();
    // how far the red has grown from the middle, 0 to 1
    const e0 = !won ? 0 : reduced ? 1 : Math.max(0, Math.min(1, (now - cv._t0 - 500) / 800)), fill = R * 1.07 * (1 - Math.pow(1 - e0, 3));
    if (fill) { const top = g.createLinearGradient(0, C - R, 0, C + R); top.addColorStop(0, "rgba(255,255,255,.13)"); top.addColorStop(.45, "rgba(255,255,255,0)"); top.addColorStop(.6, "rgba(0,0,0,0)"); top.addColorStop(1, "rgba(0,0,0,.2)");
      g.beginPath(); g.arc(C, C, fill, 0, 7); g.fillStyle = col.red; g.fill(); g.fillStyle = top; g.fill(); }
    for (let i = 0; i < FIB.length; i++) { const [la, lo] = FIB[i];
      const x0 = Math.cos(la) * Math.sin(lo + rot), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo + rot);
      const y = y0 * Math.cos(ptilt) - z0 * Math.sin(ptilt), z = y0 * Math.sin(ptilt) + z0 * Math.cos(ptilt); if (z < -.05) continue;
      const L = LAND[i]; if (!L && S < 60 && i % 2) continue;
      const tl = col.tod, lam = Math.max(0, x0 * tl.L[0] + y * tl.L[1] + z * tl.L[2]), m = tl.dark ? lam : 1 - lam; // like print: on a light page the shaded side has the big dark dots, on a black page the lit side has the big bright ones
      const inside = fill > Math.hypot(x0, y) * R;
      g.fillStyle = inside ? `rgba(255,255,255,${L ? .5 + .5 * z : .1 + .26 * z})` : tl.dot(lam, L ? .34 + .66 * m : .14 + .38 * m); g.beginPath(); g.arc(C + x0 * R, C - y * R, S * (inside ? (L ? .0104 : .0065) : L ? .0072 + .0072 * m : .0038 + .0042 * m) * (.55 + .45 * z), 0, 7); g.fill(); }
    layer(true);
  }
  const size = (cv, S) => { cv._s = S; cv._dpr = Math.min(3, devicePixelRatio || 1); cv.width = S * cv._dpr; cv.height = S * cv._dpr; cv.style.width = cv.style.height = S + "px"; };
  // the first globe is made before the page's last styles have loaded: draw it again at its final size
  const refit = () => live.forEach(cv => { const S = cv.isConnected ? cv.parentElement.offsetWidth : 0; if (S && S !== cv._s) { size(cv, S); cv._bg = col = null; draw(cv, performance.now()); } });
  function mount(rg) {
    if (rg.classList.contains("planet")) return;
    const S = Math.round(rg.getBoundingClientRect().width) || parseFloat(getComputedStyle(rg).width) || 76;
    if (!S) return;
    rg.classList.add("planet"); rg.innerHTML = "";
    const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true");
    size(cv, S); infoT = 0; const done = rg.closest(".h2x.six") && document.documentElement.dataset.skin !== "greek"; cv._end = !!(done || rg.closest(".rspl")); cv._t0 = performance.now() - (done ? 2000 : 0); // Today: already red, the results page has shown it fill
    rg.appendChild(cv); live.add(cv); kick();
    // pop the newest moon if a game was just finished
    try { const d = dayInfo(), key = "iqmax.moons", prev = JSON.parse(localStorage.getItem(key) || "{}"), was = prev.d === today() ? prev.n : 0;
      if (d.doneN > was && !reduced && rg.closest(".h2inst,.rspl")) { pop = { i: d.doneN - 1, t0: performance.now() + 450 }; }
      if (rg.closest(".h2inst,.rspl")) localStorage.setItem(key, JSON.stringify({ d: today(), n: d.doneN })); } catch (e) {}
    draw(cv, performance.now());
  }
  // hidden globes (the wide-screen panel's, on a phone) don't keep the loop running (v178)
  const shown = () => [...live].some(cv => cv.isConnected && cv.offsetParent !== null);
  const scan = () => document.querySelectorAll(".h2inst .rg:not(.planet), .rspl .rg:not(.planet), #statp .rg:not(.planet)").forEach(mount);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
  window.__todRedraw = () => { col = null; };
  /* v170: the globe turns slowly, so 30 frames a second look the same as 60 and cost half the battery; a moon that
     just popped still gets every frame. The loop stops when no globe is on screen and starts again with the next one. */
  let running = false, last = 0;
  const loop = now => {
    running = false;
    const popping = pop.i >= 0 && now - pop.t0 < 1000;
    if (popping || now - last >= 32) { last = now; live.forEach(cv => { if (!cv.isConnected) { live.delete(cv); return; } if (cv.offsetParent === null) return; draw(cv, now); }); }
    if (!reduced && shown()) { running = true; requestAnimationFrame(loop); }
  };
  addEventListener("resize", () => { refit(); kick(); }); addEventListener("load", refit);
  kick = () => { if (!running && !reduced) { running = true; requestAnimationFrame(loop); } };
  kick();
})();

