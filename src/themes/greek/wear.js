/* ABOUT THIS FILE
   Greek theme: light wear on Today's tiles and the skill slab (moss, a chipped corner, a crack), and a crack on some number keys.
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
    const [p, q, s] = cut(0), right = corner === "br", x = v => right ? `calc(100% - ${n(v)}px)` : n(v) + "px", y = v => `calc(100% - ${n(v)}px)`, far = right ? "0" : "100%", near = right ? "100%" : "0";
    return {
      cut: `polygon(${far} 0,${far} 100%,${x(p[0])} 100%,${x(q[0])} ${y(q[1])},${near} ${y(s[1])},${near} 0)`,
      art: `<path d="M0 0L${cut(3).map(v => v.map(n).join(" ")).join("L")}Z" fill="#000" fill-opacity=".42"/>` + crack(r, a * t + 3, b * k + 3, .75, .8, 3 + Math.floor(r() * 2))
    };
  }
  // moss: round leaves, biggest in the corner and smaller along both edges
  function moss(r, corner, green) {
    const G = green ? ["#6DB04A", "#83C25A", "#5B9E3C", "#97CF6B"] : ["#4FA83A", "#5DB845", "#3E9130", "#6CC04F"], leaf = (x, y, s, i) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(s)}" fill="${G[i % 4]}"/>`;
    let out = "", x = 5, i = Math.floor(r() * 4);
    for (let s = 5.6; s > 1.6; s -= .6 + r() * .5) { out += leaf(x, s * .35, s, i++); x += s * 1.25; }
    return at(corner, 40, 20, out + leaf(2, 9, 3.8, i++) + leaf(1, 14, 2.4, i) + leaf(4, 4, 5.6, i + 2) + '<circle cx="5" cy="3.4" r="1.7" fill="#C2E58C"/><circle cx="13" cy="1.8" r="1.2" fill="#C2E58C"/>');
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
  // light wear, in three mixes so neighbours differ: 0 a chip and moss, 1 a chip with a crack, 2 moss and a crack
  function slab(el, key, mix) {
    const r = rng(hash(key)), W = el.offsetWidth, h = el.offsetHeight, taken = busy(el), out = { cut: "none", wear: "none" }, art = [];
    const free = (c, w, t) => { const x = c[1] === "r" ? W - w : 0, y = c[0] === "b" ? h - t : 0; return !taken.some(b => x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + t > b.y); };
    const low = mix ? free("br", 30, 28) && "br" : ["bl", "br"].find(c => free(c, 12, 12));
    if (low && mix < 2) { const c = chip(r, low); out.cut = c.cut; art.push(at(low, 34, 34, mix ? c.art : c.art.slice(0, c.art.indexOf("<g")))); }
    if (low && mix > 1) art.push(at(low, 34, 34, crack(r, 1, 9, .85, .7, 4)));
    const side = low === "br" ? "tl" : "tr", top = mix !== 1 && [side, side === "tl" ? "tr" : "tl"].find(c => free(c, 26, 16));
    if (top) { art.unshift(moss(r, top, el.matches(".pk"))); out.moss = top; }
    if (art.length) out.wear = art.join(",");
    return out;
  }
  function key(r) { // some number keys: a small crack in a top corner
    return r() < .45 ? at(r() < .6 ? "tr" : "tl", 26, 26, crack(r, 6 + r() * 8, 2, .4, 1, 2 + Math.floor(r() * 2)).replace(".32", ".2")) : "none";
  }
  const done = new WeakMap();
  function wear() {
    if (H.dataset.skin !== "greek") return;
    document.querySelectorAll("#app .pk, #app .sktiles, #app .kpad button, #app .cpad button, #app .tiles span").forEach((el, i) => {
      const big = el.matches(".pk,.sktiles"), name = big ? el.dataset.g || "skills" : location.hash + ":" + el.textContent.trim() + ":" + i;
      const sig = name + "|" + el.offsetWidth + "x" + el.offsetHeight + el.className;
      if (!el.offsetWidth || done.get(el) === sig) return;
      done.set(el, sig);
      if (!big) return el.style.setProperty("--wear", key(rng(hash(name))));
      const s = slab(el, "t" + name, el.matches(".sktiles") ? 0 : i % 3);
      el.style.setProperty("--wear", s.wear); el.style.setProperty("--cut", s.cut);
      if (s.moss) el.dataset.moss = s.moss; else delete el.dataset.moss; // the key band makes room for it (frieze.css)
    });
  }
  let q = 0;
  const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => requestAnimationFrame(wear)); };
  new MutationObserver(later).observe(document.getElementById("app"), { childList: true, subtree: true });
  addEventListener("resize", later);
  window.GreekWear = wear;
  later();
})();
