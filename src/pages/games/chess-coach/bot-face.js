/* ABOUT THIS FILE
   Bot faces, part 2: a bot's portrait as a small SVG. ccBotFace(bot, big) returns the SVG text; big = the large portrait on the lobby's stage.
   Every feature (face shape, skin, hair, eyes, glasses, beard, clothes, turn of the head) is picked by a random number
   generator seeded with the bot's id, so a bot always gets the same face, and a bot added later gets
   one with no extra work. bot-face-looks.js nudges the picks. The drawing is a modelled bust: soft planes lit from above and a
   little from the left, with a thin rim of light on the right, like the chess pieces, the mirror and the coach's helmet. Every material has a few tones (--s skin, --h hair,
   --c cloth, 0 = lit ... 3 = deepest), so bot-face.css can carve the same bust in marble for Greek.
   Drawn by its parts, listed at the end: head, hair, clothes, light, mirror. Stronger bots lean older and greyer.
*/
let ccFaceN = 0; // makes each clip-path id unique on the page
function ccFaceHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const CC_FACE_SKIN = ["#F0CDB6", "#E3B592", "#CB946D", "#AC7550", "#875A3E", "#64432F"];
const CC_FACE_HAIR = ["#25252B", "#402E24", "#614634", "#8C6440", "#BF9A64", "#7F3A26"];
const CC_FACE_GREY = ["#B3B3BA", "#CFCFD5", "#8E8E97"];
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
  // how the small portrait is framed, so that a row of bots is not a row of the same picture
  const cut = ccFaceHash("c:" + b.id); if (!fix.near) { L.near = [.96, 1.03, 1.1, 1.18][cut % 4]; L.at = [-2, 0, 2][(cut >>> 5) % 3]; L.disc = (cut >>> 9) % 3; }
  if (L.beard) L.stache = false;
  L.lean = lean; L.id = b.id;
  // one red thing each, and only one
  L.red = fix.red || (L.wear === "scarf" ? "scarf" : L.wear === "jacket" ? "tie" : L.glasses && L.glassRed ? "glasses" : L.wear === "hood" ? "cords" : L.hair === "bun" ? "band" : L.hair === "bob" || L.hair === "long" ? "clip" : L.earring ? "stud" : "pin");
  if (fix.age === 2 && !fix.hairC) L.hairC = CC_FACE_GREY[ccFaceHash(b.id) % 3];
  return L;
}

