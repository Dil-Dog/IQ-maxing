/* ABOUT THIS FILE
   Matrix: how a shape stands on a tile. Lab: a piece of cut metal, chamfered all round: every edge is a facet of its own, bright where it faces the light
   above, dark where it faces down, and the piece has a side and a shade below it. A hollow shape is a thick frame with nothing in it: the tile shows through. Greek: the same shape let into the marble (mxInlay).
   The shape, its size and its color are those of shape() (components/shapes.js). Colors: matrix-look.css (.mxin). Listed by matrix.js.
*/
const MX_DEFS = `<svg class="mxin" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="mxedge" x1="0" y1="0" x2="0" y2="1"><stop class="sh" offset="0"/><stop class="sh no" offset=".55"/><stop class="hi no" offset=".6"/><stop class="hi" offset="1"/></linearGradient><linearGradient id="mxface" x1="0" y1="0" x2="0" y2="1"><stop class="fa no" offset=".2"/><stop class="fa" offset="1"/></linearGradient><linearGradient id="mxup" x1="0" y1="0" x2="0" y2="1"><stop class="ku" offset="0"/><stop class="ku no" offset=".5"/><stop class="kd no" offset=".5"/><stop class="kd" offset="1"/></linearGradient><linearGradient id="mxdn" x1="0" y1="0" x2="0" y2="1"><stop class="kd" offset="0"/><stop class="kd no" offset=".5"/><stop class="ku no" offset=".5"/><stop class="ku" offset="1"/></linearGradient></defs></svg>`;
const mxCorners = (kind, x, y, r) => [...shape(kind, x, y, r, "", true).matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);
// every corner moved out by d (in when d is under 0) so that the edges stay parallel; far tips are cut short at far
function mxMove(pts, d, far) {
  const n = pts.length, unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l]; };
  return pts.map((p, i) => {
    const a = unit(pts[(i + n - 1) % n], p), b = unit(p, pts[(i + 1) % n]), k = 1 + a[0] * b[0] + a[1] * b[1];
    let v = [(a[0] + b[0]) / k * d, (a[1] + b[1]) / k * d]; const l = Math.hypot(v[0], v[1]); if (l > far) v = v.map(q => q * far / l);
    return [p[0] + v[0], p[1] + v[1]];
  });
}
// the facets between two outlines; to: 1 = they look outward, -1 = inward; m = how strong they are (weaker on a frame, so that it stays one dark line)
function mxFacets(A, B, to, m = 1) {
  return A.map((p, i) => {
    const j = (i + 1) % A.length, q = A[j], up = to * (q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]); // 1 = faces the light, -1 = faces down
    return `<path class="${up > .02 ? "mxu" : "mxd"}" fill-opacity="${((up > .02 ? .1 + .42 * up : .1 - .4 * up) * m).toFixed(2)}" d="M${[p, q, B[j], B[i]].map(c => c[0].toFixed(1) + " " + c[1].toFixed(1)).join("L")}Z"/>`;
  }).join("");
}
function mxPiece(kind, x, y, r, color, solid, line) {
  const w = solid ? 2 : line, body = (dy, c, cls) => `<g class="${cls}">${shape(kind, x, y + dy, r, c, true).replace(/fill="[^"]*"/, solid ? `fill="${c}"` : 'fill="none"').replace(/stroke-width="[^"]*"/, `stroke-width="${w}" stroke-linejoin="round"`)}</g>`;
  const base = body(4, "#17171B", "mxsh") + body(2.2, `color-mix(in srgb,${color} 58%,#000)`, "mxsd") + body(0, color, "mxbd");
  if (kind === "circle") {
    const R = r * .92, ring = (q, sw, id) => `<circle${solid ? "" : ' opacity=".5"'} cx="${x}" cy="${y}" r="${q.toFixed(2)}" fill="none" stroke="url(#${id})" stroke-width="${sw}"/>`, b = r * .17;
    return base + (solid ? `<circle class="mxtp" cx="${x}" cy="${y}" r="${R - b}"/>` + ring(R + 1 - b / 2 - .5, b + 1, "mxup") : ring(R + line / 4, line / 2, "mxup") + ring(R - line / 4, line / 2, "mxdn"));
  }
  const p = kind === "square" ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * r * .82, y + b * r * .82]) : mxCorners(kind, x, y, r);
  if (!solid) return base + mxFacets(mxMove(p, line / 2, line * .62), p, 1, .5) + mxFacets(p, mxMove(p, -line / 2, line * 1.7), -1, .5);
  const out = mxMove(p, 1, 1.3), top = kind === "star" ? p.map(() => [x, y]) : mxMove(p, -r * .17, r);
  return base + (kind === "star" ? "" : `<path class="mxtp" d="M${top.map(c => c[0].toFixed(1) + " " + c[1].toFixed(1)).join("L")}Z"/>`) + mxFacets(out, top, 1);
}
function mxInlay(kind, x, y, r, color, solid, line) {
  if (document.documentElement.dataset.skin !== "greek") return mxPiece(kind, x, y, r, color, solid, line);
  const draw = (dy, col, w, fill) => shape(kind, x, y + dy, r, col, solid).replace(/fill="[^"]*"( fill-opacity="[^"]*")?/, fill).replace(/stroke-width="[^"]*"/, `stroke-width="${w}" stroke-linejoin="round"`).replace(/stroke-linejoin="round" stroke-linejoin="round"/, 'stroke-linejoin="round"');
  const lip = `<g class="mxlip">${draw(1.7, "currentColor", solid ? 2 : line, solid ? 'fill="currentColor"' : 'fill="none"')}</g>`;
  if (solid) return lip + shape(kind, x, y, r, color, true) + draw(0, "url(#mxedge)", 2.2, 'fill="url(#mxface)"');
  return lip + draw(0, color, line, 'fill="none"') + draw(0, "url(#mxedge)", line, 'fill="none"') + draw(0, color, line - 2.6, 'fill="none"');
}
