/* ABOUT THIS FILE
   The crown you place in Crowns: a cast piece like the chess king, drawn once with heroKit (components/hero-art/solids.js) in graphite and
   in white, and used as a picture (--crown-g, --crown-w). Greek shows the flat crown beside it. CROWN_RULES: small pictures of the four rules.
   regionLines(): the thick lines between regions, one drawing over the cells, so they join round.
   Listed by crowns.js. Looks: themes/lab/screens/crowns-look.css.
*/
const CROWN = `<span class="cast"></span>${crownSVG}`;
const crownCasts = () => crownCasts.made = crownCasts.made || ["g", "w"].map(m => {
  const k = heroKit({ yaw: 0, pitch: 24, cx: 120, cy: 150, zoom: 1.3 }); hCrown(k, 0, 0, 0, 40, m, 1.15);
  const svg = k.svg().replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"').replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="38 14 164 164"');
  return `;--crown-${m}:url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}).join("");
const CROWN_RULES = [["Own row", [3, 4, 5]], ["Own column", [1, 4, 7]], ["Own region", [0, 1, 3, 4]], ["No touching", [0, 4], 1]].map(([t, on, x]) => `<svg viewBox="0 0 28 28" aria-hidden="true">${Array.from({ length: 9 }, (_, k) => `<rect class="${on.includes(k) ? x ? "t" : "s" : ""}" x="${2 + k % 3 * 8.5}" y="${2 + Math.floor(k / 3) * 8.5}" width="7" height="7" rx="1.5"/>`).join("")}</svg><small>${t}</small>`);
// B(i, j): do two neighboring cells lie in different regions?
const regionLines = (n, B) => {
  let d = ""; const up = (r, c) => B(r * n + c, r * n + c - 1), flat = (r, c) => B(r * n + c, r * n + c - n);
  for (let a = 1; a < n; a++) for (let b = 0; b < n; b++) { if (up(b, a)) d += `M${a} ${b}v1`; if (flat(a, b)) d += `M${b} ${a}h1`; }
  return `<svg class="rlines" viewBox="0 0 ${n} ${n}" aria-hidden="true"><path d="${d}"/></svg>`;
};
