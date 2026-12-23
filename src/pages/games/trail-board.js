/* ABOUT THIS FILE
   What Trail's board is made of: a plate with a shallow round well for every cell, channels milled between neighbors, flat metal walls
   across the closed channels (trailBed, drawn once), and the glossy cord you pull through the channels (trailCord, drawn on every step, so it is only a few plain lines).
   Listed by trail.js. Looks: themes/lab/screens/trail-look.css.
*/
const trailCtr = (n, i) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50];
function trailBed(n, walls) {
  const at = i => trailCtr(n, i).join(" "); let ways = "", wells = "", bars = "";
  for (let i = 0; i < n * n; i++) {
    wells += `M${at(i)}h0`; if (i % n < n - 1) ways += `M${at(i)}h100`; if (i + n < n * n) ways += `M${at(i)}v100`;
  }
  // a wall stands across the channel, from the middle of one island to the middle of the next, so walls that meet make one straight, L or T piece
  const H = 9, R = 4, E = n * 100, box = (...p) => piece(...p.map(v => Math.max(0, Math.min(E - 8, v)))), piece = (x0, y0, x1, y1) => `M${x0 + R} ${y0}H${x1 - R}Q${x1} ${y0} ${x1} ${y0 + R}V${y1 - R}Q${x1} ${y1} ${x1 - R} ${y1}H${x0 + R}Q${x0} ${y1} ${x0} ${y1 - R}V${y0 + R}Q${x0} ${y0} ${x0 + R} ${y0}Z`;
  walls.forEach(w => {
    const [a, b] = w.split("-").map(Number), c = a % n, r = Math.floor(a / n);
    bars += b === a + 1 ? box((c + 1) * 100 - H, r * 100 - H, (c + 1) * 100 + H, r * 100 + 100 + H) : box(c * 100 - H, (r + 1) * 100 - H, c * 100 + 100 + H, (r + 1) * 100 + H);
  });
  const both = c => `<path class="way ${c}" d="${ways}"/><path class="well ${c}" d="${wells}"/>`;
  return `<svg class="trbed" viewBox="0 0 ${n * 100} ${n * 100}" aria-hidden="true">${both("rim")}${both("deep")}${both("floor")}`
    + ["fall", "side", "edge", "face"].map(c => `<path class="wbar ${c}" d="${bars}"/>`).join("") + `</svg>`;
}
// path = the cells so far; grew = the last one is new, so its piece of cord slides in
function trailCord(n, path, grew) {
  if (!path.length) return "";
  const at = i => trailCtr(n, i).join(","), base = (grew ? path.slice(0, -1) : path).map(at), [hx, hy] = trailCtr(n, path[path.length - 1]);
  const seg = grew ? path.slice(-2).map(i => trailCtr(n, i)) : null;
  return ["fall", "side", "body", "shine"].map(c => (base.length > 1 ? `<polyline class="cord ${c}" points="${base.join(" ")}"/>` : "") + (seg ? `<line class="cord seg ${c}" x1="${seg[0][0]}" y1="${seg[0][1]}" x2="${seg[1][0]}" y2="${seg[1][1]}"/>` : "")).join("")
    + `<circle class="head" cx="${hx}" cy="${hy}" r="13"/>`;
}
