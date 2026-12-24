/* ABOUT THIS FILE
   The podium itself, one solid object drawn with the camera and lamp of the big game pictures (components/hero-art/solids.js): three steps on a plinth,
   level at the foot, seen a little from the right and above, so every step shows its front, its side and its top. Yours is the accent one. A part of podium.js.
     podiumArt(steps)  steps, best first = [{ h, n, me, low, bare }]: h = height, n = the number cut into the front, low = nobody there yet, bare = nobody at all.
                       Gives { svg, at }: at[i] = where a player stands, in % of the picture (x from the left, y from the bottom), and m = how the front of that
                       step lies in the picture (a CSS matrix), px = its height; Greek hangs its wreaths there. gl, gr = the foot of the height mark on each side of the first step (podiumGap in podium.js): [x, y] in %
*/
  const PD_W = 106, PD_D = 84, PD_X = [0, -1, 1]; // a step's width and depth; first in the middle, second left, third right
  let pdN = 0;
  // (Greek: marble steps, a little higher, room for the wreaths on them)
  function podiumArt(steps) {
    if (heroFlat) steps = steps.map(s => ({ ...s, h: s.low ? s.h : s.h * 1.07 }));
    const k = heroKit({ pitch: 17, slant: .26, cx: 200, cy: 200 }), id = "pdg" + ++pdN, pale = heroFlat || steps[0].bare && document.documentElement.dataset.theme !== "dark", // nobody yet: white blocks by day, dark ones by night
       f1 = v => +v.toFixed(1), W = PD_W * 3, base = 13, lip = 11;
    const face = (q, fill, lay, bias) => k.add(`<path d="M${q.map(p => k.to(p).join(" ")).join("L")}Z" fill="${fill}" stroke="none"/>`, lay, bias);
    // floor, plinth, steps from left to right (the right one is nearest)
    k.shade(hBox(W + 34, PD_D + 34, 14), { z: -base, x: 6, y: -6 }, { lay: 0, soft: 7, dark: .5 });
    k.block(hBox(W + 2 * lip, PD_D + 2 * lip, 4), base, pale ? "w" : "g", { z: -base }, { lay: 1, bevel: 2 });
    k.shade(hBox(W + 6, PD_D + 6, 3), { z: .1, x: 3, y: -3 }, { lay: 2, soft: 3, dark: .5 });
    [1, 0, 2].forEach((i, lane) => {
      const s = steps[i], x = PD_X[i] * PD_W, w = PD_W / 2, d = PD_D / 2, h = s.h, b = 2.5, lay = 3 + lane, mat = s.me ? "a" : pale ? "w" : "g", y = -d - .05;
      k.block(hBox(PD_W - .8, PD_D, 2, 2), h, mat, { x }, { lay, bevel: b, top: mat === "g" ? .1 : s.bare && !heroFlat ? -.14 : 0, side: mat === "a" ? .09 : 0 });
      // a face is never one even tone: light falls off toward the foot, and the metal of a top (Greek) lies inside its rim
      // (Greek: flat, like the hill on Progress: one slanting plane on the front, the side in plain shade, and a shadow line under the lid)
      if (heroFlat) { const c = "#000"; face([[x - w * .1, y, 0], [x + w * .5, y, h * .62], [x + w - 1, y, h * .8], [x + w - 1, y, 0]], c + `" fill-opacity=".09`, lay, 2e4); face([[x - w + 1, y, h - b - 3], [x + w - 1, y, h - b - 3], [x + w - 1, y, h - b], [x - w + 1, y, h - b]], c + `" fill-opacity=".16`, lay, 2e4); }
      else {
      face([[x - w + 1, y, 0], [x + w - 1, y, 0], [x + w - 1, y, h - b], [x - w + 1, y, h - b]], `url(#${id}f)`, lay, 2e4);
      face([[x + w, -d + 1, 0], [x + w, d - 1, 0], [x + w, d - 1, h - b], [x + w, -d + 1, h - b]], `url(#${id}s)`, lay, 2e4);
      }
      k.add(`<path class="pdt pdt${s.low || s.bare ? 0 : s.n}" d="M${[[-w + b, -d + b], [w - b, -d + b], [w - b, d - b], [-w + b, d - b]].map(([u, v]) => k.to([x + u, v, h]).join(" ")).join("L")}Z" stroke="none"/>`, lay, 2e4);
      // the taller neighbor's shade on a lower top
      const up = PD_X[i] === 1 ? steps[0] : null; if (up && up.h > h) face([[x - w, -d, h], [x - w, d, h], [x - w + 34, d, h], [x - w + 22, -d, h]], `url(#${id}c)`, lay, 3e4);
      // the number, cut in: dark along its upper edge, a thin light along its lower one
      const size = s.low ? 17 : s.n === 1 ? 76 : s.n === 2 ? 54 : 38, t = hWord(s.n, size), c = `${id}n${i}`;
      k.mark(`<g class="pdnum${s.bare ? " bare" : ""}"><clipPath id="${c}">${t}</clipPath><g class="lo" transform="translate(0 1.300)">${t}</g><g class="cut">${t}</g><g clip-path="url(#${c})"><g class="in" transform="translate(${size * .012} ${size * .035})">${t}</g></g></g>`, { x, y: y - .1, z: (h - b) / 2, rx: 90 }, "l", { lay, bias: 4e4 });
    });
    const P = [], see = p => P.push(k.to(p)), ends = [-W / 2 - lip, W / 2 + lip], deep = [-PD_D / 2 - lip, PD_D / 2 + lip];
    ends.forEach(x => deep.forEach(y => see([x, y, -base]))); steps.forEach((s, i) => [-.5, .5].forEach(u => see([(PD_X[i] + u) * PD_W, PD_D / 2, s.h])));
    const X = P.map(p => p[0]), Y = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y) - 1, y1 = Math.max(...Y) + 9, vw = x1 - x0, vh = y1 - y0;
    const defs = heroFlat ? `<linearGradient id="${id}c"><stop stop-opacity=".22"/><stop offset="1" stop-opacity=".22"/></linearGradient>` : `<linearGradient id="${id}f" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".3"/></linearGradient><linearGradient id="${id}s" x2="1"><stop stop-opacity=".1"/><stop offset="1" stop-opacity=".34"/></linearGradient><linearGradient id="${id}c"><stop stop-opacity=".5"/><stop offset="1" stop-opacity="0"/></linearGradient>`;
    const at = steps.map((s, i) => { const x = PD_X[i] * PD_W, [px, py] = k.to([x, 0, s.h]), o = k.to([x, -PD_D / 2, s.h / 2]), a = k.to([x + 10, -PD_D / 2, s.h / 2]), b = k.to([x, -PD_D / 2, s.h / 2 - 10]);
      return { x: f1((px - x0) / vw * 100), y: f1((y1 - py) / vh * 100), fx: f1((o[0] - px) / vw * 100), fy: f1((o[1] - py) / vw * 100), h: f1(s.h / vw * 100), m: [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]].map(v => (v / 10).toFixed(3)).join() }; });
    // beside the first step, in the plane of the fronts: on the right clear of its shaded side
    const mark = (i, x) => { const q = k.to([x, -PD_D / 2, steps[i].h]), t = k.to([x, -PD_D / 2, steps[0].h]); return [f1((q[0] - x0) / vw * 100), f1((y1 - q[1]) / vh * 100), f1((q[1] - t[1]) / vh * 100)]; };
    return { at, gap: [null, mark(1, -PD_W / 2 - 7), mark(2, PD_W / 2 + 27)], svg: k.svg("podart").replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `viewBox="${f1(x0)} ${f1(y0)} ${f1(vw)} ${f1(vh)}"`).replace("<defs>", "<defs>" + defs) };
  }
