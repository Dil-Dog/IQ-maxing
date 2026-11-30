/* ABOUT THIS FILE
   Drawing simple shapes (circles, squares, crowns) as SVG.
*/
/* ---------- shapes ---------- */
function shape(kind, x, y, r, color, solid) {
  const st = solid ? `fill="${color}" stroke="${color}" stroke-width="2"` : `fill="${color}" fill-opacity=".16" stroke="${color}" stroke-width="${Math.max(4, r * 0.27)}" stroke-linejoin="round"`;
  const poly = pts => `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" ${st}/>`;
  const ngon = (n, rot, rr = r) => Array.from({ length: n }, (_, i) => { const a = rot + i * 2 * Math.PI / n; return [x + rr * Math.cos(a), y + rr * Math.sin(a)]; });
  switch (kind) {
    case "circle": return `<circle cx="${x}" cy="${y}" r="${r * 0.92}" ${st}/>`;
    case "square": return `<rect x="${x - r * 0.82}" y="${y - r * 0.82}" width="${r * 1.64}" height="${r * 1.64}" rx="${r * 0.12}" ${st}/>`;
    case "triangle": return poly(ngon(3, -Math.PI / 2, r * 1.08).map(([a, b]) => [a, b + r * 0.15]));
    case "diamond": return poly(ngon(4, -Math.PI / 2, r * 1.05));
    case "hexagon": return poly(ngon(6, 0, r * 0.98));
    case "star": { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r * 1.05; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); } return poly(pts); }
  }
}
const COLORS = ["var(--c1)", "var(--c2)", "var(--c3)"];
const crownSVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l-1.6-10-4.9 4.3L12 5l-2.5 7.3L4.6 8z" fill="currentColor"/><rect x="3" y="19.5" width="18" height="2" rx="1" fill="currentColor"/></svg>`;

