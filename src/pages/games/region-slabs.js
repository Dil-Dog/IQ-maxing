/* ABOUT THIS FILE
   The board of Crowns: every color region is one raised slab of enamel in a dark tray. regionSlabs() walks round each region, pulls
   its outline in a little (so a groove is left between two slabs), rounds the corners and draws it: its shadow, the lower lip, and in one group (.stop, which
   sinks into the tray when the board is solved) the edge that catches the light, the face, its deeper color and a flash of light for that moment, a soft sheen and the engraved cells. clashRing() draws the
   same kind of outline, white with a red edge, round the cells two clashing crowns share, one for every broken rule, and a shade over all other cells. Listed by crowns.js. Looks: themes/lab/screens/crowns-look.css.
*/
// the outline of all cells whose reg is g: IX and IY = how far it stays inside them (sideways, up and down), R = its corners
function cellOutline(n, reg, g, IX, IY, R) {
  const at = (r, c) => r < 0 || c < 0 || r >= n || c >= n ? -1 : reg[r * n + c], key = p => p.join();
  const out = {}, add = (x, y, dx, dy) => (out[key([x, y])] = out[key([x, y])] || []).push([dx, dy]); // edges, the slab always on their right
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (at(r, c) === g) {
    if (at(r - 1, c) !== g) add(c, r, 1, 0); if (at(r, c + 1) !== g) add(c + 1, r, 0, 1); if (at(r + 1, c) !== g) add(c + 1, r + 1, -1, 0); if (at(r, c - 1) !== g) add(c, r + 1, 0, -1);
  }
  let d = "";
  for (;;) {
    const s = Object.keys(out).find(k => out[k].length); if (!s) return d;
    let p = s.split(",").map(Number), dir = null; const run = [];
    while ((out[key(p)] || []).length) { // where two corners of one region touch, turn right: stay with the same cell
      const o = out[key(p)], i = Math.max(0, dir ? o.findIndex(([x, y]) => x === -dir[1] && y === dir[0]) : 0); dir = o.splice(i, 1)[0]; run.push([p, dir]); p = [p[0] + dir[0], p[1] + dir[1]];
    }
    const V = run.map(([q, b], i) => [q, run[(i || run.length) - 1][1], b]).filter(([, a, b]) => a[0] !== b[0] || a[1] !== b[1]);
    d += V.map(([[x, y], a, b], i) => { const X = x * 100 - IX * (a[1] + b[1]), Y = y * 100 + IY * (a[0] + b[0]); return `${i ? "L" : "M"}${X - a[0] * R} ${Y - a[1] * R}Q${X} ${Y} ${X + b[0] * R} ${Y + b[1] * R}`; }).join("") + "Z";
  }
}
// rings = [rule, shared][]: rule 0 to 3 as in CROWN_RULES, shared(i) = true for the cells to go round. Where two strips cross they run into each other
// as one: all red edges lie under all white. Two crowns that touch are tied by a short bar, and when nothing else is wrong each stands in a ring
function clashRing(n, rings) {
  const d = rings.map(([k, shared]) => {
    const on = Array.from({ length: n * n }, (_, i) => shared(i) ? 1 : 0), tie = k === 3 ? on.flatMap((v, i) => v ? [`${i % n * 100 + 50} ${Math.floor(i / n) * 100 + 62}`] : []) : [];
    return (tie.length && rings.length > 1 ? "" : cellOutline(n, on, 1, 2, 2, 16)) + (tie.length ? `M${tie.join("L")}` : "");
  }).join("");
  const rest = Array.from({ length: n * n }, (_, i) => rings.some(([, shared]) => shared(i)) ? 1 : 0);
  return d && `<path class="shade" d="${cellOutline(n, rest, 0, 0, 0, 0)}"/>` + ["halo", "strip"].map(c => `<path class="${c}" d="${d}"/>`).join("");
}
// n = cells per side, reg = the region of every cell, color(g) = its css color, var(--rg0) to 7
function regionSlabs(n, reg, color) {
  const at = (r, c) => r < 0 || c < 0 || r >= n || c >= n ? -1 : reg[r * n + c];
  // the lines between cells of one slab stop short of its edge
  const cut = {}; const whole = (r, c, g) => at(r - 1, c - 1) === g && at(r - 1, c) === g && at(r, c - 1) === g && at(r, c) === g;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const g = at(r, c), a = whole(r, c, g) ? 0 : 14; cut[g] = cut[g] || "";
    if (at(r, c - 1) === g) cut[g] += `M${c * 100} ${r * 100 + a}V${r * 100 + 100 - (whole(r + 1, c, g) ? 0 : 14)}`;
    if (at(r - 1, c) === g) cut[g] += `M${c * 100 + a} ${r * 100}H${c * 100 + 100 - (whole(r, c + 1, g) ? 0 : 14)}`;
  }
  return `<svg class="slabs" viewBox="0 0 ${n * 100} ${n * 100}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="slabsheen" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#FFF" stop-opacity=".15"/><stop offset=".5" stop-color="#FFF" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".07"/></linearGradient></defs>`
    + [...new Set(reg)].map(g => { const d = cellOutline(n, reg, g, 5, 9, 17); return `<g style="--rc:${color(g)};--rd:${color(g).replace("rg", "rd")}"><path class="sfall" d="${d}"/><path class="slip" d="${d}"/><g class="stop" data-r="${g}">${["sedge", "sface", "sdeep", "ssheen", "sflash"].map(c => `<path class="${c}" d="${d}"/>`).join("")}<path class="cut hi" d="${cut[g]}"/><path class="cut" d="${cut[g]}"/></g></g>`; }).join("") + "</svg>";
}
