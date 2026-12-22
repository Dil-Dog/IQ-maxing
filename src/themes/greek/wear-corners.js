/* ABOUT THIS FILE
   Greek theme: a chipped corner on the skill tiles and game lists, a small clump of moss on some tiles.
   Wear stays in an outer corner, never on words, icons or row lines. Painted by ::before and ::after in list-screens.css.
*/
/* The shape comes from the skill's name, so each tile and list looks different and stays the same between visits. */
(() => {
  const H = document.documentElement;
  const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // draw for the top left corner, then flip into place
  const at = (corner, w, h, body) => {
    const right = corner[1] === "r", low = corner[0] === "b";
    return `${uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g transform="translate(${right ? w : 0} ${low ? h : 0}) scale(${right ? -1 : 1} ${low ? -1 : 1})">${body}</g></svg>`)} ${right ? "right" : "left"} ${low ? "bottom" : "top"}/${w}px ${h}px no-repeat`;
  };
  // a corner broken off: the outline to cut the box to, and the cut stone's side as a thin facet just inside it
  function chip(r, corner, facet) {
    const a = 13 + r() * 6, b = 9 + r() * 5, k = .5 + r() * .16, t = .36 + r() * .28, n = v => v.toFixed(1);
    const cut = o => [[a + o, 0], [a * t + o * .8, b * k + o * .8], [0, b + o]];
    const [p, q, s] = cut(0), x = v => corner === "br" ? `calc(100% - ${n(v)}px)` : n(v) + "px", y = v => `calc(100% - ${n(v)}px)`;
    const far = corner === "br" ? "0" : "100%", near = corner === "br" ? "100%" : "0";
    return {
      cut: `polygon(${far} 0,${far} 100%,${x(p[0])} 100%,${x(q[0])} ${y(q[1])},${near} ${y(s[1])},${near} 0)`,
      side: at(corner, 24, 20, `<path d="M0 0L${cut(3).map(v => v.map(n).join(" ")).join("L")}Z" fill="${facet}"/>`)
    };
  }
  // moss: round leaves, biggest in the corner and smaller along both edges
  function moss(r, corner) {
    const G = ["#4FA83A", "#5DB845", "#3E9130", "#6CC04F"], leaf = (x, y, s, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="${G[i % 4]}"/>`;
    let out = "", x = 5, i = Math.floor(r() * 4);
    for (let s = 5.6; s > 1.8; s -= .7 + r() * .5) { out += leaf(x, s * .35, s, i++); x += s * 1.25; }
    return at(corner, 34, 18, out + leaf(2, 9, 3.6, i++) + leaf(1, 13.4, 2.2, i) + leaf(4, 4, 5.4, i + 2) + '<circle cx="5" cy="3.4" r="1.7" fill="#8FD873"/><circle cx="12.5" cy="1.8" r="1.2" fill="#8FD873"/>');
  }
  const done = new WeakMap();
  function wear() {
    if (H.dataset.skin !== "greek") return;
    const css = getComputedStyle(H), line = css.getPropertyValue("--c-line").trim(), edge = css.getPropertyValue("--c-edge").trim();
    document.querySelectorAll("#app .skt, #app .rows").forEach(el => {
      const tile = el.classList.contains("skt"), key = tile ? el.textContent.trim() : "list" + (el.querySelector("[data-g]") || el).textContent.trim().slice(0, 12), sig = key + line;
      if (done.get(el) === sig) return;
      done.set(el, sig);
      const r = rng(hash(key));
      const v = r(), right = r() < .5;
      const c = v < .7 && chip(r, right ? "br" : "bl", tile ? edge : line);
      el.style.setProperty("--cut", c ? c.cut : "none");
      el.style.setProperty("--chipped", c ? c.side : "none");
      if (tile) el.style.setProperty("--mossy", v > .45 ? moss(r, right ? "tl" : "tr") : "none");
    });
  }
  let q = 0;
  const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(wear); };
  new MutationObserver(later).observe(document.getElementById("app"), { childList: true, subtree: true });
  new MutationObserver(later).observe(H, { attributes: true, attributeFilter: ["data-skin", "data-theme"] });
  later();
})();
