/* ABOUT THIS FILE
   Trail's spool (tall phones): the rope of the board comes off a drum that stands behind it. One turn of rope is one cell, so what is still on the
   drum is what is still to fill: a step takes a turn off, a step back winds it on again. trailSpool() draws it once, spool(left) only hides and
   shows turns and moves the loose end, that hangs down to the board. When the board is complete the bare spool turns to brass (.tspwon), as the last number does. The rope is the board's own (trail-board.js), drawn smaller.
   Listed by trail.js. Looks: themes/lab/screens/trail-spool.css.
*/
const TSP = { a: 32, b: 146, y: 88, R: 78, e: .27, core: 27 }; // the two flanges, the axle's height, a flange's radius, how far round you see, the drum's radius
function trailSpool(line, cells) {
  const { a, b, y, R, e, core } = TSP, layers = { 25: 3, 36: 4, 49: 5 }[cells] || 4, per = Math.ceil(cells / layers), w = (b - a - 8) / per, up = Math.min(38 / layers, w), Z = (w + .6) / 46;
  const oval = (c, x, r, more = "") => `<ellipse class="${c}" cx="${x}" cy="${y}" rx="${(r * e).toFixed(1)}" ry="${r}"${more}/>`, body = (x1, x2, r) => `M${x1} ${y - r}H${x2}A${r * e} ${r} 0 0 1 ${x2} ${y + r}H${x1}A${r * e} ${r} 0 0 1 ${x1} ${y - r}Z`;
  const turns = Array.from({ length: cells }, (_, k) => { const j = Math.floor(k / per), i = k % per; return { k, j, r: core + up * (j + .5), x: a + 4 + w * ((j % 2 ? per - 1 - i : i) + .5) }; });
  // one turn: the part of a ring that you see, from just behind the top round the front to the bottom
  const ring = r => { const q = r / Z; const T = 1.85; return { L: 2 * T * q, at: s => { const t = s / q - T, l = Math.hypot(e * Math.sin(t), Math.cos(t)); return [-q * e * Math.cos(t), q * Math.sin(t), e * Math.sin(t) / l, Math.cos(t) / l]; }, d: `M${-q * e * Math.cos(T)} ${-q * Math.sin(T)}A${q * e} ${q} 0 1 0 ${-q * e * Math.cos(T)} ${q * Math.sin(T)}` }; };
  const rope = ln => trailRope(ln, 20, 26), one = Array.from({ length: layers }, (_, j) => rope(ring(core + up * (j + .5)))), end = 130 / Z;
  const el = document.createElement("div"); el.className = "trspool"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<svg viewBox="0 0 178 172"><defs><linearGradient id="tspface" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="f1"/><stop offset="1" class="f2"/></linearGradient>
<linearGradient id="tspshade" gradientUnits="userSpaceOnUse" x1="0" y1="${y - 70}" x2="0" y2="${y + 70}"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".2" stop-color="#FFF" stop-opacity=".1"/><stop offset=".42" stop-color="#FFF" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></linearGradient></defs>
<linearGradient id="tspgold" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".3" stop-color="#F2CB73"/><stop offset=".68" stop-color="#D39A38"/><stop offset="1" stop-color="#9A651A"/></linearGradient><ellipse class="tspfall" cx="98" cy="166" rx="84" ry="7"/>${oval("tspedge", a - 7, R)}<path class="tspedge" d="M${a - 7} ${y - R}H${a}V${y + R}H${a - 7}Z"/>${oval("tspin", a, R)}<path class="tspcore" d="${body(a, b, core)}"/><g class="tspwon">${oval("tspw1", a, R)}<path class="tspw1" d="${body(a, b, core)}"/></g>
<g class="trail">${turns.map(t => t).sort((p, q) => p.j - q.j || p.x - q.x).map(t => `<g data-k="${t.k}" transform="translate(${t.x.toFixed(1)} ${y}) scale(${Z.toFixed(4)})">${one[t.j]}</g>`).join("")}</g>
<path class="tspshade" d=""/><g class="trail"><g class="tspend"><g transform="scale(${Z.toFixed(4)})">${rope({ L: end, at: s => [0, s, 0, 1], d: `M0 0V${end}` })}</g></g></g>
<path class="tspedge" d="M${b} ${y - R}H${b + 7}V${y + R}H${b}A${R * e} ${R} 0 0 1 ${b} ${y - R}Z"/>${oval("tspface", b + 7, R)}${oval("tspwon", b + 7, R)}${oval("tsplip", b + 7, R - 5)}
<g transform="translate(${b + 7} ${y}) scale(${e} 1)"><g class="tspturn">${[0, 1, 2, 3, 4].map(k => `<circle class="tsphole" cx="${(46 * Math.cos(k * 1.2566)).toFixed(1)}" cy="${(46 * Math.sin(k * 1.2566)).toFixed(1)}" r="13"/>`).join("")}</g><circle class="tspedge" r="17"/><circle class="tspface" cx="-6" r="15"/><circle class="tspwon" cx="-6" r="15"/><circle class="tsphole" cx="-6" r="6"/></g>${oval("tspflash", b + 7, R)}</svg>`;
  line.prepend(el);
  const by = {}, loose = $(".tspend", el), shade = $(".tspshade", el), wheel = $(".tspturn", el); $$("[data-k]", el).forEach(g => by[g.dataset.k] = g); let was = -1;
  return left => {
    left = Math.max(0, Math.min(cells, left)); if (left === was) return; was = left;
    const last = turns[left - 1], top = last ? last.j : 0;
    turns.forEach(t => by[t.k].style.display = t.k < left && t.j >= top - 1 ? "" : "none"); // deeper layers lie hidden under these two
    loose.style.display = last ? "" : "none"; if (last) loose.setAttribute("transform", `translate(${(last.x - last.r * e).toFixed(1)} ${y})`);
    shade.setAttribute("d", body(a, b, last ? last.r + w / 2 : core)); wheel.style.transform = `rotate(${(left - cells) * 72}deg)`;
  };
}
