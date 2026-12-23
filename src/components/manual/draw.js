/* ABOUT THIS FILE
   The how-to pictures' box of parts: the same props as in the games (thick blocks, holes, rails, lamps, keys), drawn as SVG so a picture fits
   any phone. Every picture is 320 by 310 and stands on the game's own dark stage. Materials are classes from manual.css: w white,
   o the right answer (green), d dark, l lit in the accent, each with a face and a side. Part of manual.js.
*/
const hxDefs = `<defs>${["w", "o", "d", "l", "m"].map(k => `<linearGradient id="hx-${k}" x1="0" y1="0" x2="0" y2="1"><stop class="h1-${k}"/><stop offset="1" class="h2-${k}"/></linearGradient>`).join("")}</defs>`;
const hxT = (x, y, t, sz = 20, cls = "hi") => `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="${sz}" class="${cls}">${t}</text>`;
const hxR = (x, y, w, h, cls = "hc", rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
const hxNote = (x, y, t) => `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" class="hn">${t}</text>`;
const hxTick = (x, y) => `<g transform="translate(${x} ${y})"><circle r="13" class="hbg"/><circle r="10.5" class="hg"/><path d="M-4.6.4-1.4 3.6 4.8-3.4" class="hgl"/></g>`;
const hxCross = (x, y) => `<g transform="translate(${x} ${y})"><circle r="13" class="hbg"/><circle r="10.5" class="hno"/><path d="M-3.6-3.6l7.2 7.2M3.6-3.6l-7.2 7.2" class="hgl"/></g>`;
// a thick block: k = its material, d = how thick, r = corner; t = what is written on it
const hxB = (x, y, w, h, t = "", sz = 24, { k = "w", d = 5, r = 8 } = {}) => `<g class="hsh"><rect x="${x}" y="${y + d}" width="${w}" height="${h}" rx="${r}" class="hs-${k}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="hf-${k}"/><path d="M${x + r} ${y + .7}h${w - 2 * r}" class="htop"/></g>${t === "" ? "" : hxT(x + w / 2, y + h / 2, t, sz, k === "w" ? "hd" : "hw")}`;
// the right answer: a green block with a tick on its corner
const hxOk = (x, y, w, h, t, sz, o = {}) => hxB(x, y, w, h, t, sz, { k: "o", ...o }) + hxTick(x + w - 2, y + 2);
// a hole cut into the stage; on = the one that waits for you
const hxHole = (x, y, w, h, on, r = 8) => `${hxR(x, y, w, h, "hhole", r)}<path d="M${x + r} ${y + 1.5}h${w - 2 * r}" class="hlow"/>${on ? hxR(x + 1, y + 1, w - 2, h - 2, "hon", r - 1) : ""}`;
// a pair of steel rails across the stage
const hxRail = (y, h) => [y, y + h].map(a => `<rect x="-6.5" y="${a}" width="333" height="6" class="hf-m"/>`).join("");
// a whole picture from another file, placed at x, y
const hxPic = (svg, x, y, w, h) => svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
function hxArrow(x1, y1, x2, y2, w = 5, cls = "") {
  const a = Math.atan2(y2 - y1, x2 - x1), l = w * 3, bx = x2 - Math.cos(a) * l, by = y2 - Math.sin(a) * l, s = Math.sin(a) * w * 1.7, c = Math.cos(a) * w * 1.7;
  return `<g class="${cls}"><path d="M${x1} ${y1}L${bx.toFixed(1)} ${by.toFixed(1)}" class="hal" stroke-width="${w}"/><path d="M${x2} ${y2}L${(bx - s).toFixed(1)} ${(by + c).toFixed(1)}L${(bx + s).toFixed(1)} ${(by - c).toFixed(1)}Z" class="ha"/></g>`;
}
const hxGrid = (n, x, y, s, gap, cell) => Array.from({ length: n * n }, (_, i) => cell(i, x + (i % n) * (s + gap), y + Math.floor(i / n) * (s + gap))).join("");
const HOW_ART = {};
