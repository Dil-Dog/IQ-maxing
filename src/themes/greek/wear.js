/* ABOUT THIS FILE
   Greek theme: a fine crack on Today's tiles and on some number keys, never over an icon or words.
   Leaves are kept for the one olive vine a screen may have (frieze.css).
*/
/* Greek theme wear (Dylan 2026-11-29): every Today tile and stone key gets its own crack.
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
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="none" stroke="#000" stroke-opacity="${light ? .2 : .24}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1" transform="translate(1 0)"/></svg>`);
  }
  function layers(el, kind, key) {
    const r = rng(hash(kind + ":" + key)), W = el.offsetWidth || 160, H = el.offsetHeight || 120;
    if (kind === "key") { // some number keys: a small crack in a top corner
      if (r() >= .45) return ["none"];
      const right = r() < .6;
      return [`${crack(r, 22, 26, right ? 18 : 4, 2, right ? -.4 : .4, 1, 2 + Math.floor(r() * 2), true)} ${right ? "right" : "left"} ${Math.round(3 + r() * 10)}px top 3px/22px 26px no-repeat`];
    }
    // Today's tiles: one crack running in from the right edge, tried in a few places and kept only where it is clear of the icon, tick and words
    const taken = busy(el), x = W - 34;
    for (let i = 0; i < 14; i++) {
      const h = Math.round(24 + r() * 16), y = Math.round(18 + r() * (H - h - 26));
      if (!taken.some(b => x < b.x + b.w && W > b.x && y < b.y + b.h && y + h > b.y)) return [`${crack(r, 34, h, 34, h * (.2 + r() * .3), -1, .3 + r() * .5, 3 + Math.floor(r() * 3))} right 0 top ${y}px/34px ${h}px no-repeat`];
    }
    return ["none"];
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
    document.querySelectorAll("#app .pk, #app .kpad button, #app .cpad button, #app .tiles span").forEach((el, i) => {
      const kind = el.classList.contains("pk") ? "tile" : "key";
      const key = el.dataset.g || (kind === "key" ? location.hash + ":" + el.textContent.trim() + ":" + i : el.textContent.slice(0, 20));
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

