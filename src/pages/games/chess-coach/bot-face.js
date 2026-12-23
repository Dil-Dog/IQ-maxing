/* ABOUT THIS FILE
   Bot faces, part 2: draws a bot's face as a small SVG portrait. ccBotFace(bot) returns the SVG text.
   Every feature (face shape, skin, hair, eyes, glasses, beard, clothes, tilt of the head) is picked by a random number
   generator seeded with the bot's id, so a bot always gets the same face, and a bot added later gets
   one with no extra work. bot-face-looks.js nudges the picks; bot-face.css recolors the face for
   dark mode and the Greek theme (red-figure pottery). Stronger bots lean older and greyer.
*/
let ccFaceN = 0; // makes each clip-path id unique on the page
function ccFaceHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const CC_FACE_SKIN = ["#F2D6C2", "#E6BD9C", "#CF9A74", "#AE7752", "#87593B", "#5F3F2B"];
const CC_FACE_HAIR = ["#1B1B1F", "#3A2A20", "#5E4330", "#8C6440", "#C9A56B", "#7A2E1C"];
const CC_FACE_GREY = ["#B9B9BF", "#D8D8DC", "#8E8E95"];

const CC_FACE_CLOTH = { light: "#FAFAFB", stripe: "#FAFAFB", hood: "#A9ABB6" };
const CC_FACE_WEAR = ["dark", "light", "stripe", "hood", "jacket", "scarf"]; // clothes and pose have their own seeds, so older faces keep their features

// pick every feature. The random numbers are always drawn in the same order, so a hand-picked
// feature (CC_FACE_FIX) never changes the rest of the face.
function ccFaceLook(b) {
  const rnd = ccRkRng(ccFaceHash("p:" + b.id)), R = b.r || 1000, lean = ccFaceLean(b.name);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const weighted = pairs => { let s = 0; pairs.forEach(p => s += p[1]); let x = rnd() * s; for (const p of pairs) if ((x -= p[1]) < 0) return p[0]; return pairs[0][0]; };
  const fix = CC_FACE_FIX[b.id] || {};
  const ageRoll = rnd(), age = fix.age != null ? fix.age : R >= 2000 ? (ageRoll < .55 ? 2 : 1) : R >= 1500 ? (ageRoll < .2 ? 2 : 1) : R < 600 ? 0 : 1;
  const L = {
    skin: pick(CC_FACE_SKIN),
    hairC: age === 2 ? pick(CC_FACE_GREY) : pick(CC_FACE_HAIR),
    shape: pick(["oval", "round", "long", "square"]),
    hair: weighted(lean === "m" ? [["crop", 3], ["part", 3], ["buzz", 2], ["curl", 1.5], ["tall", 1], ["bald", R > 1600 ? 2 : .5]]
      : lean === "f" ? [["long", 3], ["bob", 2.5], ["bun", 2], ["curl", 1.5], ["part", 1.5], ["crop", .8]]
      : [["crop", 2], ["part", 2], ["long", 1.5], ["bun", 1], ["curl", 1.5], ["buzz", 1.2], ["bob", 1.5], ["tall", 1], ["bald", .4]]),
    beard: lean !== "f" && rnd() < (lean === "m" ? .28 : .08),
    stache: lean !== "f" && rnd() < .14,
    glasses: rnd() < (R > 1800 ? .35 : .18),
    glassSq: rnd() < .5, glassRed: rnd() < .5,
    earring: rnd() < .14,
    eyes: pick(["dot", "dot", "dot", "lid", "calm"]),
    brow: (rnd() - .5) * 1.6, browY: rnd(),
    mouth: pick(["smile", "flat", "smirk", "smile", "open"]),
    collar: pick(["crew", "v", "coll", "turtle"]),
    eyeGap: 4.6 + rnd() * .8, fringe: rnd(), partSide: rnd() < .5 ? -1 : 1, bunX: (rnd() - .5) * 6,
    curls: Array.from({ length: 11 }, () => 4 + rnd() * 1.6),
    age,
  };
  Object.assign(L, fix);
  if (!fix.wear) L.wear = CC_FACE_WEAR[ccFaceHash("w:" + b.id) % CC_FACE_WEAR.length];
  const pose = ccFaceHash("t:" + b.id); L.tilt = fix.tilt != null ? fix.tilt : [-6, -3, 0, 4, 7][pose % 5]; L.look = fix.look != null ? fix.look : [-1.6, 0, 1.6][(pose >>> 4) % 3];
  if (L.beard) L.stache = false;
  if (fix.age === 2 && !fix.hairC) L.hairC = CC_FACE_GREY[ccFaceHash(b.id) % 3];
  return L;
}

