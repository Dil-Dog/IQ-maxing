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
  // the dotted planet, dark side to the left, with six moons on its ring: half of them played
  const planet = () => { let d = ""; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const r = Math.hypot(a, b); if (r <= 4.3) d += `<circle cx="${72 + a * 2.8}" cy="${30 + b * 2.8}" r="${Math.max(.35, .8 - a * .11 + b * .05).toFixed(2)}"/>`; }
    const moon = (x, y, on) => `<circle class="${on ? "ac" : "mo"}" cx="${x}" cy="${y}" r="1.9"/>`; return `<g class="pl">${d}</g><path class="ob" d="M56.500 38C64 41 89 30 88 23"/>${moon(57, 37.5, 1)}${moon(74.500, 35, 1)}${moon(88, 24, 1)}${moon(56, 29.500)}${moon(83, 18.500)}`; };
  const lab = () => `<path class="bg" d="M0 0h96v128H0z"/><text class="in t1" x="7" y="14">TODAY</text><text class="in t2" x="6.5" y="37">41</text>${planet()}<text class="in t3" x="7" y="48">TODAY'S SIX</text>
    ${tiles(["ac", "ti", "ti", "ti", "ti", "ti"])}<path class="cu" d="M44 56h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/><path class="wd" d="M11.5 79.500h20M11.5 84h13"/>${words}
    ${bar("hk", `<path class="hi" d="M45.2 115.8 48 113.300l2.8 2.500v3h-5.600z"/>`)}`;
  const column = (x, y, h) => `<path class="mb" d="M${x} ${y}h6v1.500h-6zM${x + .8} ${y + 1.5}h4.400v${h}h-4.400z"/><path class="ms" d="M${x + 3.8} ${y + 1.5}h1.400v${h}h-1.400z"/>`;
  // Greek's Today as it is: ruins at dusk or day, bright green tiles for what is to play, stone ones with a small laurel for what is done, the cube that unfolds on the big one
  const green = BOX.map(([x, y, w, h], i) => [1, 2, 3].includes(i) ? `<rect class="dn" x="${x}" y="${y}" width="${w}" height="${h}" rx="2.500"/>` : `<rect class="mf" x="${x}" y="${y}" width="${w}" height="${h}" rx="2.500"/><rect class="${i % 3 === 1 ? "mg" : "mh"}" x="${x}" y="${y}" width="${w}" height="${h - 1.6}" rx="2.500"/>${i ? "" : `<path class="ky" d="M${x + 2.5} ${y + 3}h${w - 5}"/>`}`).join("");
  const done = [1, 2, 3].map(i => { const [x, y, w] = BOX[i]; return `<path class="lr" d="M${x + w / 2 - 3} ${y + 3.500}a4 4 0 1 0 6 0"/>`; }).join("");
  const greek = () => `<path class="bg" d="M0 0h96v128H0z"/><text class="in t1" x="7" y="13.5">TODAY</text>
    <clipPath id="tpsky"><rect x="7" y="18" width="82" height="25" rx="4"/></clipPath><g clip-path="url(#tpsky)"><path class="sk" d="M7 18h82v26H7z"/><path class="m1" d="M7 38l12-7 8 5 9-8 14 10v6H7z"/><path class="gr" d="M7 38q24-4 44-1t38-4v11H7z"/>
    <path class="mb" d="M46 21h21v3H46zM45 39.500h39v2H45z"/>${[47, 53.5, 60].map(x => column(x, 24, 14)).join("")}${column(76, 27, 11)}<path class="mb" d="M69 31.500l2-1.500 3 1.500v7h-5z"/><text class="t2" x="11" y="33.5">41</text></g>
    <text class="in t3" x="7" y="49.5">TODAY'S SIX</text>${green}
    <path class="mb" d="M38 57l8-1.500 1.500 8.500-8 1.500zM50 64.500l7.500-3 2 8-7 3zM32.500 68l7-2.500 3 7.500-8 1zM43.500 75l8-2.500 3 6-8.500 2z"/><path class="bk" d="M39.500 65.500l9.500-2 3.500 9-9 2.500z"/><circle class="bk" cx="54" cy="82" r="4"/><path class="wd" d="M52.500 83.500l3-3m-2.500 0h2.500v2.500" style="stroke-width:1;opacity:1"/>
    <path class="wd" d="M11.5 79.500h20M11.5 84h13"/>${words}${done}
    ${bar("mg", `<path class="hi" d="M44.5 114.8 48 112.500l3.5 2.300zM45.3 115.800h1.200v3h-1.200zM47.4 115.800h1.200v3h-1.200zM49.5 115.800h1.200v3h-1.200zM44.5 119.400h7v.9h-7z"/>`)}`;
  // a theme that is not made yet: a thing on a plinth under a cloth. That there is one to come, and nothing about how it will look
  const soon = () => `<ellipse class="fs" cx="48" cy="117" rx="40" ry="5"/><path class="pt" d="M22 96h52l5 5H17z"/><path class="pe" d="M17 101h62v5H17zM21 106h54v11H21z"/>
    <path class="cl" d="M47 14C58 13 64 21 64 31c0 6-2 9-1 13 2 6 11 8 14 18 3 11 2 24 5 37-4 4-7 1-10-1-4 5-8 4-11 0-4 5-9 5-13 1-4 4-9 4-13-1-4 4-8 4-11 0-3 3-6 4-10 1 3-13 2-26 5-37 3-10 12-12 14-18 1-4-1-7-1-13 0-10 5-17 15-17z"/>
    <path class="cs" d="M57 17c5 3 7 8 7 14 0 6-2 9-1 13 2 6 11 8 14 18 3 11 2 24 5 37-4 4-7 1-10-1-2-15-3-31-10-41-5-8-6-12-4-20 1-7 1-13-1-20zM52 50c4 14 5 31 4 51-2 1-5 0-8-2 3-16 4-33 4-49zM31 58c-2 13-3 27-7 40-3 3-6 4-9 1 5-12 7-29 16-41z"/>
    <path class="ch" d="M40 18c-4 6-5 13-3 20 1 5-1 9-4 12 0-6 0-7-1-12-1-9 2-16 8-20zM43 52c1 15 0 31-4 47-2 1-3 0-5-2 5-14 7-29 9-45z"/>`;
  return k => `<svg class="tp ${k}" viewBox="0 0 96 128" aria-hidden="true">${(k === "greek" ? greek : k === "soon" ? soon : lab)()}</svg>`;
})();
