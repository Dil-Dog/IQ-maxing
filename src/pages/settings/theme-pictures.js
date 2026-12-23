/* ABOUT THIS FILE
   Settings > Theme: small drawn pictures of the Today screen in each theme, 96 by 128. Colors are in theme-pictures.css,
   so they follow light, dark and your accent color. faceplates.js puts them on the theme keys.
*/
const themePicture = (() => {
  // six tiles: a big one, two beside it, three below; `cls` names the color of each
  const BOX = [[7, 52, 54, 37], [64, 52, 25, 17], [64, 72, 25, 17], [7, 92, 25, 17], [35.5, 92, 25, 17], [64, 92, 25, 17]];
  const tiles = cls => BOX.map(([x, y, w, h], i) => `<rect class="${cls[i]}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join("");
  const words = BOX.map(([x, y, w, h], i) => i ? `<path class="wd" d="M${x + 3.5} ${y + h - 4}h${[0, 13, 10, 15, 11, 12][i]}"/>` : "").join(""); // each small tile's name, as a line
  const bar = (key, icon) => `<path class="br" d="M0 114.500h96V128H0z"/>${[10, 26, 70, 86].map(x => `<rect class="tb" x="${x - 2.5}" y="118.5" width="5" height="5" rx="1.5"/>`).join("")}<circle class="${key}" cx="48" cy="116" r="7"/>${icon}`;
  // the dotted planet: rows of dots that get smaller toward its edge
  const planet = () => { let d = ""; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const r = Math.hypot(a, b); if (r <= 4.3) d += `<circle cx="${72 + a * 3.1}" cy="${30 + b * 3.1}" r="${(.95 - r * .12).toFixed(2)}"/>`; } return `<g class="pl">${d}</g><path class="ob" d="M55.5 35.500C62 41 88 30 87.5 23.5"/><circle class="ac" cx="60" cy="37" r="2"/><circle class="ac" cx="87.3" cy="24" r="2"/>`; };
  const lab = () => `<path class="bg" d="M0 0h96v128H0z"/><text class="in t1" x="7" y="14">TODAY</text><text class="in t2" x="6.5" y="37">41</text>${planet()}<text class="in t3" x="7" y="48">TODAY'S SIX</text>
    ${tiles(["ac", "ti", "ti", "ti", "ti", "ti"])}<path class="cu" d="M44 56h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/><path class="wd" d="M11.5 79.500h20M11.5 84h13"/>${words}
    ${bar("hk", `<path class="hi" d="M45.2 115.8 48 113.300l2.8 2.500v3h-5.600z"/>`)}`;
  const column = (x, y, h) => `<path class="mb" d="M${x} ${y}h6v1.500h-6zM${x + .8} ${y + 1.5}h4.400v${h}h-4.400z"/><path class="ms" d="M${x + 3.8} ${y + 1.5}h1.400v${h}h-1.400z"/>`;
  const greek = () => `<path class="bg" d="M0 0h96v128H0z"/><text class="in t1" x="7" y="13.5">TODAY</text>
    <clipPath id="tpsky"><rect x="7" y="18" width="82" height="25" rx="4"/></clipPath><g clip-path="url(#tpsky)"><path class="sk" d="M7 18h82v26H7z"/><path class="m1" d="M7 38l12-7 8 5 9-8 14 10v6H7z"/><path class="gr" d="M7 38q24-4 44-1t38-4v11H7z"/>
    <path class="mb" d="M50 21h29v3H50zM49 39.500h33v2H49z"/>${[51, 58.5, 66, 73.5].map(x => column(x, 24, 14)).join("")}<text class="t2" x="11" y="33.5">41</text></g>
    <text class="in t3" x="7" y="49.5">TODAY'S SIX</text>${tiles(["mg", "st", "st", "st", "mg", "mg"])}
    ${BOX.map(([x, y, w], i) => `<path class="ky" d="M${x + 2} ${y + 3}h${w - 4}"/>`).join("")}<path class="cu" d="M44 58h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/><path class="bl" d="M44 64h6v6h-6z"/><path class="wd" d="M11.5 79.500h20M11.5 84h13"/>${words}
    ${bar("mg", `<path class="hi" d="M44.5 114.8 48 112.500l3.5 2.300zM45.3 115.800h1.200v3h-1.200zM47.4 115.800h1.200v3h-1.200zM49.5 115.800h1.200v3h-1.200zM44.5 119.400h7v.9h-7z"/>`)}`;
  return k => `<svg class="tp ${k}" viewBox="0 0 96 128" aria-hidden="true">${k === "greek" ? greek() : lab()}</svg>`;
})();