// the hair, in two layers: behind the head and over the forehead
function ccFaceHair(L, cx, cy, rx, ry) {
  const top = cy - ry, h = `class="fhr" fill="${L.hairC}"`;
  let back = "", front = "";
  const capY = cy - 3 - L.fringe * 3;
  const cap = (op, lift) => `<path ${h} opacity="${op}" d="M${cx - rx - .6} ${capY + 3} C${cx - rx - 1} ${top - 4 - lift} ${cx + rx + 1} ${top - 4 - lift} ${cx + rx + .6} ${capY + 3} C${cx + rx * .5} ${capY - 4} ${cx - rx * .3} ${capY - 3} ${cx - rx - .6} ${capY + 3}Z"/>`;
  if (L.hair === "long") back = `<path ${h} d="M${cx - rx - 3} ${cy - 2} C${cx - rx - 3} ${top - 6} ${cx + rx + 3} ${top - 6} ${cx + rx + 3} ${cy - 2} L${cx + rx + 4} ${cy + 17} Q${cx} ${cy + 21} ${cx - rx - 4} ${cy + 17}Z"/>`;
  if (L.hair === "bob") back = `<path ${h} d="M${cx - rx - 3} ${cy} C${cx - rx - 3} ${top - 6} ${cx + rx + 3} ${top - 6} ${cx + rx + 3} ${cy} L${cx + rx + 3} ${cy + 8} L${cx - rx - 3} ${cy + 8}Z"/>`;
  if (L.hair === "bun") back = `<circle ${h} cx="${cx + L.bunX}" cy="${top - 2}" r="5.5"/>`;
  if (L.hair === "curl") L.curls.forEach((r, i) => { const a = Math.PI * (1.05 + i * .09); back += `<circle ${h} cx="${(cx + Math.cos(a) * (rx + 1.5)).toFixed(1)}" cy="${(cy - 3 + Math.sin(a) * (ry + 1)).toFixed(1)}" r="${r.toFixed(1)}"/>`; });
  if (["crop", "long", "bun", "bob"].includes(L.hair)) front = cap(1, 0);
  if (L.hair === "curl") front = cap(1, 1);
  if (L.hair === "buzz") front = cap(.55, -1);
  if (L.hair === "part") { const s = L.partSide; front = `<path ${h} d="M${cx - rx - .6} ${cy + 1} C${cx - rx - 1} ${top - 5} ${cx + rx + 1} ${top - 5} ${cx + rx + .6} ${cy + 1} C${cx + s * rx * .9} ${top + 4} ${cx + s * 3} ${top + 6} ${cx - s * 2} ${top + 2} C${cx - s * rx * .7} ${top + 6} ${cx - s * rx} ${cy - 4} ${cx - rx - .6} ${cy + 1}Z"/>`; }
  if (L.hair === "tall") front = `<path ${h} d="M${cx - rx} ${cy - 2} C${cx - rx - 1} ${top - 12} ${cx + rx + 1} ${top - 12} ${cx + rx} ${cy - 2} C${cx + 4} ${top + 2} ${cx - 4} ${top + 2} ${cx - rx} ${cy - 2}Z"/>`;
  if (L.hair === "bald") front = `<path ${h} d="M${cx - rx - .3} ${cy + 2} Q${cx - rx - 1} ${cy - 6} ${cx - rx + 3} ${cy - 9} L${cx - rx + 2} ${cy + 2}Z M${cx + rx + .3} ${cy + 2} Q${cx + rx + 1} ${cy - 6} ${cx + rx - 3} ${cy - 9} L${cx + rx - 2} ${cy + 2}Z"/>`;
  return [back, front];
}

