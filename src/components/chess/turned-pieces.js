/* ABOUT THIS FILE
   The chess pieces of the Lab look: a Staunton set in satin graphite and porcelain, like the big king on the Games page. They are small
   pictures (assets/chess/wk.webp, bq.webp ...) of solid shapes under one light from above, made by the tool in assets/chess/make/.
   A part of piece-drawings.js, which lists it. Each picture is in the page once, as #pt-wk, #pt-bq ..., and every board shows it with <use>.
   The king fills 92% of his square's height (45 by 45), so the cross stands clear of the edge; all stand on the same foot, a little wider than drawn.
   With them two things made the same way: the coach's helmet (#pt-helmet) and Mirror's hand mirror (#pt-mirror, in bronze for Greek).
*/
document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries({
  wp: "{{base64 assets/chess/wp.webp}}", wn: "{{base64 assets/chess/wn.webp}}", wb: "{{base64 assets/chess/wb.webp}}", wr: "{{base64 assets/chess/wr.webp}}", wq: "{{base64 assets/chess/wq.webp}}", wk: "{{base64 assets/chess/wk.webp}}",
  bp: "{{base64 assets/chess/bp.webp}}", bn: "{{base64 assets/chess/bn.webp}}", bb: "{{base64 assets/chess/bb.webp}}", br: "{{base64 assets/chess/br.webp}}", bq: "{{base64 assets/chess/bq.webp}}", bk: "{{base64 assets/chess/bk.webp}}",
}).map(([k, pic]) => `<image id="pt-${k}" x="-2.2" width="49.4" y="${k[1] === "p" ? -4.1 : .1}" height="${k[1] === "p" ? 49.2 : 44.5}" preserveAspectRatio="none" href="data:image/webp;base64,${pic}"/>`).join("")}
<image id="pt-helmet" width="64" height="64" href="data:image/webp;base64,{{base64 assets/chess/helmet.webp}}"/><image id="pt-mirror" width="64" height="82" href="data:image/webp;base64,{{base64 assets/chess/mirror.webp}}"/><image id="pt-bronze" width="64" height="82" href="data:image/webp;base64,{{base64 assets/chess/mirror-bronze.webp}}"/></defs></svg>`);
// every drawing holds both: the classic lines (Greek colors them as stone) and the turned piece (themes/lab/screens/chess-board.css shows one)
for (const k in PSVG) PSVG[k] = `<g class="pcline">${PSVG[k]}</g><use class="pcturn" href="#pt-${k}"/>`;
