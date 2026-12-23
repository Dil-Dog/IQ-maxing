/* ABOUT THIS FILE
   What Trail's board is made of: a plate with a shallow round well for every cell, channels milled between neighbors, metal bars where
   a wall stands (trailBed, drawn once), and the glossy cord you pull through the channels (trailCord, drawn on every step, so it is only a few plain lines).
   Listed by trail.js. Looks: themes/lab/screens/trail-look.css.
*/
const trailCtr = (n, i) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50];
function trailBed(n, walls) {
  const at = i => trailCtr(n, i).join(" "), cut = (a, b) => walls.has(a + "-" + b); let ways = "", wells = "", bars = "", caps = "";
  for (let i = 0; i < n * n; i++) {
    wells += `M${at(i)}h0`; if (i % n < n - 1 && !cut(i, i + 1)) ways += `M${at(i)}h100`; if (i + n < n * n && !cut(i, i + n)) ways += `M${at(i)}v100`;
  }
  walls.forEach(w => { // a bar a little shorter than the cell's side, with a steel cap on both ends
    const [a, b] = w.split("-").map(Number), [x, y] = trailCtr(n, a), up = b === a + 1, p = up ? [x + 50, y - 37] : [x - 37, y + 50];
    bars += `M${p.join(" ")}${up ? "v" : "h"}74`; caps += `M${p.join(" ")}${up ? "v" : "h"}9` + `M${up ? p[0] : p[0] + 74} ${up ? p[1] + 74 : p[1]}${up ? "v" : "h"}-9`;
  });
  const both = c => `<path class="way ${c}" d="${ways}"/><path class="well ${c}" d="${wells}"/>`;
  return `<svg class="trbed" viewBox="0 0 ${n * 100} ${n * 100}" aria-hidden="true">${both("rim")}${both("deep")}${both("floor")}`
    + ["fall", "side", "body", "shine"].map(c => `<path class="wbar ${c}" d="${bars}"/>`).join("") + ["side", "body", "shine"].map(c => `<path class="wcap ${c}" d="${caps}"/>`).join("") + `</svg>`;
}
// path = the cells so far; grew = the last one is new, so its piece of cord slides in
function trailCord(n, path, grew) {
  if (!path.length) return "";
  const at = i => trailCtr(n, i).join(","), base = (grew ? path.slice(0, -1) : path).map(at), [hx, hy] = trailCtr(n, path[path.length - 1]);
  const seg = grew ? path.slice(-2).map(i => trailCtr(n, i)) : null;
  return ["fall", "side", "body", "shine"].map(c => (base.length > 1 ? `<polyline class="cord ${c}" points="${base.join(" ")}"/>` : "") + (seg ? `<line class="cord seg ${c}" x1="${seg[0][0]}" y1="${seg[0][1]}" x2="${seg[1][0]}" y2="${seg[1][1]}"/>` : "")).join("")
    + `<circle class="head" cx="${hx}" cy="${hy}" r="13"/>`;
}