// eyes, brows, glasses, nose, mouth, beard
function ccFaceFeatures(L, cx, cy, rx, ry) {
  const ey = cy + 1, ex = L.eyeGap, ink = `class="fik"`, line = `${ink} fill="none" stroke="#17171B" stroke-width="1.2" stroke-linecap="round"`;
  const eye = x => L.eyes === "dot" ? `<circle class="fik" fill="#17171B" cx="${x}" cy="${ey}" r="1.35"/>`
    : L.eyes === "lid" ? `<path ${line} d="M${x - 1.8} ${ey} Q${x} ${ey - 1.6} ${x + 1.8} ${ey}"/><circle class="fik" fill="#17171B" cx="${x}" cy="${ey + .3}" r=".9"/>`
    : `<path ${line} d="M${x - 1.8} ${ey} Q${x} ${ey + 1.4} ${x + 1.8} ${ey}"/>`;
  const by = ey - 4 - L.browY, bt = L.brow;
  let s = `<path ${line} opacity=".8" d="M${cx - ex - 2} ${by + bt} L${cx - ex + 2} ${by - bt}M${cx + ex - 2} ${by - bt} L${cx + ex + 2} ${by + bt}"/>` + eye(cx - ex) + eye(cx + ex);
  if (L.glasses) {
    const g = `fill="none" stroke-width="1.15" ${L.glassRed ? `class="fac" stroke="currentColor"` : `class="fik" stroke="#17171B"`}`;
    s += L.glassSq
      ? `<g ${g}><rect x="${cx - ex - 3}" y="${ey - 2.6}" width="6" height="5" rx="1.4"/><rect x="${cx + ex - 3}" y="${ey - 2.6}" width="6" height="5" rx="1.4"/><path d="M${cx - ex + 3} ${ey - .8} Q${cx} ${ey - 2} ${cx + ex - 3} ${ey - .8}"/></g>`
      : `<g ${g}><circle cx="${cx - ex}" cy="${ey}" r="3.2"/><circle cx="${cx + ex}" cy="${ey}" r="3.2"/><path d="M${cx - ex + 3.2} ${ey - .6} Q${cx} ${ey - 2} ${cx + ex - 3.2} ${ey - .6}"/></g>`;
  }
  s += `<path class="fsd" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" d="M${cx + .3} ${ey + 1.5} L${cx - 1.2} ${ey + 5.5} L${cx + .8} ${ey + 5.8}"/>`;
  const my = ey + 9 + (ry - 13) * .4;
  if (L.beard) s += `<path class="fhr" fill="${L.hairC}" d="M${cx - rx + .3} ${ey + 5.5} Q${cx - rx + 1} ${cy + ry + 3} ${cx} ${cy + ry + 3} Q${cx + rx - 1} ${cy + ry + 3} ${cx + rx - .3} ${ey + 5.5} L${cx + rx - 2.5} ${ey + 6} Q${cx + 4} ${my - 2.6} ${cx} ${my - 2.2} Q${cx - 4} ${my - 2.6} ${cx - rx + 2.5} ${ey + 6}Z"/>`;
  if (L.stache) s += `<path class="fhr" fill="${L.hairC}" stroke="${L.hairC}" stroke-width="1.2" stroke-linejoin="round" d="M${cx - 4} ${my - 1} Q${cx} ${my - 3.6} ${cx + 4} ${my - 1} Q${cx} ${my - 2} ${cx - 4} ${my - 1}Z"/>`;
  s += L.mouth === "smile" ? `<path ${line} d="M${cx - 3} ${my - .5} Q${cx} ${my + 2} ${cx + 3} ${my - .5}"/>`
    : L.mouth === "flat" ? `<path ${line} d="M${cx - 2.5} ${my} H${cx + 2.5}"/>`
    : L.mouth === "smirk" ? `<path ${line} d="M${cx - 2.5} ${my} Q${cx + 1} ${my + .6} ${cx + 3} ${my - 1.2}"/>`
    : `<ellipse class="fik" fill="#17171B" cx="${cx}" cy="${my}" rx="1.6" ry="1.1"/>`;
  if (L.age === 2) s += `<path class="fsd" stroke="rgba(0,0,0,.18)" stroke-width=".9" stroke-linecap="round" d="M${cx - ex - 3.5} ${ey + 2.5} l-1.2 .8M${cx + ex + 3.5} ${ey + 2.5} l1.2 .8"/>`;
  return s;
}

