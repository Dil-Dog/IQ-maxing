/* ABOUT THIS FILE
   Matrix: a shape on a tile is enamel let into it: shaded along its upper edge, lit along its lower one, with a lit lip in the tile below it.
   The shape, its size and its color are those of shape() (components/shapes.js); only the edges are added. Colors: matrix-look.css (.mxin). Listed by matrix.js.
*/
const MX_DEFS = `<svg class="mxin" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="mxedge" x1="0" y1="0" x2="0" y2="1"><stop class="sh" offset="0"/><stop class="sh no" offset=".55"/><stop class="hi no" offset=".6"/><stop class="hi" offset="1"/></linearGradient><linearGradient id="mxface" x1="0" y1="0" x2="0" y2="1"><stop class="fa no" offset=".2"/><stop class="fa" offset="1"/></linearGradient></defs></svg>`;
function mxInlay(kind, x, y, r, color, solid, line) {
  const draw = (dy, col, w, fill) => shape(kind, x, y + dy, r, col, solid).replace(/fill="[^"]*"( fill-opacity="[^"]*")?/, fill).replace(/stroke-width="[^"]*"/, `stroke-width="${w}" stroke-linejoin="round"`).replace(/stroke-linejoin="round" stroke-linejoin="round"/, 'stroke-linejoin="round"');
  const lip = `<g class="mxlip">${draw(1.7, "currentColor", solid ? 2 : line, solid ? 'fill="currentColor"' : 'fill="none"')}</g>`;
  if (solid) return lip + shape(kind, x, y, r, color, true) + draw(0, "url(#mxedge)", 2.2, 'fill="url(#mxface)"');
  return lip + draw(0, color, line, `fill="${color}" fill-opacity=".16"`) + draw(0, "url(#mxedge)", line, 'fill="none"') + draw(0, color, line - 2.6, 'fill="none"');
}