// a color mixed with another; t = how much of the second
function ccFaceMix(a, b, t) { const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = n(a), y = n(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
function ccFaceTones(L) {
  const m = ccFaceMix, s = L.skin, h = L.hairC, cloth = { light: "#73737F", hood: "#5C5C68", stripe: "#3A3A43", jacket: "#2B2B32" }[L.wear] || "#34343C";
  const t = { s0: m(s, "#FFE6C8", parseInt(s.slice(1, 3), 16) < 160 ? .2 : .32), s1: s, s2: m(s, "#3A1812", .4), s3: m(s, "#2A1210", .62), h0: m(h, L.age === 2 ? "#FFFFFF" : h === "#25252B" ? "#C9CCDA" : "#FFD9AE", L.age === 2 ? .5 : .3), h1: h, h2: m(h, "#0C0C12", .46), c0: m(cloth, "#FFFFFF", .32), c1: cloth, c2: m(cloth, "#0C0C12", .46) };
  return Object.keys(t).map(k => `--${k}:${t[k]}`).join(";");
}

// soft edges: 1 blurs a crease (only in the large portrait, a small face is too small to show it), 2 the turn of the whole head.
// Phones are slow at blurs, so everything else turns into shade with a gradient: a small face has one blur, the large one a few.
let ccFaceBig = false; // set by ccBotFace for the portrait it is drawing
const ccFaceSoft = (id, n) => n > 1 || ccFaceBig ? `filter="url(#${id}s${n})"` : "";
const ccFaceSoftDefs = id => [.42, 1.1].map((v, i) => i || ccFaceBig ? `<filter id="${id}s${i + 1}" filterUnits="userSpaceOnUse" x="-12" y="-14" width="88" height="92" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${v}"/></filter>` : "").join("");
// how hair (h) and cloth (c) turn from their own tone into shade on the right, and the lit cheek
const ccFaceTurnDefs = id => [["h", 33, 15, 47, 21], ["c", 37, 50, 57, 57]].map(([m, x1, y1, x2, y2]) => `<linearGradient id="${id}t${m}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop style="stop-color:var(--${m}1)"/><stop offset=".45" style="stop-color:color-mix(in srgb,var(--${m}1) 72%,var(--${m}2))"/><stop offset="1" style="stop-color:var(--${m}2)"/></linearGradient>`).join("")
  + `<radialGradient id="${id}ck"><stop offset=".2" style="stop-color:var(--s0)"/><stop offset="1" style="stop-color:var(--s0);stop-opacity:0"/></radialGradient>`;
// one solid shape turning from its lit tone (m + "1") into shade (m + "2") on the right, with a thin rim of light (m + "0") on its right edge
function ccFaceCut(id, k, d, m) {
  return `<clipPath id="${id}${k}"><path d="${d}"/></clipPath><path style="fill:color-mix(in srgb,var(--${m}0) ${k === "r" ? 0 : 50}%,var(--${m}1))" d="${d}"/><g clip-path="url(#${id}${k})"><path fill="url(#${id}t${m})" d="${d}" transform="translate(-.6 .3)"/></g>`;
}
// a sliver of light: a curve from a to b that is t thick in the middle and sharp at both ends
function ccFaceLens(ax, ay, qx, qy, bx, by, t) { const n = v => +v.toFixed(2); return `M${n(ax)} ${n(ay)} Q${n(qx)} ${n(qy)} ${n(bx)} ${n(by)} Q${n(qx)} ${n(qy + t * 2)} ${n(ax)} ${n(ay)}Z`; }

// the disc behind every bot: one tone, lightest behind the lit side of the head
const ccFaceDisc = id => `<radialGradient id="${id}d" cx=".34" cy=".26" r=".86"><stop style="stop-color:var(--d0)"/><stop offset="1" style="stop-color:var(--d1)"/></radialGradient>`;

// the whole portrait
function ccBotFace(b, big) {
  const id = "ccf" + (++ccFaceN); ccFaceBig = !!big;
  if (b.id === "mirror") return ccMirrorFace(id, `<defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath></defs>`);
  const L = ccFaceLook(b), G = ccFaceShape(L), grad = (k, stops, x = "0", y = "1") => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="${x}" y2="${y}">${stops.map(([o, c]) => `<stop offset="${o}" style="stop-color:var(--${c})"/>`).join("")}</linearGradient>`;
  const hair = ccFaceHair(L, G, id), dark = { "#25252B": 1, "#402E24": 1 }[L.hairC] ? " hd" : L.age === 2 ? " hg" : "";
  const turn = s => `<g transform="rotate(${L.tilt} 32 ${G.B})">${s}</g>`;
  const near = big ? "<g>" : `<g transform="translate(${L.at} ${+(Math.max(0, L.near - 1) * 24).toFixed(1)}) translate(32 58) scale(${L.near}) translate(-32 -58)">`; // closer portraits grow from the chest, set lower so the crown stays in the disc
  return `<svg class="bface${dark} d${L.disc}" viewBox="3 2 58 58" style="${ccFaceTones(L)}"><defs><clipPath id="${id}"><circle cx="32" cy="31" r="29"/></clipPath><clipPath id="${id}k"><path d="${G.head}"/></clipPath>`
    + ccFaceDisc(id) + grad("f", [[0, "c0"], [.45, "c0"], [1, "c1"]], ".7")
    + `<radialGradient id="${id}o" cx=".36" cy=".24" r=".8"><stop offset="0" style="stop-color:var(--h0)"/><stop offset=".38" style="stop-color:var(--h1)"/><stop offset=".95" style="stop-color:var(--h2)"/></radialGradient><linearGradient id="${id}b"><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>`
    + ccFaceTurnDefs(id) + ccFaceSoftDefs(id) + ccFaceLightDefs(id) + `</defs><g clip-path="url(#${id})"><rect class="fbg" fill="url(#${id}d)" width="64" height="64"/>${near}${turn(hair.back)}${ccFaceClothes(L, G, id)}${turn(ccFaceHead(L, G, id, hair))}</g></g></svg>`;
}
@include pages/games/chess-coach/bot-face-head.js
@include pages/games/chess-coach/bot-face-hair.js
@include pages/games/chess-coach/bot-face-clothes.js
@include pages/games/chess-coach/bot-face-light.js
@include pages/games/chess-coach/bot-face-mirror.js
