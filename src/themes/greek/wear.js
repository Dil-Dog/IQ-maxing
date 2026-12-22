/* ABOUT THIS FILE
   Greek theme: cracks, chips and moss on Today's tiles and the number keys, never over an icon or words.
   Skill tiles and lists are read, so they only wear at an outer corner: wear-corners.js.
*/
/* Greek theme wear (Dylan 2026-11-29): every Today tile and stone key gets its own cracks, chips and moss.
   Shapes are drawn from a seed made from the element's game or skill, so no two look the same and each stays the same between visits. */
(() => {
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  // one crack: a jagged line from (x,y) heading along (dx,dy), with 0-2 short branches
  function crack(r, w, h, x, y, dx, dy, steps, light) {
    const pts = [[x, y]];
    for (let i = 0; i < steps; i++) { x += dx * (3 + r() * 4) + (r() - .5) * 5; y += dy * (3 + r() * 4) + (r() - .5) * 5; pts.push([x, y]); }
    let d = "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
    const nb = Math.floor(r() * 3);
    for (let b = 0; b < nb; b++) {
      let [bx, by] = pts[1 + Math.floor(r() * (pts.length - 2))]; const s = r() < .5 ? -1 : 1; const q = [[bx, by]];
      for (let k = 0; k < 2 + Math.floor(r() * 2); k++) { bx += dy * s * (3 + r() * 3) + dx * 2; by += -dx * s * (3 + r() * 3) + dy * 2; q.push([bx, by]); }
      d += " M" + q.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
    }
    const sw = (1.2 + r() * .7).toFixed(2);
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="none" stroke="#000" stroke-opacity="${light ? .22 : .3}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1" transform="translate(1 0)"/></svg>`);
  }
  // chipped corner: a broken-off piece shown as a darker facet with a pale broken edge; size and outline vary
  function chip(r, corner, s) {
    s = s || Math.round(24 + r() * 16);
    const a = s * (.55 + r() * .4), b = s * (.55 + r() * .4), n = 2 + Math.floor(r() * 3), pts = [];
    for (let i = 1; i <= n; i++) { const t = i / (n + 1); pts.push([a * (1 - t) + (r() - .5) * s * .18, b * t + (r() - .5) * s * .18]); }
    const edge = [[a, 0], ...pts, [0, b]].map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
    const tf = { tl: "", tr: `translate(${s} 0) scale(-1 1)`, bl: `translate(0 ${s}) scale(1 -1)`, br: `translate(${s} ${s}) scale(-1 -1)` }[corner];
    return [uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><g transform="${tf}"><path d="M0 0 L${edge} Z" fill="#000" fill-opacity=".3"/><path d="M${edge}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-linejoin="round"/></g></svg>`), s];
  }
  const chipAt = (r, corner, s) => { const [u, z] = chip(r, corner, s); return `${u} ${corner[1] === "l" ? "left" : "right"} ${corner[0] === "t" ? "top" : "bottom"}/${z}px ${z}px no-repeat`; };
  // moss: a clump of round leaves along one edge; its shape, size and colour mix come from the seed
  const GREENS = ["#4FA83A", "#5DB845", "#3E9130", "#6CC04F", "#478F35"], ONGREEN = ["#2C6A20", "#357A27", "#A9D86E", "#C2E58C", "#7FB843"];
  let pal = GREENS;
  function moss(r, edge, w, h) {
    const n = 4 + Math.floor(r() * 9), out = [];
    const along = edge === "t" || edge === "b";
    for (let i = 0; i < n; i++) {
      const t = (i + r() * .8) / n, rad = (along ? h : w) * (.18 + r() * .3);
      let x, y;
      if (along) { x = rad + t * (w - 2 * rad); y = edge === "t" ? rad * (.4 + r() * .9) : h - rad * (.4 + r() * .9); }
      else { y = rad + t * (h - 2 * rad); x = edge === "l" ? rad * (.4 + r() * .9) : w - rad * (.4 + r() * .9); }
      out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="${pal[Math.floor(r() * pal.length)]}"/>`);
      if (r() < .4) out.push(`<circle cx="${(x - rad * .3).toFixed(1)}" cy="${(y - rad * .3).toFixed(1)}" r="${(rad * .35).toFixed(1)}" fill="${pal === ONGREEN ? "#DDF2B8" : "#8FD873"}"/>`);
    }
    // a few drips when it hangs from the top
    if (edge === "t") for (let i = 0; i < Math.floor(r() * 3); i++) { const x = w * (.2 + r() * .6), l = h * (.3 + r() * .5); out.push(`<rect x="${x.toFixed(1)}" y="${(h * .4).toFixed(1)}" width="2" height="${l.toFixed(1)}" rx="1" fill="#3E9130"/>`); }
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${out.join("")}</svg>`);
  }
  // place moss on an allowed edge at a random spot, random length and thickness
  function mossAt(r, edges, W, H, scale) {
    const e = edges[Math.floor(r() * edges.length)], along = e[0] === "t" || e[0] === "b";
    const len = Math.round((18 + r() * 34) * scale), th = Math.round((8 + r() * 9) * scale);
    const w = along ? len : th, h = along ? th : len;
    const [lo, hi] = e[1] || [0, 1];
    const pos = lo + r() * (hi - lo);
    const where = along ? `left ${Math.round(Math.max(0, pos * W - w / 2))}px ${e[0] === "t" ? "top" : "bottom"} ${e[0] === "t" ? (e[2] || 0) : 0}px` : `${e[0] === "l" ? "left" : "right"} 0 top ${Math.round(Math.max(0, pos * H - h / 2))}px`;
    return `${moss(r, e[0], w, h)} ${where}/${w}px ${h}px no-repeat`;
  }
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function layers(el, kind, key) {
    const r = rng(hash(kind + ":" + key)), W = el.offsetWidth || 160, H = el.offsetHeight || 120, L = [];
    pal = kind === "tile" && document.documentElement.dataset.scr === "home" ? ONGREEN : GREENS;
    const px = v => Math.round(v) + "px";
    if (kind === "plate") {
      // the carved tablet: moss somewhere along its edges and a chipped corner
      L.push(mossAt(r, [["t", [.08, .92], 0], ["b", [.08, .92]], ["l", [.2, .8]], ["r", [.2, .8]]], W, H, 1.1));
      if (r() < .5) L.push(mossAt(r, [["t", [.08, .92], 0], ["b", [.08, .92]]], W, H, .8));
      L.push(chipAt(r, ["tl", "tr", "bl", "br"][Math.floor(r() * 4)]));
      return L;
    }
    if (kind === "key") {
      // number keys: a small crack or a moss tuft on some of them, never the same twice
      const v = r();
      if (v < .45) { const right = r() < .6; L.push(`${crack(r, 22, 26, right ? 18 : 4, 2, right ? -.4 : .4, 1, 2 + Math.floor(r() * 2), true)} ${right ? "right" : "left"} ${px(3 + r() * 10)} top 3px/22px 26px no-repeat`); }
      if (r() < .6) L.push(chipAt(r, ["tl", "tr", "bl", "br"][Math.floor(r() * 4)], Math.round(16 + r() * 10)));
      if (r() < .4) L.push(mossAt(r, [["t", [.1, .9]], ["b", [.1, .9]], ["l", [.2, .8]], ["r", [.2, .8]]], W, H, .7));
      return L;
    }
    // Today's tiles: every mark is tried in a few seeded places and kept only where it is clear of the icon, tick and words
    const taken = busy(el), clear = (x, y, w, h) => !taken.some(b => x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y);
    const put = (n, fn) => { for (let i = 0; i < 14 && n; i++) { const m = fn(); if (clear(m.x, m.y, m.w, m.h)) { L.push(m.css); taken.push(m); n--; } } };
    const cs = ["tr", "br", "tl", "bl"].sort(() => r() - .5);
    let k = 0;
    put(r() < .5 ? 2 : 1, () => { const c = cs[k++ % 4], [u, z] = chip(r, c, Math.round(18 + r() * 16)), rt = c[1] === "r", lo = c[0] === "b";
      return { x: rt ? W - z * .7 : 0, y: lo ? H - z * .7 : 0, w: z * .7, h: z * .7, css: `${u} ${rt ? "right" : "left"} ${lo ? "bottom" : "top"}/${z}px ${z}px no-repeat` }; });
    put(1, () => { const h = Math.round(24 + r() * 16), y = Math.round(18 + r() * (H - h - 26)); // a crack running in from the right edge
      return { x: W - 34, y, w: 34, h, css: `${crack(r, 34, h, 34, h * (.2 + r() * .3), -1, .3 + r() * .5, 3 + Math.floor(r() * 3))} right 0 top ${y}px/34px ${h}px no-repeat` }; });
    put(1, () => { const x = Math.round(W * (.4 + r() * .4)); // a crack down from the key band
      return { x, y: 16, w: 30, h: 30, css: `${crack(r, 30, 30, 4 + r() * 18, 2, (r() - .3) * .8, 1, 2 + Math.floor(r() * 3))} left ${x}px top 16px/30px 30px no-repeat` }; });
    put(r() < .55 ? 2 : 1, () => { const e = "trb"[Math.floor(r() * 3)], along = e !== "r", len = Math.round(18 + r() * 30), th = Math.round(8 + r() * 8), w = along ? len : th, h = along ? th : len;
      const x = Math.round(along ? W * .1 + r() * (W * .85 - w) : W - w), y = Math.round(e === "t" ? 16 : e === "b" ? H - h : 20 + r() * (H - h - 30));
      return { x, y, w, h, css: `${moss(r, e, w, h)} left ${x}px top ${y}px/${w}px ${h}px no-repeat` }; });
    return L;
  }
  // the parts of a tile that are read: its icon, tick and arrow, and each line of words, with a little air round them
  function busy(el) {
    const o = el.getBoundingClientRect(), k = el.offsetWidth / (o.width || 1), out = [], pad = 5;
    const add = b => { if (b.width) out.push({ x: (b.left - o.left) * k - pad, y: (b.top - o.top) * k - pad, w: b.width * k + 2 * pad, h: b.height * k + 2 * pad }); };
    [...el.children].forEach(c => { if (c.matches("svg,.ok")) return add(c.getBoundingClientRect()); const g = document.createRange(); g.selectNodeContents(c); [...g.getClientRects()].forEach(add); });
    if (el.classList.contains("nx")) out.push({ x: el.offsetWidth - 60, y: el.offsetHeight - 60, w: 60, h: 60 }); // the arrow key
    return out;
  }
  const done = new WeakMap();
  function wear() {
    if (document.documentElement.dataset.skin !== "greek") return;
    document.querySelectorAll("#app .pk, #app .kpad button, #app .cpad button, #app .tiles span, #app .plate, #app .seq").forEach((el, i) => {
      const kind = el.classList.contains("pk") ? "tile" : el.matches(".plate,.seq") ? "plate" : "key";
      const key = el.dataset.g || (kind === "key" || kind === "plate" ? location.hash + ":" + (kind === "plate" ? "plate" : el.textContent.trim() + ":" + i) : el.textContent.slice(0, 20));
      const sig = key + "|" + el.offsetWidth + "x" + el.offsetHeight;
      if (!el.offsetWidth || done.get(el) === sig) return;
      done.set(el, sig);
      el.style.setProperty("--wear", layers(el, kind, kind === "tile" ? "t" + key : key).join(","));
    });
  }
  let q = 0;
  const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => requestAnimationFrame(wear)); };
  new MutationObserver(later).observe(document.getElementById("app"), { childList: true, subtree: true });
  addEventListener("resize", later);
  window.GreekWear = wear;
  later();
})();

