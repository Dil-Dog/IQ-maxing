/* ABOUT THIS FILE
   What Trail's board is made of: a machined plate with one even network of grooves cut into it, a small dimple where a cell is still empty, metal gates (a bar on
   two pegs) across the closed grooves (trailBed, drawn once), and the glossy tube you pull through the grooves with a ball at its head (trailCord, drawn on
   every step, so it is only a few plain lines). Listed by trail.js. Looks: themes/lab/screens/trail-look.css.
*/
const trailCtr = (n, i) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50];
function trailBed(n, walls) {
  const E = n * 100, G = 21, round = (x, y, w, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${w - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - w}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  // the grooves are one big rounded square with an island of the plate left standing between every four cells
  let cut = round(50 - G, 50 - G, E - 100 + 2 * G, G), dots = "", bars = "", pegs = "";
  for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) cut += round(c * 100 - 50 + G, r * 100 - 50 + G, 100 - 2 * G, 11);
  for (let i = 0; i < n * n; i++) dots += `M${trailCtr(n, i).join(" ")}h0`;
  // a gate goes from the middle of one island to the middle of the next, a peg at each end; gates that meet share a peg
  const at = v => Math.max(16, Math.min(E - 16, v)), seen = new Set(), peg = (x, y) => { const p = `M${at(x)} ${at(y)}h0`; if (!seen.has(p)) { seen.add(p); pegs += p; } };
  walls.forEach(w => {
    const [a, b] = w.split("-").map(Number), c = a % n, r = Math.floor(a / n), [x0, y0, x1, y1] = b === a + 1 ? [c + 1, r, c + 1, r + 1] : [c, r + 1, c + 1, r + 1];
    bars += `M${at(x0 * 100)} ${at(y0 * 100)}L${at(x1 * 100)} ${at(y1 * 100)}`; peg(x0 * 100, y0 * 100); peg(x1 * 100, y1 * 100);
  });
  const lay = (d, names, kind) => names.split(" ").map(c => `<path class="${kind} ${c}" d="${d}"/>`).join("");
  return `<svg class="trbed" viewBox="0 0 ${E} ${E}" aria-hidden="true"><clipPath id="trclip"><path d="${cut}" clip-rule="evenodd"/></clipPath><path class="cut rim" d="${cut}"/><g clip-path="url(#trclip)"><path class="cut deep" d="${cut}"/><path class="cut floor" d="${cut}"/><path class="dimple" d="${dots}"/></g>`
    + lay(bars, "fall", "gate") + lay(pegs, "fall side", "peg") + lay(bars, "side face lit", "gate") + lay(pegs, "face cap", "peg") + `</svg>`;
}
// path = the cells so far; grew = the last one is new, so its piece of tube slides in and the ball rolls with it; ball = no number at the end, so the ball shows
function trailCord(n, path, grew, ball) {
  if (!path.length) return "";
  const at = i => trailCtr(n, i).join(","), base = (grew ? path.slice(0, -1) : path).map(at), [hx, hy] = trailCtr(n, path[path.length - 1]);
  const seg = grew ? path.slice(-2).map(i => trailCtr(n, i)) : null;
  return ["fall", "side", "body", "sheen", "shine"].map(c => (base.length > 1 ? `<polyline class="cord ${c}" points="${base.join(" ")}"/>` : "") + (seg ? `<line class="cord seg ${c}" x1="${seg[0][0]}" y1="${seg[0][1]}" x2="${seg[1][0]}" y2="${seg[1][1]}"/>` : "")).join("")
    + (ball ? `<g class="trball${grew ? " rolls" : ""}" style="${seg ? `--fx:${seg[0][0] - hx}px;--fy:${seg[0][1] - hy}px` : ""}"><defs><radialGradient id="trball" cx=".5" cy=".5" r=".55" fx=".36" fy=".25"><stop class="b0"/><stop class="b1" offset=".34"/><stop class="b2" offset=".74"/><stop class="b3" offset="1"/></radialGradient></defs><ellipse class="bfall" cx="${hx}" cy="${hy + 12}" rx="25" ry="22"/><circle cx="${hx}" cy="${hy - 2}" r="25" fill="url(#trball)"/><ellipse class="bspot" cx="${hx - 8}" cy="${hy - 13}" rx="6.500" ry="4.500"/></g>` : "");
}
