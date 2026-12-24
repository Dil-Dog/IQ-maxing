/* ABOUT THIS FILE
   What stands behind the doors of Pairs: six solid objects (ball, cube, pyramid, gem, hexagon, star) in three colors, drawn with the
   same light as Today's big pictures (heroKit in components/hero-art/solids.js). Color is never the only difference: graphite ones are plain, blue ones
   carry white inlays, amber ones have dark windows. Listed by pairs.js. Looks: themes/lab/screens/pairs-door.css.
*/
// a flat-sided solid: faces = lists of [x, y, z], each seen counterclockwise from outside
const CARD_SOLIDS = {
  square: turn => { const s = 52, r = (13 + turn) * Math.PI / 180, c = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]), h = 104; return [...c.map((a, i) => { const b = c[(i + 1) % 4]; return [[...a, 0], [...b, 0], [...b, h], [...a, h]]; }), c.map(p => [...p, h])]; },
  triangle: turn => { const s = 50, r = (24 + turn) * Math.PI / 180, c = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]); return c.map((a, i) => [[...a, 0], [...c[(i + 1) % 4], 0], [0, 0, 126]]); },
  diamond: turn => { const s = 64, r = (20 + turn) * Math.PI / 180, c = [0, 1, 2, 3].map(i => [s * Math.cos(r + i * Math.PI / 2), s * Math.sin(r + i * Math.PI / 2), 76]); return c.flatMap((a, i) => { const b = c[(i + 1) % 4]; return [[a, b, [0, 0, 154]], [b, a, [0, 0, 0]]]; }); },
};
// two that stand upright like a coin, their front toward you
const CARD_PLATES = {
  hexagon: Array.from({ length: 6 }, (_, i) => [66 * Math.cos(i * Math.PI / 3), 66 * Math.sin(i * Math.PI / 3)]),
  star: Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 36 : 74; return [r * Math.cos(a), r * Math.sin(a) - 4]; }),
};
const CARD_FACES = {};
// turn: how far it is turned on its drum, in degrees (0 = as it stands)
function cardFace(kind, c, turn = 0) {
  const key = kind + c + heroFlat + (turn || ""); if (CARD_FACES[key]) return CARD_FACES[key]; // both doors of a pair show the same picture
  const k = heroKit({ yaw: 0, pitch: 24, cx: 80, cy: 138 }), mat = c ? "a" : "g", dark = heroFlat ? "#2A1B06" : "#241704", path = ps => "M" + ps.map(p => k.to(p).join(" ")).join("L") + "Z";
  k.shade(hDisc(kind === "diamond" ? 30 : 58), { x: 3, y: -2 }, { lay: 0, soft: 5, dark: .32 });
  // blue: a raised white inlay. Amber: a dark window whose lower edge catches the light
  const inlay = (d, dy = 2.5) => { if (c) k.add(c === 1 ? `<path d="${d}" fill="#000" opacity=".28" transform="translate(0 ${dy})"/><path d="${d}" fill="#FFF"/>` : `<path d="${d}" fill="#FFF" opacity=".5" transform="translate(0 ${dy - .5})"/><path d="${d}" fill="${dark}"/>`, 6, 0); };
  if (kind === "circle") {
    k.ball(64, mat, { z: 62 });
    if (c) inlay(`M${58 + turn * .5} 66a24 21 -12 1 0 47 -9a24 21 -12 1 0 -47 9Z`, 3);
  } else if (CARD_SOLIDS[kind]) {
    const faces = CARD_SOLIDS[kind](turn); k.sheet(faces, mat, {}, { solid: true, side: c ? .15 : .12 });
    const seen = faces.filter(f => { const s = f.map(k.to); return s.reduce((a, p, i) => { const q = s[(i + 1) % s.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) < 0; });
    seen.forEach(f => {
      k.add(`<path d="${path(f)}" fill="none" stroke="#FFF" stroke-opacity="${c ? .34 : .26}" stroke-width="1.6"/>`, 5, 0);
      const m = [0, 1, 2].map(i => f.reduce((a, p) => a + p[i], 0) / f.length); inlay(path(f.map(p => p.map((v, i) => m[i] + (v - m[i]) * .5))));
    });
  } else {
    const out = CARD_PLATES[kind], at = { rx: 90, rz: 20 + turn, x: -7, z: kind === "star" ? 66 : 58 }, place = heroTurn(at);
    k.block(out, 40, mat, { ...at, y: 20 }, { bevel: 6, top: c ? .22 : .16, side: c ? .06 : .1 });
    inlay(path(out.map(([x, y]) => place([x * .5, y * .5, 40])).map(([x, y, z]) => [x + at.x, y + 20, z + at.z])));
  }
  return CARD_FACES[key] = k.svg("cface c" + c).replace('viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet"', 'viewBox="8 2 144 158"');
}
// a pair is found: the object turns on its drum and comes to rest as it stood. The four-sided ones go half round (which looks like the start again), the
// hexagon, the star and the inlay of a ball swing toward you and back. A plain ball looks the same from every side: nothing to draw
function cardTurn(svg, kind, c, ms = 460) {
  if (kind === "circle" && !c || !FX.ok()) return;
  const t0 = performance.now(), solid = !!CARD_SOLIDS[kind]; let was = 0;
  const step = () => {
    const t = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - t, 2.4);
    const a = t === 1 ? 0 : solid ? Math.round(180 * e / 7.5) * 7.5 % 90 : -Math.round(48 * Math.sin(Math.PI * e) / 6) * 6;
    if (a !== was) { was = a; const m = cardFace(kind, c, a); svg.innerHTML = m.slice(m.indexOf(">") + 1, m.lastIndexOf("</svg>")); }
    if (t < 1 && svg.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