// shoulders, collar and neck
function ccFaceBody(L, cx, cy, ry) {
  const sy = cy + ry + 3, sk = `class="fsk" fill="${L.skin}"`, body = `M6 66 C7 ${sy + 6} 16 ${sy} ${cx - 6} ${sy} H${cx + 6} C48 ${sy} 57 ${sy + 6} 58 66Z`;
  let s = `<path ${sk} d="M${cx - 4.5} ${cy + ry - 4} V${cy + ry + 6} H${cx + 4.5} V${cy + ry - 4}Z"/>`
    + `<path class="fsd" fill="rgba(0,0,0,.18)" d="M${cx - 4.5} ${cy + ry - 1} Q${cx} ${cy + ry + 3} ${cx + 4.5} ${cy + ry - 1} V${cy + ry + 1} Q${cx} ${cy + ry + 4} ${cx - 4.5} ${cy + ry + 1}Z"/>`
    + (L.wear === "hood" ? `<path class="fsh fwl" fill="#8E8F9A" d="M${cx - 15} ${sy + 7} Q${cx - 14} ${sy - 9} ${cx} ${sy - 8} Q${cx + 14} ${sy - 9} ${cx + 15} ${sy + 7}Z"/><path ${sk} d="M${cx - 4.5} ${cy + ry - 6} H${cx + 4.5} V${sy + 3} H${cx - 4.5}Z"/>` : "")
    + `<path class="fsh${L.wear === "light" || L.wear === "stripe" ? " fwl" : L.wear === "hood" ? " fwm" : ""}" fill="${CC_FACE_CLOTH[L.wear] || "#2A2A30"}" d="${body}"/>`;
  if (L.wear === "stripe") s += [5, 10, 15].map(d => `<path class="fst" fill="none" stroke="#2A2A30" stroke-width="2.2" d="M${11 - d * .3} ${sy + d} Q${cx} ${sy + d + 4} ${53 + d * .3} ${sy + d}"/>`).join("");
  if (L.wear === "hood") return s + `<path class="fst" fill="none" stroke="#F4F4F6" stroke-width="1.3" stroke-linecap="round" d="M${cx - 4} ${sy + 3} v7 M${cx + 4} ${sy + 3} v7"/>`;
  if (L.wear === "jacket") return s + `<path class="fcl" fill="#F4F4F5" d="M${cx - 6} ${sy} L${cx} ${sy + 15} L${cx + 6} ${sy}Z"/><path class="fac" fill="currentColor" d="M${cx - 1.6} ${sy + 2.5} h3.2 l1 12 h-5.2z"/><path class="fcl2" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1" d="M${cx - 6} ${sy} L${cx - 9} ${sy + 5} L${cx} ${sy + 15} L${cx + 9} ${sy + 5} L${cx + 6} ${sy}"/>`;
  if (L.wear === "scarf") return s + `<path class="fac" fill="currentColor" d="M${cx - 9} ${sy - 3} Q${cx} ${sy + 4} ${cx + 9} ${sy - 3} L${cx + 10} ${sy + 3} Q${cx} ${sy + 10} ${cx - 10} ${sy + 3}Z M${cx + 3} ${sy + 5} l7 0 l2 14 h-8z"/>`;
  if (L.collar === "v") s += `<path ${sk} d="M${cx - 5.5} ${sy} L${cx} ${sy + 7} L${cx + 5.5} ${sy}Z"/>`;
  if (L.collar === "turtle") s += `<rect class="fsh fsh2" fill="#2A2A30" stroke="rgba(255,255,255,.12)" stroke-width=".8" x="${cx - 6}" y="${sy - 3}" width="12" height="5" rx="2"/>`;
  if (L.collar === "coll") s += `<path class="fcl" fill="#F4F4F5" d="M${cx - 6} ${sy} L${cx - 1} ${sy + 5} L${cx - 3} ${sy + 7}Z M${cx + 6} ${sy} L${cx + 1} ${sy + 5} L${cx + 3} ${sy + 7}Z"/>`;
  if (L.collar === "crew") s += `<path class="fcl2" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1" d="M${cx - 6} ${sy} Q${cx} ${sy + 4} ${cx + 6} ${sy}"/>`;
  return s + `<path class="fgk" fill="none" stroke="#16100C" stroke-width="1" stroke-dasharray="2 2" d="M10 62 Q${cx} 56 54 62"/>`;
}

