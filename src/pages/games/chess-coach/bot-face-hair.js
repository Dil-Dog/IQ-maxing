/* ABOUT THIS FILE
   Bot faces: the hair, cut as one solid shape with a lit crown, a few combed lines and a shaded underside.
   Returns what lies behind the head, what lies on it, and the edge that throws the shadow on the brow. Listed by bot-face.js.
*/
function ccFaceHair(L, G, id) {
  const { cx, w, T, B, ey, hy, j } = G, n = x => +x.toFixed(2), fill = `fill="url(#${id}h)"`, s = L.partSide;
  const shine = (d, wd = 1, o = .55) => `<path fill="none" stroke="var(--h0)" stroke-width="${wd}" stroke-linecap="round" opacity="${o}" d="${d}"/>`;
  const deep = (d, o = .5) => `<path fill="none" stroke="var(--h2)" stroke-width=".8" stroke-linecap="round" opacity="${o}" d="${d}"/>`;
  // the outside of a cap of hair, from one ear over the crown to the other; up: how high it stands, out: how wide
  const over = (up, out = .9, low = 1) => `M${n(cx - w - out)} ${n(ey + low)} C${n(cx - w - out - 1.4)} ${n(T + 4)} ${n(cx - w * .7)} ${n(T - up)} ${cx} ${n(T - up)} C${n(cx + w * .7)} ${n(T - up)} ${n(cx + w + out + 1.4)} ${n(T + 4)} ${n(cx + w + out)} ${n(ey + low)}`;
  // the hairline: sideburns, temples, brow
  const line = (h, k = 0) => `L${n(cx + w - 1)} ${n(ey + .6)} C${n(cx + w - 1.6)} ${n(ey - 5)} ${n(cx + w - 2.6)} ${n(h + 2.4)} ${n(cx + w - 5)} ${n(h + k)} C${cx + 3.6} ${n(h - 1.7)} ${cx - 3.6} ${n(h - 1.7)} ${n(cx - w + 5)} ${n(h - k)} C${n(cx - w + 2.6)} ${n(h + 2.4)} ${n(cx - w + 1.6)} ${n(ey - 5)} ${n(cx - w + 1)} ${n(ey + .6)}Z`;
  let back = "", front = "", edge = "";
  const cap = (up, h, k) => { edge = over(up) + line(h, k); front = `<path ${fill} d="${edge}"/>`; };
  if (L.hair === "crop") { cap(2.6, hy, .8 * s); front += shine(`M${n(cx - 7)} ${n(T + 1.6)} Q${cx} ${n(T - 1.6)} ${n(cx + 7)} ${n(T + 1.6)}`, 1.5, .42) + deep(`M${cx - 5} ${n(hy - 1.4)} l.8 -2.4 M${cx} ${n(hy - 1.9)} l.5 -2.6 M${cx + 5} ${n(hy - 1.4)} l0 -2.4`); }
  if (L.hair === "buzz") { edge = over(1, .3, -.6) + line(hy - .6); front = `<path fill="var(--h1)" opacity=".8" d="${edge}"/><path fill="var(--h0)" opacity=".3" d="M${cx - 9} ${n(T + 3.2)} Q${cx} ${n(T - 3)} ${cx + 9} ${n(T + 3.2)} Q${cx} ${n(T + 1)} ${cx - 9} ${n(T + 3.2)}Z"/>`; }
  if (L.hair === "part") { // a side parting, combed up and across
    const p = cx + s * 5.5, a = cx + s * (w + .9), z = cx - s * (w + .9);
    edge = `M${n(a)} ${n(ey + 1)} C${n(a + s * 1)} ${n(T + 5)} ${n(cx + s * w * .8)} ${n(T - 1.4)} ${n(p)} ${n(T - 2)} C${n(cx - s * 1)} ${n(T - 5.4)} ${n(z + s * 1)} ${n(T - 4)} ${n(z - s * 1.2)} ${n(T + 7)} L${n(z)} ${n(ey + 1)} L${n(cx - s * (w - 1))} ${n(ey + .6)} C${n(cx - s * (w - 1.2))} ${n(ey - 4)} ${n(cx - s * (w - 1.6))} ${n(hy + 3)} ${n(cx - s * (w - 4))} ${n(hy + 1.6)} C${n(cx - s * 2)} ${n(hy + .6)} ${n(cx + s * 2.6)} ${n(hy - 1)} ${n(p)} ${n(hy - 3.4)} C${n(cx + s * (w - 4))} ${n(hy - 1)} ${n(cx + s * (w - 1.6))} ${n(hy + 3)} ${n(cx + s * (w - 1))} ${n(ey + .6)}Z`;
    front = `<path ${fill} d="${edge}"/>` + shine(`M${n(cx + s * 3)} ${n(T - .6)} C${n(cx - s * 3)} ${n(T - 2.4)} ${n(cx - s * 9)} ${n(T - 1)} ${n(cx - s * (w - 1.6))} ${n(T + 5.4)}`, 1.5, .5) + deep(`M${n(p)} ${n(hy - 3.6)} L${n(p + s * .6)} ${n(T - .6)} M${n(cx + s * 3)} ${n(hy - 3)} C${n(cx - s * 3)} ${n(T + 1)} ${n(cx - s * 8)} ${n(T + 2.4)} ${n(cx - s * (w - 2.2))} ${n(hy + .6)}`, .6);
  }
  if (L.hair === "tall") { // short sides, a high rounded top
    const x = w - .4; edge = `M${n(cx - w - .5)} ${n(ey)} C${n(cx - w - 1)} ${n(T + 9)} ${n(cx - x - 1.4)} ${n(T + 4)} ${n(cx - x)} ${n(T - 1)} C${n(cx - x + 1)} ${n(T - 7)} ${n(cx + x - 2)} ${n(T - 9.4)} ${n(cx + x)} ${n(T - 2)} C${n(cx + x + 1.6)} ${n(T + 4)} ${n(cx + w + 1)} ${n(T + 9)} ${n(cx + w + .5)} ${n(ey)} ` + line(hy, .8);
    front = `<path ${fill} d="${edge}"/>` + shine(`M${n(cx - 7)} ${n(T - 2.6)} C${n(cx - 3)} ${n(T - 5.6)} ${n(cx + 5)} ${n(T - 6.4)} ${n(cx + 8.4)} ${n(T - 2.8)}`, 1.7, .5) + deep(`M${cx - 6} ${n(hy - 1.6)} Q${cx - 6.6} ${n(T + 2)} ${cx - 4.4} ${n(T - 1)} M${cx} ${n(hy - 2)} Q${cx - .2} ${n(T + 1)} ${cx + 1.6} ${n(T - 2)} M${cx + 6} ${n(hy - 1.6)} Q${cx + 6.6} ${n(T + 2)} ${cx + 7} ${n(T - 1)}`, .6)
      + `<path fill="var(--h2)" opacity=".45" d="M${n(cx - w - .5)} ${n(ey)} C${n(cx - w - 1)} ${n(T + 9)} ${n(cx - x - 1)} ${n(T + 5)} ${n(cx - x)} ${n(T + 2)} L${n(cx - w + 3)} ${n(hy + .8)} L${n(cx - w + 1)} ${n(ey)}Z M${n(cx + w + .5)} ${n(ey)} C${n(cx + w + 1)} ${n(T + 9)} ${n(cx + x + 1)} ${n(T + 5)} ${n(cx + x)} ${n(T + 2)} L${n(cx + w - 3)} ${n(hy + .8)} L${n(cx + w - 1)} ${n(ey)}Z"/>`;
  }
  if (L.hair === "curl") { // a crown of round curls, each lit on top
    const c = (x, y, r) => `<circle fill="var(--h1)" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/><path fill="none" stroke="var(--h0)" stroke-width="1" stroke-linecap="round" opacity=".55" d="M${n(x - r * .55)} ${n(y - r * .4)} A${n(r * .75)} ${n(r * .75)} 0 0 1 ${n(x + r * .55)} ${n(y - r * .4)}"/><path fill="none" stroke="var(--h2)" stroke-width=".8" stroke-linecap="round" opacity=".6" d="M${n(x - r * .7)} ${n(y + r * .5)} A${n(r * .9)} ${n(r * .9)} 0 0 0 ${n(x + r * .7)} ${n(y + r * .5)}"/>`;
    L.curls.forEach((r, i) => { const a = Math.PI * (.93 + i * .114); back += c(cx + Math.cos(a) * (w + 1), T + 12 + Math.sin(a) * 12.4, r * .98); });
    edge = over(.4, .2, -3) + line(hy + .6); front = `<path fill="var(--h1)" d="${edge}"/>` + [[-7.4, 3.6], [-2.6, 2.6], [2.6, 2.6], [7.4, 3.6], [-5, -.6], [0, -1.2], [5, -.6]].map(([x, y], i) => c(cx + x, T + y + .6, 2.9 + (L.curls[i] - 4) * .5)).join("");
  }
  if (L.hair === "bun") { // pulled back tight, a knot on top with its band
    cap(1.5, hy - .8, 0); const bx = cx + L.bunX * .6;
    back = `<circle ${fill} cx="${n(bx)}" cy="${n(T - 3.9)}" r="5.1"/>` + shine(`M${n(bx - 3.2)} ${n(T - 6.6)} A4 4 0 0 1 ${n(bx + 3.2)} ${n(T - 6.6)}`, 1.3, .55) + deep(`M${n(bx - 3.6)} ${n(T - 3.4)} Q${n(bx)} ${n(T - 6)} ${n(bx + 3.8)} ${n(T - 3)}`);
    front += shine(`M${n(cx - 8)} ${n(T + 4)} Q${n(cx - 4)} ${n(T + .4)} ${n(bx)} ${n(T - .4)} Q${n(cx + 4)} ${n(T + .4)} ${n(cx + 8)} ${n(T + 4)}`, .9, .5) + deep(`M${cx - 4.6} ${n(hy - 2)} Q${cx - 3} ${n(T + 1.6)} ${n(bx - 1)} ${n(T)} M${cx + 4.6} ${n(hy - 2)} Q${cx + 3} ${n(T + 1.6)} ${n(bx + 1)} ${n(T)}`)
      + (L.red === "band" ? `<path fill="currentColor" d="M${n(bx - 4.4)} ${n(T - 1.6)} Q${n(bx)} ${n(T - 3.4)} ${n(bx + 4.4)} ${n(T - 1.6)} L${n(bx + 3.8)} ${n(T + .6)} Q${n(bx)} ${n(T - 1)} ${n(bx - 3.8)} ${n(T + .6)}Z"/>` : "");
  }
  const clip = (x, y, r) => L.red === "clip" ? `<rect fill="currentColor" x="${n(x - 2.9)}" y="${n(y - 1)}" width="5.8" height="2" rx="1" transform="rotate(${r} ${n(x)} ${n(y)})"/>` : "";
  if (L.hair === "long") { // two curtains from a parting, falling behind the shoulders
    const p = cx + s * 2.4;
    back = `<path ${fill} d="M${cx} ${n(T - 3)} C${n(cx - w - 1.5)} ${n(T - 3)} ${n(cx - w - 4.4)} ${n(T + 7)} ${n(cx - w - 3.4)} ${n(ey + 6)} C${n(cx - w - 2.8)} ${B} ${n(cx - w - 5)} ${B + 6} ${n(cx - w - 4)} ${B + 15} H${n(cx + w + 4)} C${n(cx + w + 5)} ${B + 6} ${n(cx + w + 2.8)} ${B} ${n(cx + w + 3.4)} ${n(ey + 6)} C${n(cx + w + 4.4)} ${n(T + 7)} ${n(cx + w + 1.5)} ${n(T - 3)} ${cx} ${n(T - 3)}Z"/>`
      + deep(`M${n(cx - w - 1)} ${n(ey + 8)} Q${n(cx - w - .6)} ${B + 4} ${n(cx - w - 1.4)} ${B + 14} M${n(cx + w + 1)} ${n(ey + 8)} Q${n(cx + w + .6)} ${B + 4} ${n(cx + w + 1.4)} ${B + 14}`, .8);
    const side = k => `M${n(p)} ${n(T - 2.7)} C${n(cx + k * w * .95)} ${n(T - 3.4)} ${n(cx + k * (w + 3))} ${n(T + 6)} ${n(cx + k * (w + 2.2))} ${n(ey + 9)} C${n(cx + k * (w + .2))} ${n(ey + 6)} ${n(cx + k * (w - .6))} ${n(ey - 1)} ${n(cx + k * (w - 2.4))} ${n(hy + 3)} C${n(cx + k * (w - 5))} ${n(hy - .4)} ${n(p + k * 2)} ${n(T + 4)} ${n(p)} ${n(T + 1.6)}Z`;
    edge = side(1) + side(-1); front = `<path ${fill} d="${edge}"/>` + shine([1, -1].map(k => `M${n(p + k * 3.4)} ${n(T - .6)} C${n(cx + k * w * .8)} ${n(T + .4)} ${n(cx + k * (w + .6))} ${n(T + 5)} ${n(cx + k * (w + .7))} ${n(T + 9)}`).join(""), 1.4, .5) + deep(`M${n(p)} ${n(T - 2.4)} V${n(T + 1.6)}`, .8) + clip(cx - s * (w - 2.2), hy - .4, s * 58);
  }
  if (L.hair === "bob") { // straight fringe, blunt at the jaw
    const y = B - 4.5;
    back = `<path ${fill} d="M${cx} ${n(T - 3.2)} C${n(cx - w - 2)} ${n(T - 3.2)} ${n(cx - w - 4)} ${n(T + 7)} ${n(cx - w - 3.6)} ${n(ey + 4)} L${n(cx - w - 4.2)} ${n(y + 1.6)} Q${n(cx - w)} ${n(y + 2.6)} ${n(cx - j + 1)} ${n(y - .6)} H${n(cx + j - 1)} Q${n(cx + w)} ${n(y + 2.6)} ${n(cx + w + 4.2)} ${n(y + 1.6)} L${n(cx + w + 3.6)} ${n(ey + 4)} C${n(cx + w + 4)} ${n(T + 7)} ${n(cx + w + 2)} ${n(T - 3.2)} ${cx} ${n(T - 3.2)}Z"/>`;
    const lock = k => `C${n(cx + k * (w + 1))} ${n(ey + 6)} ${n(cx + k * (w - .4))} ${n(ey)} ${n(cx + k * (w - 1.8))} ${n(hy + 3.4)}`;
    edge = `M${n(cx - w + 1)} ${n(y - .2)} Q${n(cx - w - 1)} ${n(y + 2.4)} ${n(cx - w - 4.4)} ${n(y + 1.6)} L${n(cx - w - 3.7)} ${n(ey + 3)} C${n(cx - w - 3.8)} ${n(T + 6)} ${n(cx - w)} ${n(T - 3.4)} ${cx} ${n(T - 3.4)} C${n(cx + w)} ${n(T - 3.4)} ${n(cx + w + 3.8)} ${n(T + 6)} ${n(cx + w + 3.7)} ${n(ey + 3)} L${n(cx + w + 4.4)} ${n(y + 1.6)} Q${n(cx + w + 1)} ${n(y + 2.4)} ${n(cx + w - 1)} ${n(y - .2)} ${lock(1)} Q${cx + 2} ${n(hy + 4.8)} ${n(cx - 5 * s)} ${n(hy + 2.8)} L${n(cx - w + 1.8)} ${n(hy + 3.4)} C${n(cx - w + .4)} ${n(ey)} ${n(cx - w - 1)} ${n(ey + 6)} ${n(cx - w + 1)} ${n(y - .2)}Z`;
    front = `<path ${fill} d="${edge}"/>` + shine(`M${n(cx - w - 1)} ${n(T + 7.6)} C${n(cx - 8)} ${n(T + .6)} ${n(cx + 8)} ${n(T + .6)} ${n(cx + w + 1)} ${n(T + 7.6)}`, 1.6, .45) + deep(`M${n(cx - 6)} ${n(hy + 2)} l.6 -4 M${cx} ${n(hy + 2.4)} v-4 M${n(cx + 6)} ${n(hy + 2)} l-.6 -4`, .6) + clip(cx + s * (w - .6), hy + .6, s * 64);
  }
  if (L.hair === "bald") { const side = k => `M${n(cx + k * (w + .7))} ${n(ey + 1.6)} C${n(cx + k * (w + 1.8))} ${n(ey - 5)} ${n(cx + k * (w + .8))} ${n(hy + 3)} ${n(cx + k * (w - 1))} ${n(hy + .6)} C${n(cx + k * (w - 1.6))} ${n(hy + 4)} ${n(cx + k * (w - 1))} ${n(ey - 3)} ${n(cx + k * (w - 1.2))} ${n(ey + 1)}Z`; front = `<path fill="var(--h1)" d="${side(1)}${side(-1)}"/>` + deep(`M${n(cx - w - .4)} ${n(ey)} V${n(ey - 5)} M${n(cx + w + .4)} ${n(ey)} V${n(ey - 5)}`); }
  return { back, front, edge };
}
