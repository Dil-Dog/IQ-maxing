/* ABOUT THIS FILE
   What Trail's board is made of: a plate in every cell, all on one level with only a thin joint between them, so open ground reads as open; and where the way is
   closed, a thick steel barrier slotted between two posts (trailBed, drawn once). There are no posts anywhere else. On top lies the glossy tube you pull over the
   plates, with a ball at its head (trailCord, drawn on every step, so it is only a few plain lines). Listed by trail.js. Looks: themes/lab/screens/trail-look.css.
*/
const trailCtr = (n, i) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50];
function trailBed(n, walls) {
  const E = n * 100, round = (x, y, w, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${w - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - w}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  let cells = "", bars = ""; const ends = new Set();
  for (let i = 0; i < n * n; i++) cells += round((i % n) * 100 + 3, Math.floor(i / n) * 100 + 3, 94, 13);
  // a barrier runs from post to post, or into the edge of the tray; all of them are one path, so two that meet are one L or T
  const at = v => Math.max(13, Math.min(E - 13, v));
  walls.forEach(w => {
    const [a, b] = w.split("-").map(Number), c = a % n, r = Math.floor(a / n), [x0, y0, x1, y1] = b === a + 1 ? [c + 1, r, c + 1, r + 1] : [c, r + 1, c + 1, r + 1];
    bars += `M${at(x0 * 100)} ${at(y0 * 100)}L${at(x1 * 100)} ${at(y1 * 100)}`;
    [[x0, y0], [x1, y1]].forEach(([x, y]) => { if (x && y && x < n && y < n) ends.add(x + "," + y); });
  });
  const posts = [...ends].map(e => { const [x, y] = e.split(",").map(Number); return round(x * 100 - 14, y * 100 - 14, 28, 7); }).join("");
  const lay = (d, names, kind) => names.split(" ").map(c => `<path class="${kind} ${c}" d="${d}"/>`).join("");
  return `<svg class="trbed" viewBox="0 0 ${E} ${E}" aria-hidden="true">` + lay(cells, "cside clit cface", "tcell") + lay(bars, "seat side face lit", "gate") + lay(posts, "pfall pside plit pface", "post") + `</svg>`;
}
// path = the cells so far; grew = the last one is new, so its piece of tube slides in and the ball rolls with it; ball = no number at the end, so the ball shows
function trailCord(n, path, grew, ball) {
  if (!path.length) return "";
  const at = i => trailCtr(n, i).join(","), base = (grew ? path.slice(0, -1) : path).map(at), [hx, hy] = trailCtr(n, path[path.length - 1]);
  const seg = grew ? path.slice(-2).map(i => trailCtr(n, i)) : null;
  return ["fall", "side", "body", "sheen", "shine"].map(c => (base.length > 1 ? `<polyline class="cord ${c}" points="${base.join(" ")}"/>` : "") + (seg ? `<line class="cord seg ${c}" x1="${seg[0][0]}" y1="${seg[0][1]}" x2="${seg[1][0]}" y2="${seg[1][1]}"/>` : "")).join("")
    + (ball ? `<g class="trball${grew ? " rolls" : ""}" style="${seg ? `--fx:${seg[0][0] - hx}px;--fy:${seg[0][1] - hy}px` : ""}"><defs><radialGradient id="trball" cx=".5" cy=".5" r=".55" fx=".36" fy=".25"><stop class="b0"/><stop class="b1" offset=".34"/><stop class="b2" offset=".74"/><stop class="b3" offset="1"/></radialGradient></defs><ellipse class="bfall" cx="${hx}" cy="${hy + 12}" rx="30" ry="27"/><circle cx="${hx}" cy="${hy - 2}" r="30" fill="url(#trball)"/><ellipse class="bspot" cx="${hx - 10}" cy="${hy - 15}" rx="7.5" ry="5"/></g>` : "");
}
