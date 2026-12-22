/* ABOUT THIS FILE
   Small drawing helpers for the how-to examples. Every example is drawn on the same 320 by 280 dark plate.
   Colors are classes from manual.css: hi (white), ha (accent), hc (a quiet square), hd (dark, for text on white). Part of manual.js.
*/
const hxT = (x, y, t, sz = 20, cls = "hi") => `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="${sz}" class="${cls}">${t}</text>`;
const hxR = (x, y, w, h, cls = "hc", rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
const hxNote = (x, y, t) => `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" class="hn">${t}</text>`;
const hxTick = (x, y) => `<g transform="translate(${x} ${y})"><circle r="13" class="hbg"/><circle r="10.5" class="hg"/><path d="M-4.6.4-1.4 3.6 4.8-3.4" class="hgl"/></g>`;
// a tile with something in the middle; ok = the right answer: a green edge and a tick on its corner
const hxOpt = (x, y, w, h, inner, ok) => `${hxR(x, y, w, h, ok ? "hc hok" : "hc", 8)}${inner}${ok ? hxTick(x + w - 3, y + 3) : ""}`;
const hxKey = (x, y, w, h, t, sz, ok) => hxOpt(x, y, w, h, hxT(x + w / 2, y + h / 2, t, sz), ok);
// a whole picture from another file, placed at x, y
const hxPic = (svg, x, y, w, h) => svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
function hxArrow(x1, y1, x2, y2, w = 5) {
  const a = Math.atan2(y2 - y1, x2 - x1), l = w * 3, bx = x2 - Math.cos(a) * l, by = y2 - Math.sin(a) * l, s = Math.sin(a) * w * 1.7, c = Math.cos(a) * w * 1.7;
  return `<path d="M${x1} ${y1}L${bx.toFixed(1)} ${by.toFixed(1)}" class="hal" stroke-width="${w}"/><path d="M${x2} ${y2}L${(bx - s).toFixed(1)} ${(by + c).toFixed(1)}L${(bx + s).toFixed(1)} ${(by - c).toFixed(1)}Z" class="ha"/>`;
}
const hxGrid = (n, x, y, s, gap, cell) => Array.from({ length: n * n }, (_, i) => cell(i, x + (i % n) * (s + gap), y + Math.floor(i / n) * (s + gap))).join("");
const HOW_ART = {};