// Mirror plays at your own rating, so it is an empty hand mirror: plain glass, so it looks like nobody in particular
function ccMirrorFace(id, clip) {
  const lin = (k, x2, y2, st) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  return `<svg class="bface mirror" viewBox="0 0 64 64">${clip}<defs>${lin("g", .55, 1, [[0, "#FDFDFE"], [.38, "#DDDFE6"], [.62, "#B7BAC6"], [1, "#8B8E9C"]])}${lin("r", .3, 1, [[0, "#8A8A96"], [.18, "#4A4A54"], [.6, "#26262C"], [1, "#3C3C45"]])}${lin("h", 1, 0, [[0, "#26262C"], [.3, "#83838F"], [.55, "#3A3A43"], [1, "#17171B"]])}${lin("s", 0, 1, [[0, "rgba(20,20,34,.5)"], [.3, "rgba(20,20,34,0)"]])}<clipPath id="${id}m"><ellipse cx="32" cy="28" rx="17.5" ry="21"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect class="fbg" fill="#E4E4E8" width="64" height="64"/><path class="fmh" fill="url(#${id}h)" d="M29 50h6l1.3 16h-8.6z"/><ellipse class="fmh" fill="url(#${id}r)" cx="32" cy="28" rx="20.3" ry="23.8"/><path class="fmh" fill="url(#${id}h)" d="M27.5 50.3q4.5 2.3 9 0l-.5 3.2q-4 1.6-8 0z"/><ellipse class="fmr" fill="url(#${id}g)" cx="32" cy="28" rx="17.5" ry="21"/>
    <g class="fml" clip-path="url(#${id}m)"><path fill="#fff" opacity=".5" d="M8 38 36 2h12L12 50z"/><path fill="#fff" opacity=".28" d="M22 58 56 13v5L26 59z"/><ellipse fill="none" stroke="url(#${id}s)" stroke-width="3" cx="32" cy="28" rx="17.5" ry="21"/></g><ellipse class="fme" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width=".5" cx="32" cy="28" rx="17.8" ry="21.3"/></g></svg>`;
}

// the whole face
function ccBotFace(b) {
  const id = "ccf" + (++ccFaceN), clip = `<defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath></defs>`;
  if (b.id === "mirror") return ccMirrorFace(id, clip);
  const L = ccFaceLook(b), cx = 32, cy = 29;
  const rx = { oval: 11.5, round: 12.5, long: 10.8, square: 12 }[L.shape], ry = { oval: 14, round: 13, long: 15, square: 13.5 }[L.shape];
  const sk = `class="fsk" fill="${L.skin}"`;
  const head = L.shape === "square" ? `<rect ${sk} x="${cx - rx}" y="${cy - ry}" width="${2 * rx}" height="${2 * ry}" rx="${rx * .8}"/>` : `<ellipse ${sk} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
  // light from straight above: the hair's shadow on the forehead and the jaw in shade
  const hc = `<clipPath id="${id}h">${head}</clipPath>`;
  const shade = `<g class="flt" clip-path="url(#${id}h)"><path fill="rgba(23,12,8,.13)" fill-rule="evenodd" d="M0 0H64V64H0Z M${cx - rx - 3} ${cy - 4} a${rx + 3} ${ry + 1} 0 1 0 ${2 * rx + 6} 0 a${rx + 3} ${ry + 1} 0 1 0 ${-2 * rx - 6} 0Z"/>${L.hair === "bald" ? "" : `<path fill="rgba(23,12,8,.16)" d="M${cx - rx} ${cy - ry} H${cx + rx} V${cy - 3} Q${cx} ${cy - 7} ${cx - rx} ${cy - 3}Z"/>`}</g>`;
  const ears = `<circle ${sk} cx="${cx - rx}" cy="${cy + 2}" r="2.6"/><circle ${sk} cx="${cx + rx}" cy="${cy + 2}" r="2.6"/>` + (L.earring ? `<circle class="fac" fill="currentColor" cx="${cx - rx - .3}" cy="${cy + 5}" r="1"/>` : "");
  const [back, front] = ccFaceHair(L, cx, cy, rx, ry), turn = s => L.tilt ? `<g transform="rotate(${L.tilt} ${cx} ${cy + ry})">${s}</g>` : s;
  return `<svg class="bface" viewBox="0 0 64 64">${clip}<defs>${hc}</defs><g clip-path="url(#${id})"><rect class="fbg" fill="#E4E4E8" width="64" height="64"/><path class="flo" fill="none" d="M0 40H64V64H0Z"/>${turn(back)}${ccFaceBody(L, cx, cy, ry)}${turn(ears + head + shade + front + ccFaceFeatures(L, cx + L.look, cy, rx, ry))}</g></svg>`;
}
