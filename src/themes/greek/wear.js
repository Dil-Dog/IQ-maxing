/* ABOUT THIS FILE
   Greek theme: light wear on Today's tiles and the skill slab, and a crack on some number keys. No two tiles side by side wear alike:
   a sprig of ivy, a split running in from one side, grass on the ledge, a broken corner, a vine hung over the top.
   Wear sits only in outer corners and is measured to stay clear of icons, ticks and words.
*/
/* Greek theme wear (Dylan 2026-11-29): every tile gets its own cracks, chips and moss.
   Shapes are drawn from a seed made from the element's game or skill, so no two look the same and each stays the same between visits. */
(() => {
  const H = document.documentElement;
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const n = v => v.toFixed(1);
  // every drawing is made for the top left corner, then flipped into its own
  const at = (corner, w, h, body) => {
    const right = corner[1] === "r", low = corner[0] === "b";
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g transform="translate(${right ? w : 0} ${low ? h : 0}) scale(${right ? -1 : 1} ${low ? -1 : 1})">${body}</g></svg>`)}") ${right ? "right" : "left"} ${low ? "bottom" : "top"}/${w}px ${h}px no-repeat`;
  };
  // a jagged line from (x,y) heading along (dx,dy); light along one side
  function crack(r, x, y, dx, dy, steps) {
    const line = [[x, y]];
    for (let i = 0; i <= steps; i++) line.push([x += dx * (3 + r() * 3) + (i % 2 ? 1.6 : -1.6), y += dy * (3 + r() * 3) + (i % 2 ? -1.6 : 1.6)]);
    const d = "M" + line.map(p => p.map(n).join(" ")).join("L");
    return `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#fff" stroke-opacity=".2" stroke-width="1" transform="translate(1 .6)"/><path d="${d}" stroke="#000" stroke-opacity=".32" stroke-width="1.3"/></g>`;
  }
  // a corner broken off: the outline to cut the tile to, and the stone's side as a thin facet just inside it
  function chip(r, corner) {
    const a = 13 + r() * 6, b = 9 + r() * 5, k = .5 + r() * .16, t = .36 + r() * .28;
    const cut = o => [[a + o, 0], [a * t + o * .8, b * k + o * .8], [0, b + o]];
    const [p, q, s] = cut(0), right = corner === "br", x = v => right ? `calc(100% - ${n(v)}px)` : n(v) + "px", y = v => `calc(100% - ${n(v)}px)`, near = right ? "100%" : "0";
    const l = right ? "-9px" : "calc(100% + 9px)", o = right ? "calc(100% + 9px)" : "-9px"; // room outside the tile for the ivy
    return {
      cut: `polygon(${l} -9px,${l} 100%,${x(p[0])} 100%,${x(q[0])} ${y(q[1])},${near} ${y(s[1])},${o} ${y(s[1] + 1)},${o} -9px)`,
      art: `<path d="M0 0L${cut(3).map(v => v.map(n).join(" ")).join("L")}Z" fill="#000" fill-opacity=".42"/>` + crack(r, a * t + 3, b * k + 3, .75, .8, 3 + Math.floor(r() * 2))
    };
  }
  // moss: a sprig of ivy hung over a top corner. Whole leaves, lit on the left, darker on the right; the sprig stands 6px outside the tile
  const IVY = "M0-1C-2.500-4.500-6.500-3.500-6-.2C-9.300.6-8.600 4-5.200 4.700C-4.400 7.800-1.800 9.200 0 12C1.800 9.200 4.400 7.800 5.200 4.700C8.600 4 9.300.6 6-.2C6.500-3.500 2.500-4.500 0-1Z";
  const IVYR = "M0-1C2.500-4.500 6.500-3.500 6-.2C9.300.6 8.600 4 5.200 4.700C4.400 7.800 1.800 9.200 0 12Z";
  function ivy(r, corner, green) {
    const G = green ? [["#9AD66E", "#74B84C"], ["#84C65A", "#5FA33D"]] : [["#6CC04F", "#4C9A37"], ["#5DB845", "#3E8A2D"]], tilt = () => (r() - .5) * 16;
    const leaf = (x, y, k, a, i) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${k})"><path d="${IVY}" fill="${G[i % 2][0]}"/><path d="${IVYR}" fill="${G[i % 2][1]}"/></g>`;
    return at(corner, 46, 46, `<path d="M7 40C4 30 5 16 9 9C20 5 30 8 42 6" fill="none" stroke="${green ? "#5B8F35" : "#4A7D33"}" stroke-width="1.6" stroke-linecap="round"/>`
      + leaf(39, 6, .62, -34 + tilt(), 1) + leaf(7, 32, .62, 12 + tilt(), 1) + leaf(26.500, 6.500, .82, -14 + tilt(), 0) + leaf(6.500, 19, .82, 8 + tilt(), 0) + leaf(13, 7.500, 1.02, 4 + tilt(), 1));
  }
  // a vine hung over the top edge, its leaves smaller towards the tip
  function vine(r) {
    const leaf = (x, y, k, a, i) => `<g transform="translate(${x} ${y}) rotate(${n(a + (r() - .5) * 14)}) scale(${k})"><path d="${IVY}" fill="${i % 2 ? "#84C65A" : "#9AD66E"}"/><path d="${IVYR}" fill="${i % 2 ? "#5FA33D" : "#74B84C"}"/></g>`;
    return at("tl", 34, 46, `<path d="M15 0C19 10 12 18 16 27C18 32 16 36 17 39" fill="none" stroke="#5B8F35" stroke-width="1.6" stroke-linecap="round"/>` + leaf(17, 36, .46, 6, 1) + leaf(11, 25, .6, 32, 0) + leaf(21, 20, .7, -34, 1) + leaf(9, 11, .8, 28, 0) + leaf(20, 5, .95, -16, 1));
  }
  // tufts of grass that took root on the ledge
  function grass(r, corner) {
    const tuft = (x, k) => `<g transform="translate(${x} 5) scale(${k})"><path d="M-7 0L-6.500 9 -3.500 1 -1.500 14 1 1 4 11 4.500 1 8 7 7 0Z" fill="#9AD66E"/><path d="M1 0L1 1 4 11 4.500 1 8 7 7 0Z" fill="#74B84C"/></g>`;
    return at(corner, 46, 24, tuft(12, 1) + tuft(27, .72) + `<path d="M16 5a5 3.500 0 0 1 10 0Z" fill="#CFE8BD"/>`);
  }
  // a split that starts on the right edge and forks
  function split(r, y, long) {
    const x = 34, d = long ? `M${x} ${y}l-4 5 1 5-7 3-1 6-6 4M${x - 10} ${y + 13}l-7-3-4 2` : `M${x} ${y}l-6 2-3 7-7 1-2 6-5 1M${x - 9} ${y + 9}l-1 7 4 5`;
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="34" height="${y + 26}" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" transform="translate(1 1.2)"/><path d="${d}" stroke="#123D0B" stroke-opacity=".62" stroke-width="1.7"/><path d="M${x} ${y - 3.500}l-5 5 5 2.500Z" fill="#123D0B" fill-opacity=".62"/></svg>`)}") right top/34px ${y + 26}px no-repeat`;
  }
  // the parts of a tile that are read: its icon, tick and arrow, and each line of words, with a little air round them
  function busy(el) {
    const o = el.getBoundingClientRect(), k = el.offsetWidth / (o.width || 1), out = [], pad = 3;
    const add = b => { if (b.width) out.push({ x: (b.left - o.left) * k - pad, y: (b.top - o.top) * k - pad, w: b.width * k + 2 * pad, h: b.height * k + 2 * pad }); };
    el.querySelectorAll("svg,.ok").forEach(c => add(c.getBoundingClientRect()));
    const g = document.createRange(), words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) { g.selectNodeContents(words.currentNode); [...g.getClientRects()].forEach(add); }
    if (el.classList.contains("nx")) out.push({ x: el.offsetWidth - 66, y: el.offsetHeight - 66, w: 66, h: 66 }); // the arrow key
    return out;
  }
  // kind: what wears this slab. A kind that finds no clear place leaves the slab whole
  function slab(el, key, kind) {
    const r = rng(hash(key)), W = el.offsetWidth, h = el.offsetHeight, taken = busy(el), out = { cut: "none", wear: "none" }, art = [];
    const clear = (x, y, w, t) => !taken.some(b => x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + t > b.y);
    const free = (c, w, t) => clear(c[1] === "r" ? W - w : 0, c[0] === "b" ? h - t : 0, w, t);
    if (kind === "ivy" || kind === "slab") { const top = ["tl", "tr"].find(c => free(c, 26, 16)); if (top) { out.ivy = ivy(r, top, el.matches(".pk")); out.side = top; } }
    if (kind === "corner" || kind === "slab") { const low = ["br", "bl"].find(c => free(c, 14, 14)); if (low) { const c = chip(r, low), all = low === "br" && kind === "corner" && free(low, 30, 28); out.cut = c.cut; art.push(at(low, 34, 34, all ? c.art : c.art.slice(0, c.art.indexOf("<g")))); } }
    if (kind === "grass") { const low = ["br", "bl"].find(c => free(c, 38, 18)); if (low) art.push(grass(r, low)); }
    if (kind === "split" || kind === "fork") { const y = [.5, .42, .6, .34, .7].map(f => Math.round(h * f)).find(y => clear(W - 28, y - 4, 28, 28)); if (y) art.push(split(r, y, kind === "fork")); }
    if (kind === "vine") { const x = [.5, .54, .58, .44, .62].map(f => Math.round(W * f)).find(x => clear(x - 11, 0, 24, 40)); if (x) { out.ivy = vine(r); out.side = "vine"; out.x = x - 17; } }
    if (art.length) out.wear = art.join(",");
    return out;
  }
  const KINDS = ["split", "grass", "vine", "corner", "fork", "grass"];
  function key(r) { // some number keys: a small crack in a top corner
    return r() < .45 ? at(r() < .6 ? "tr" : "tl", 26, 26, crack(r, 6 + r() * 8, 2, .4, 1, 2 + Math.floor(r() * 2)).replace(".32", ".2")) : "none";
  }
  const done = new WeakMap();
  function wear() {
    if (H.dataset.skin !== "greek") return;
    let nth = 0;
    document.querySelectorAll("#app .pk, #app .sktiles, #app .kpad button, #app .cpad button").forEach((el, i) => {
      const kind = el.matches(".sktiles") ? "slab" : el.matches(".pk.nx") ? "ivy" : KINDS[nth++ % 6];
      const big = el.matches(".pk,.sktiles"), name = big ? el.dataset.g || "skills" : location.hash + ":" + el.textContent.trim() + ":" + i;
      const sig = name + "|" + el.offsetWidth + "x" + el.offsetHeight + el.className;
      if (!el.offsetWidth || done.get(el) === sig) return;
      done.set(el, sig);
      if (!big) return el.style.setProperty("--wear", key(rng(hash(name))));
      const s = slab(el, "t" + name, kind);
      el.style.setProperty("--wear", s.wear); el.style.setProperty("--cut", s.cut);
      let v = el.querySelector(":scope>.gkivy"); if (!s.ivy) return v && v.remove();
      if (!v) { v = document.createElement("i"); v.setAttribute("aria-hidden", "true"); el.append(v); }
      v.className = "gkivy " + s.side; v.style.left = s.side === "vine" ? s.x + "px" : ""; v.style.background = s.ivy; // it hangs in front of the key band (frieze.css)
    });
  }
  let q = 0;
  const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => requestAnimationFrame(wear)); };
  new MutationObserver(later).observe(document.getElementById("app"), { childList: true, subtree: true });
  addEventListener("resize", later);
  window.GreekWear = wear;
  later();
})();
