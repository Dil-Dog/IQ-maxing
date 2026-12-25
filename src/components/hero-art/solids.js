/* ABOUT THIS FILE
   The drawing set behind the big game pictures (hero-art.js lists it): a tiny camera and lamp that turn solid shapes into SVG.
   Space: x to the right, y away from you, z up. Three materials: "g" graphite (the statue's), "w" white, "a" the player's accent color.
     heroKit(camera)  starts a picture; camera = yaw, pitch, zoom, and slant: fronts stay level and square while the depth runs off to one side (steps, the podium); its tools add solids, and parts() sorts them back to front and svg() writes the picture
     .block(outline, h, mat, place)  a flat outline given height h, with a small bevel that catches the light; place = {x,y,z, rx,ry,rz}
     .turned(profile, mat, place)    a shape turned on a lathe (chess king, ink bottle), profile = [[radius, height], ...]
     .ball(r, mat, place), .shade(outline, place)  a ball; a soft shadow lying at height z
     .mark(html, place, mat)  flat artwork (letters, signs) printed on a surface, 1 unit = 1 unit, y down as on paper
   Order: an item's lay (0, 1, 2 ...) goes first, then its distance from you.
*/
const hv = { dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); } };
const HERO_RAMP = { // dark to light, the tones a surface can take
  g: [[9, 9, 12], [27, 27, 32], [52, 52, 59], [86, 86, 95], [136, 136, 147], [222, 222, 229]],
  w: [[122, 122, 135], [160, 160, 172], [199, 199, 208], [229, 229, 234], [246, 246, 248], [255, 255, 255]],
};
// the Greek look: slate and marble cut flat, each face one plain tone (themes/greek/hero-stone.js switches it on)
const HERO_STONE = {
  g: [[20, 29, 38], [33, 45, 57], [51, 66, 81], [76, 95, 113], [112, 133, 152], [150, 168, 184]],
  w: [[147, 134, 111], [184, 171, 146], [214, 203, 181], [234, 226, 209], [247, 242, 232], [255, 252, 245]],
};
let heroFlat = false;
const heroStops = st => heroFlat ? st.flatMap(([o, c], i) => i ? [[o, st[i - 1][1]], [o, c]] : [[o, c]]) : st; // steps, not a blend
function heroTone(mat, t) {
  t = Math.max(0, Math.min(1, t));
  if (heroFlat) t = Math.round(t * 5) / 5;
  if (mat === "a") return t < .62 ? `color-mix(in srgb,var(--hero-acc),#000 ${Math.round((.62 - t) * 105)}%)` : `color-mix(in srgb,var(--hero-acc),#fff ${Math.round((t - .62) * 110)}%)`;
  const r = (heroFlat ? HERO_STONE : HERO_RAMP)[mat], i = Math.min(r.length - 2, Math.floor(t * (r.length - 1))), f = t * (r.length - 1) - i;
  return `rgb(${r[i].map((c, k) => Math.round(c + (r[i + 1][k] - c) * f)).join()})`;
}
// a blend without the stops its neighbors already make (less than 4 of 255 apart): the same picture with far fewer parts. tones = [[offset, tone], ...]
function heroSlim(mat, tones) {
  const col = tones.map(([, t]) => mat === "a" ? [Math.min(t, .62) * 200, Math.max(0, t - .62) * 200] : heroTone(mat, t).match(/\d+/g).map(Number)), keep = new Set([0, tones.length - 1]);
  const cut = (a, b) => { let far = 4, at = 0; for (let i = a + 1; i < b; i++) { const f = (tones[i][0] - tones[a][0]) / (tones[b][0] - tones[a][0] || 1), d = Math.max(...col[i].map((c, k) => Math.abs(c - col[a][k] - (col[b][k] - col[a][k]) * f))); if (d >= far) { far = d; at = i; } } if (at) { keep.add(at); cut(a, at); cut(at, b); } };
  if (!heroFlat) cut(0, tones.length - 1);
  return tones.filter((_, i) => heroFlat || keep.has(i)).map(([o, t]) => [o, heroTone(mat, t)]);
}
function heroTurn({ rx = 0, ry = 0, rz = 0 } = {}) { // turn round x, then y, then z (degrees)
  const [a, b, c] = [rx, ry, rz].map(d => d * Math.PI / 180), s = Math.sin, k = Math.cos;
  return ([x, y, z]) => { [y, z] = [y * k(a) - z * s(a), y * s(a) + z * k(a)]; [x, z] = [x * k(b) + z * s(b), -x * s(b) + z * k(b)]; return [x * k(c) - y * s(c), x * s(c) + y * k(c), z]; };
}
/* outlines, counterclockwise */
const hBox = (w, d = w, r = 0, n = 7) => {
  if (!r) return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  return [[w / 2 - r, d / 2 - r, 0], [r - w / 2, d / 2 - r, 90], [r - w / 2, r - d / 2, 180], [w / 2 - r, r - d / 2, 270]].flatMap(([x, y, a]) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + 90 * i / n) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }));
};
const hDisc = (r, n = 40) => Array.from({ length: n }, (_, i) => [r * Math.cos(i * 2 * Math.PI / n), r * Math.sin(i * 2 * Math.PI / n)]);
const hInset = (o, b) => o.map((p, i) => { // every edge moved in by b
  const q = o[(i + o.length - 1) % o.length], n = o[(i + 1) % o.length], e = (a, c) => hv.norm([a[1] - c[1], c[0] - a[0], 0]), u = e(q, p), v = e(p, n), k = b / Math.max(.3, 1 + u[0] * v[0] + u[1] * v[1]);
  return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
});
let heroCount = 0;
function heroKit({ yaw = 0, pitch = 40, cx = 120, cy = 100, zoom = 1, slant = 0 }) {
  const id = "ha" + ++heroCount, Y = yaw * Math.PI / 180, P = pitch * Math.PI / 180, sY = Math.sin(Y), cY = Math.cos(Y), sP = Math.sin(P), cP = Math.cos(P);
  const items = [], defs = [], same = {}, n2 = x => +x.toFixed(2);
  const eye = slant ? hv.norm([slant, -cP, sP]) : [0, -cP, sP], lamp = hv.norm([-.42, -.34, .86]), box = hv.norm([-.5, .1, .86]), rim = hv.norm([.9, .2, .38]);
  const spin = ([x, y, z]) => [x * cY + y * sY, -x * sY + y * cY, z]; // into the camera's own left, away, up
  const to = p => { const [u, v, z] = spin(p); return [n2(cx + (u + v * slant) * zoom), n2(cy - (v * sP + z * cP) * zoom)]; };
  const near = p => { const [u, v, z] = spin(p); return z * sP - v * cP + u * slant; };
  // how much light a surface sends to the eye: lamp from above, plus its soft reflection
  const lit = (n, mat) => {
    if (heroFlat) return (mat === "w" ? .18 : .2) + (mat === "w" ? .8 : .5) * Math.max(0, hv.dot(n, lamp)); // no gloss: a lit side and a shaded side, like the painted scenery
    const e = hv.dot(n, eye), R = n.map((c, i) => 2 * e * c - eye[i]), d = Math.max(0, hv.dot(n, lamp)), g = Math.pow(Math.max(0, hv.dot(R, box)), 9), r = Math.pow(Math.max(0, hv.dot(R, rim)), 8);
    return mat === "g" ? .17 + .36 * d + .6 * g + .4 * r : mat === "w" ? .16 + .74 * d + .2 * g + .1 * r : .24 + .43 * d + .16 * g + .08 * r;
  };
  const add = (html, lay, dist) => items.push({ html, lay, dist });
  const grad = (stops, xy) => { const in1 = `${xy}>${heroStops(stops).map(([o, c]) => `<stop offset="${n2(o)}" style="stop-color:${c}"/>`).join("")}`; if (same[in1]) return same[in1]; const k = id + "g" + defs.length; defs.push(`<linearGradient id="${k}" ${in1}</linearGradient>`); return same[in1] = `url(#${k})`; };
  const placed = (at = {}) => { const turn = heroTurn(at), o = [at.x || 0, at.y || 0, at.z || 0]; return { p: q => turn(q).map((c, i) => c + o[i]), n: q => spin(turn(q)) }; };
  const poly = ps => "M" + ps.map(p => to(p).join(" ")).join("L") + "Z";
  const kit = {
    to, add,
    block(out, h, mat, at = {}, { bevel = 1.4, lay = 3, bias = 0, top = 0, side = 0 } = {}) {
      const { p, n } = placed(at), b = Math.min(bevel, h / 2), inn = hInset(out, b), faces = [];
      out.forEach((a, i) => {
        const j = (i + 1) % out.length, c = out[j], e = hv.norm([c[1] - a[1], a[0] - c[0], 0]);
        const q = [[...a, 0], [...c, 0], [...c, h - b], [...a, h - b]], k = [[...a, h - b], [...c, h - b], [...inn[j], h], [...inn[i], h]], s = n(e), m = n(hv.norm([e[0], e[1], 1]));
        if (hv.dot(s, eye) > .001) faces.push([near(p(q[0])) + near(p(q[1])), q.map(p), lit(s, mat) + side]);
        if (hv.dot(m, eye) > .001) faces.push([1e4, k.map(p), lit(m, mat) + (mat === "a" ? .2 : .1)]);
      });
      let html = "", last = null, d = "";
      const flush = () => { if (d) html += `<path d="${d}" style="fill:${last};stroke:${last}"/>`; d = ""; };
      faces.sort((x, y) => x[0] - y[0]).forEach(([, q, t]) => { const c = heroTone(mat, Math.round(t * 40) / 40); if (c !== last) { flush(); last = c; } d += poly(q); });
      flush();
      const up = n([0, 0, 1]), dn = hv.dot(up, eye) < 0, cap = (dn ? out.map(q => [...q, 0]) : inn.map(q => [...q, h])).map(p), t = lit(dn ? up.map(c => -c) : up, mat) + top, xs = cap.map(to);
      // a flat face is never one even tone: it is lightest where it is farthest up
      const lo = xs.reduce((a, c) => c[1] - c[0] * .5 < a[1] - a[0] * .5 ? c : a), hi = xs.reduce((a, c) => c[1] - c[0] * .5 > a[1] - a[0] * .5 ? c : a), g = heroFlat ? 0 : mat === "g" ? .11 : .05;
      html += `<path d="${poly(cap)}" fill="${grad([[0, heroTone(mat, t + g)], [.55, heroTone(mat, t)], [1, heroTone(mat, t - g)]], `gradientUnits="userSpaceOnUse" x1="${lo[0]}" y1="${lo[1]}" x2="${hi[0]}" y2="${hi[1]}"`)}" stroke="none"/>`;
      const mid = p([out.reduce((a, q) => a + q[0], 0) / out.length, out.reduce((a, q) => a + q[1], 0) / out.length, 0]);
      add(html, lay, near(mid) + bias);
      return kit;
    },
    turned(prof, mat, at = {}, { lay = 3, bias = 0 } = {}) {
      const { x = 0, y = 0, z = 0 } = at; let html = "";
      const ell = (r, h) => { const [X, V] = to([x, y, z + h]), a = r * zoom; return [X, V, a, a * sP]; }, ring = ([X, V, a, b]) => `M${n2(X - a)} ${V}a${n2(a)} ${n2(b)} 0 1 1 ${n2(a * 2)} 0a${n2(a)} ${n2(b)} 0 1 1 ${n2(-a * 2)} 0Z`;
      for (let i = 1; i < prof.length; i++) {
        const [r0, z0] = prof[i - 1], [r1, z1] = prof[i], m = hv.norm([z1 - z0, r0 - r1, 0]), A = ell(r0, z0), B = ell(r1, z1);
        if (m[1] < -.999) continue;
        const stops = heroSlim(mat, Array.from({ length: 13 }, (_, k) => { const f = (k / 12 * 180 - 90) * Math.PI / 180; return [(Math.sin(f) + 1) / 2, lit([Math.sin(f) * m[0], -Math.cos(f) * m[0], m[1]], mat)]; }));
        const X = A[0], w = Math.max(A[2], B[2]) || 1, d = ring(A) + ring(B) + `M${n2(X - A[2])} ${A[1]}L${n2(X - B[2])} ${B[1]}L${n2(X + B[2])} ${B[1]}L${n2(X + A[2])} ${A[1]}Z`;
        html += `<path d="${d}" fill="${grad(stops, `gradientUnits="userSpaceOnUse" x1="${n2(X - w)}" y1="0" x2="${n2(X + w)}" y2="0"`)}" fill-rule="nonzero" stroke="none"/>`;
      }
      add(html, lay, near([x, y, z]) + bias); return kit;
    },
    // a thin skin made of flat pieces (a drum, a crown): quads = [[corner, corner, ...], ...], seen from both sides unless solid
    sheet(quads, mat, at = {}, { lay = 3, bias = 0, side = 0, solid } = {}) {
      const { p } = placed(at); let html = "";
      quads.map(q => { q = q.map(p); const [a, b, c] = q.map(spin), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); let m = hv.norm([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]); const back = hv.dot(m, eye) < 0; if (back) m = m.map(v => -v); return back && solid ? null : [q.reduce((s, v) => s + near(v), 0) / q.length, q, lit(m, mat) + side - (back ? .12 : 0)]; })
        .filter(Boolean).sort((a, b) => a[0] - b[0]).forEach(([, q, t]) => { const c = heroTone(mat, t); html += `<path d="${poly(q)}" style="fill:${c};stroke:${c}"/>`; });
      add(html, lay, near(p([0, 0, 0])) + bias); return kit;
    },
    ball(r, mat, at, { lay = 3, bias = 0 } = {}) {
      const c = [at.x || 0, at.y || 0, at.z || 0], [X, V] = to(c), k = id + "g" + defs.length, h = .55 * sP + .12, t = heroFlat ? mat === "g" ? [.6, .6, .6, .4, .4, .4] : [.8, .8, .8, .6, .6, .6] : mat === "g" ? [.92, .62, .36, .16, .07, .26] : mat === "w" ? [1, .97, .84, .52, .3, .44] : [.86, .72, .6, .38, .22, .34];
      defs.push(`<radialGradient id="${k}" gradientUnits="userSpaceOnUse" cx="${n2(X)}" cy="${n2(V)}" r="${n2(r * zoom)}" fx="${n2(X - r * zoom * .3)}" fy="${n2(V - r * zoom * (.75 - h * .35))}">${heroStops([0, .16, .42, .74, .93, 1].map((o, i) => [o, heroTone(mat, t[i])])).map(([o, c]) => `<stop offset="${o}" style="stop-color:${c}"/>`).join("")}</radialGradient>`);
      add(`<circle cx="${X}" cy="${V}" r="${n2(r * zoom)}" fill="url(#${k})" stroke="none"/>`, lay, near(c) + bias); return kit;
    },
    // place.z is the surface it falls on; soft = blur, dark = strength
    shade(out, at, { lay = 2, soft = 3, dark = .5 } = {}) {
      const { p } = placed(at), k = id + "b" + soft; if (!defs.some(d => d.includes(`"${k}"`))) defs.push(`<filter id="${k}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${soft}"/></filter>`);
      items.push({ lay, dist: -1e3, soft: k, html: `<path d="${poly(out.map(q => p([...q, 0])))}" fill="#000" fill-opacity="${heroFlat ? dark * .5 : dark}" stroke="none"/>` }); return kit;
    },
    mark(html, at, mat = "k", { lay = 3, bias = 1 } = {}) {
      const { p, n } = placed(at); if (hv.dot(n([0, 0, 1]), eye) <= 0) return kit;
      const o = p([0, 0, 0]), a = to(o), b = to(p([10, 0, 0])), c = to(p([0, -10, 0])), f = mat === "k" ? heroFlat ? "#1F2A36" : "#141417" : mat === "a" ? "var(--hero-acc)" : mat === "l" ? "#F4F4F6" : mat;
      add(`<g transform="matrix(${[b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]].map(v => (v / 10).toFixed(4)).join(" ")} ${a.join(" ")})" fill="${f}" color="${f}" stroke="none">${html}</g>`, lay, near(o) + bias); return kit;
    },
    parts: () => ({ items: items.sort((a, b) => a.lay - b.lay || a.dist - b.dist), defs }),
    svg(cls = "") {
      kit.parts();
      // shadows on one surface are blurred together
      let html = "", soft = null; items.forEach(i => { if (i.soft !== soft) { html += (soft ? "</g>" : "") + (i.soft ? heroFlat ? "<g>" : `<g filter="url(#${i.soft})">` : ""); soft = i.soft; } html += i.html; }); if (soft) html += "</g>";
      return `<svg class="hart ${cls}" viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet" stroke-width=".5" stroke-linejoin="round" aria-hidden="true"><defs>${defs.join("")}</defs>${html}</svg>`;
    },
  };
  return kit;
}
/* letters and signs for .mark(), centered on 0,0 */
const hWord = (t, size, wide = 125) => `<text text-anchor="middle" y="${size * .352}" style="font:900 ${size}px var(--f-wide);font-variation-settings:'wdth' ${wide};letter-spacing:-.02em">${t}</text>`;
