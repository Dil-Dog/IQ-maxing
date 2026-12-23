/* ABOUT THIS FILE
   The chess pieces of the Lab look: the classic shapes of piece-drawings.js as solid pieces turned on a lathe, in satin graphite
   and porcelain like the big king on Today (components/hero-art/). A part of piece-drawings.js, which lists it.
   Each piece is drawn once, hidden in the page as #pt-wk, #pt-bq ..., and every board shows it with <use>.
     cut(d)   a turned part: round from left to right, a little light on its top, darker toward its foot
     ball(d)  a rounded part, lit from above
     line(d)  a groove between two parts; edge(d) the light caught by a rim that faces up
*/
const PT_MATERIAL = { // round: tones from left to right; ball: from the lit spot outward; ink: outline; foot: how dark a part gets below
  w: { round: ["#D3D3DC", "#F6F6F9", "#FFFFFF", "#FFFFFF", "#F4F4F7", "#D0D0DA", "#B2B2BF", "#D2D2DB"], ball: ["#FFFFFF", "#FDFDFE", "#E3E3EA", "#B0B0BD"], ink: "#26262D", line: "#4C4C57", edge: "#FFFFFF", foot: ["#fff", .5, "#4A4A5C", .2] },
  b: { round: ["#26262B", "#4A4A53", "#8E8E9A", "#5F5F69", "#36363D", "#1E1E23", "#131316", "#3E3E46"], ball: ["#B4B4BF", "#6A6A75", "#2F2F36", "#141417"], ink: "#0B0B0D", line: "#08080A", edge: "#B9B9C4", foot: ["#fff", .16, "#000", .5] },
};
function ptPiece(c, t) {
  const m = PT_MATERIAL[c], part = (d, f) => `<path d="${d}" fill="url(#pt${c}${f})"/><path d="${d}" fill="url(#pt${c}f)"/>`;
  const cut = d => part(d, "r"), ball = d => `<path d="${d}" fill="url(#pt${c}b)"/>`, dot = (x, y, r) => ball(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`);
  const stroke = (d, k, w) => `<path d="${d}" fill="none" stroke="${m[k]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, line = (d, w = .9) => stroke(d, "line", w), edge = (d, w = .7) => stroke(d, "edge", w);
  const base = (d, w = 1.5) => `<path d="${d}" fill="${m.ink}" stroke="${m.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; // the shape itself, a hair larger: a thin outline
  const P = {
    p: () => { const head = "M18.5 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0z", body = "M19.28 15.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03h8.18C28.06 24.84 29 23.03 29 21c0-2.41-1.33-4.5-3.28-5.62z", skirt = "M18.41 26.03c-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47z";
      return base(head + body + skirt) + cut(skirt) + ball(body) + line("M18.6 26.2q3.9 1.1 7.8 0") + edge("M18.4 27.3q4.1 1.2 8.2 0") + line("M11.4 36.4q11.1 1.5 22.2 0", .8) + edge("M11.6 37.2q9 1.3 17 .5", .6) + line("M19.3 15.6q3.2 1.3 6.4 0") + ball(head); },
    r: () => { const foot = "M9 39.2h27v-3.4H9z", step = "M12 35.8v-4h21v4z", slope = "M12.5 31.8l1.5-2.5h17l1.5 2.5z", shaft = "M14 29.3V17h17v12.3z", flare = "M11 14l3 3h17l3-3z", top = "M11 14V9h4v2h5V9h5v2h5V9h4v5z";
      return base(foot + step + slope + shaft + flare + top) + [shaft, flare, top, slope, step, foot].map(cut).join("") + line("M12.4 35.8h20.2M12.6 31.8h19.8M14.2 29.4h16.6M14.2 17h16.6M11.3 14h22.4", .8) + edge("M10 36.6h22M13 32.6h15M14.6 30.1h12M15 17.8h11M11.5 9.4h3M20.5 9.4h4M30.5 9.4h3"); },
    b: () => { const foot = "M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z", stem = "M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2h-15s-.5.5 0 2z", neck = "M17.5 26c0 0-2.5 1.5-2.5 4h15c0-2.5-2.5-4-2.5-4z", hat = "M17.5 26h10c5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5z";
      return base(foot + stem + neck + hat + "M20 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0z") + cut(foot) + cut(stem) + cut(neck) + ball(hat) + line("M17 26.1h11M15 30.1h15", .9) + edge("M16.6 27h9M15.2 30.9h11") + stroke("M22.5 15.4v5.4M19.9 18h5.2", c === "w" ? "ink" : "edge", 1.3) + dot(22.5, 8, 2.5); },
    n: () => { const neck = "M22 10C32.5 11 38.5 18 38 39H15C15 30 25 32.5 23 18z", face = "M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3z";
      return base(neck + face) + `<path d="${neck}" fill="url(#pt${c}n)"/><path d="${neck}" fill="url(#pt${c}f)"/>` + `<path d="M24.1 11.2C31 13 35.6 19 35.2 39h2.6C38.3 18.5 32.8 11.5 24.1 11.2z" fill="${m.edge}" fill-opacity="${c === "w" ? 0 : .62}"/>` + (c === "w" ? line("M25.4 12.4C31.6 14.6 35.3 21 35 38.6", .8) : "") + `<path d="${face}M22 10L24 18" fill="url(#pt${c}h)"/>` + line("M23.9 18.2c.3 2.9-5.5 7.2-7.9 8.8", 1) + edge("M12.8 14.3C10.8 17.2 7.1 23.4 6.8 25.6M14.4 8.3l1.9 2.4h2.5c.4-1 1.2-2 2.2-2.7") + `<path d="M8.3 25.5a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0zM13.2 17.3c.4-1.3 1.5-2.3 2.6-2.2c.2 1.2-.9 2.4-2.6 2.2z" fill="${c === "w" ? m.ink : "#E4E4EA"}"/>`; },
    q: () => { const crown = "M9 26c8.5-1.5 21-1.5 27 0l2.3-12.3L31 25l-.200-13.8-5.3 13.3-3-14.7-3 14.7-5.3-13.3L14 25 6.7 13.7z", b1 = "M9 26c0 2 1.5 2 2.5 4 3.5-1 18.5-1 22 0 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z", b2 = "M11.5 30c1 1.5 1 1 .5 3.5 6-1 15-1 21 0-.5-2.5-.5-2 .5-3.5-3.5-1-18.5-1-22 0z", b3 = "M12 33.5c-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-6-1-15-1-21 0z", B = [[6, 12], [14, 8.7], [22.5, 7.7], [31, 8.7], [39, 12]];
      return base(crown + b1 + b2 + b3 + B.map(([x, y]) => `M${x - 2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0-4 0z`).join("")) + [crown, b3, b2, b1].map(cut).join("") + line("M9.2 26.1c8.3-1.5 20.8-1.5 26.6 0M11.6 30.1c3.5-1 18.3-1 21.8 0M12.1 33.6c6-1 14.8-1 20.8 0") + edge("M9.7 27.1c6-1 14-1.2 19-.8M12.1 31c3.5-.8 11-1 15.5-.7M11.7 34.7c5-.9 10.5-1 15-.7") + B.map(b => dot(...b, 2.1)).join(""); },
    k: () => { const heart = "M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5z", L = "M11.5 30c3-1.6 7-2.3 11-2.3V23.5c-3.5-7.5-13-10.5-16-4-3 6 5 10.5 5 10.5z", R = "M33.5 30c-3-1.6-7-2.3-11-2.3V23.5c3.5-7.5 12.5-10.5 16-4 3 6-5 10.5-5 10.5z", b1 = "M11.5 30c5.5-3 15.5-3 22 0v3.5c-6.5-3-16.5-3-22 0z", b2 = "M11.5 33.5c5.5-3 15.5-3 22 0V37c-6 3.5-16.5 3.5-22 0z", cross = "M22.5 12V6M20 8.2h5";
      return base(heart + L + R + b1 + b2) + stroke(cross, "ink", 3) + stroke(cross, "edge", 1.3) + ball(L) + ball(R) + ball(heart) + cut(b2) + cut(b1) + line("M22.5 27.3v-3.5c-3.3-7.2-11.9-10.2-15.2-5M22.5 23.8c3.3-7.2 11.9-10.2 15.2-5M11.7 30c5.5-2.9 15.3-2.9 21.6 0M11.7 33.5c5.5-2.9 15.3-2.9 21.6 0") + edge("M12.1 31c4.5-2.2 11-2.6 16-1.5M12.1 34.5c4.5-2.2 11-2.6 16-1.5", .85) + edge("M8 22.6C7.3 19.6 9.5 17.3 13 17.4M27 20.6C29.5 18 33.5 16.7 36 18.7", .9); },
  };
  return P[t]();
}
document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${["w", "b"].map(c => {
  const m = PT_MATERIAL[c], stops = (cs, at) => cs.map((k, i) => `<stop offset="${at[i]}" stop-color="${k}"/>`).join(""), f = m.foot;
  return `<linearGradient id="pt${c}r">${stops(m.round, [0, .12, .3, .42, .6, .8, .93, 1])}</linearGradient>
  <radialGradient id="pt${c}b" cx=".5" cy=".5" r=".62" fx=".36" fy=".24">${stops(m.ball, [0, .3, .72, 1])}</radialGradient>
  <linearGradient id="pt${c}f" x2="0" y2="1"><stop stop-color="${f[0]}" stop-opacity="${f[1]}"/><stop offset=".35" stop-color="${f[0]}" stop-opacity="0"/><stop offset=".5" stop-color="${f[2]}" stop-opacity="0"/><stop offset="1" stop-color="${f[2]}" stop-opacity="${f[3]}"/></linearGradient>
  <linearGradient id="pt${c}n" x1="0" y1=".6" x2="1" y2=".4">${stops([5, 4, 2, 3, 4].map(i => m.round[i]), [0, .3, .62, .78, 1])}</linearGradient>
  <linearGradient id="pt${c}h" x1=".5" y1="0" x2=".7" y2="1">${stops([2, 3, 4, 5].map(i => m.round[i]), [0, .3, .65, 1])}</linearGradient>
  ${[..."pnbrqk"].map(t => `<g id="pt-${c}${t}">${ptPiece(c, t)}</g>`).join("")}`; }).join("")}</defs></svg>`);
// every drawing holds both: the classic lines (Greek colors them as stone) and the turned piece (themes/lab/screens/chess-board.css shows one)
for (const k in PSVG) PSVG[k] = `<g class="pcline">${PSVG[k]}</g><use class="pcturn" href="#pt-${k}"/>`;
