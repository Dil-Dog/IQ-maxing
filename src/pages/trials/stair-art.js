/* ABOUT THIS FILE
   A trial's path under its medallions. The Trials page shows one picture: the stair and the small temple on its landing, in Lab one block of the dark rock Sisyphus climbs on Progress
   in the painting's warm light (assets/trials/stair.webp), in Greek white marble in the sun (stair-marble.webp); both made once by assets/trials/make/stair.py. The rest is drawn with the camera and lamp of the big game pictures
   (components/hero-art/solids.js), which that picture shares: the plain stair on the card after a round (marble in Greek, in Lab the same rock, assets/trials/rock.webp). A part of path.js.
     stairSvg(land, first)  six steps, and a wide landing after them when land is true; first = the first step is where an open trial starts, in the accent.
     templeSvg()            the reward, the Greek look, a small temple on that landing: only its place, because the picture has it
*/
const STAIR = { in: 22, w: 56, rise: 26, foot: 40, deep: 59 }; // in the drawing's units: where the first step begins, a step's width and rise, the first step's height, how deep a tread is
const stairCam = (cx, cy) => heroKit({ pitch: 24, slant: -.22, cx, cy }), STAIR_UP = Math.cos(24 * Math.PI / 180); // one unit up is this much on the page
let stairN = 0;
const STAIR_PIC = "data:image/webp;base64,{{base64 assets/trials/stair.webp}}", STAIR_PIC_GREEK = "data:image/webp;base64,{{base64 assets/trials/stair-marble.webp}}";
const ROCK = "data:image/webp;base64,{{base64 assets/trials/rock.webp}}";
// drawn in the stone of the look that is on now, also when the page opens before the theme has switched the drawing set
function inStone(draw) { const was = heroFlat; heroFlat = document.documentElement.dataset.skin === "greek"; try { return draw(); } finally { heroFlat = was; } }
const stairSvg = (land, first) => inStone(() => !land ? stairDraw(land, first) : heroFlat ? stairMarble(first) : stairPhoto(first)), templeSvg = () => `<i class="temple"></i>`;
// the picture, six blank medals let into its treads (the page draws their pictures on them). The first step of an open trial is the same rock in the accent: its own light and grain,
// taken as gray, colored and brighter. The red goes round the medal that stands in it
function stairPhoto(first) {
  const { in: at, w, foot, deep } = STAIR, x = at + w, y = 346 - foot, dx = deep * .22, back = y - deep * Math.sin(24 * Math.PI / 180), cx = at + 21, low = y - 15, [a, b] = [22.2, 15.9]; // a, b: half the medal where the tread begins and where it enters the stone
  const step = `M0 ${back}H${cx - a}A24 24 0 0 0 ${cx - b} ${low}H${cx + b}A24 24 0 0 0 ${cx + a} ${back}H${x - dx}L${x} ${y}V346H0Z`;
  return `<svg class="hart stair" viewBox="0 0 520 346" aria-hidden="true"><defs><linearGradient id="stgp" gradientUnits="userSpaceOnUse" x1="0" y1="284" x2="0" y2="346"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient>${first ? `<clipPath id="stfc"><path d="${step}"/></clipPath>
    <filter id="stfr" filterUnits="userSpaceOnUse" x="0" y="270" width="80" height="76" color-interpolation-filters="sRGB"><feColorMatrix values="1.75 1.75 .4 0 .1 1.75 1.75 .4 0 .1 1.75 1.75 .4 0 .1 0 0 0 1 0" result="g"/><feFlood class="stfa"/><feComposite in2="g" operator="arithmetic" k1="1" k3=".1"/><feComposite in2="SourceGraphic" operator="in"/></filter>` : ""}</defs>
    <image id="stpic" href="${STAIR_PIC}" width="520" height="346"/>${first ? `<g filter="url(#stfr)"><g clip-path="url(#stfc)"><use href="#stpic"/></g></g>` : ""}<path d="M0 230H520V346H0Z" fill="url(#stgp)" stroke="none"/></svg>`;
}
// Greek: the marble stair; the first step of an open trial is tinted with the accent
function stairMarble(first) {
  const { in: at, w, foot, deep } = STAIR, x = at + w, y = 346 - foot, dx = deep * .22, dy = deep * Math.sin(24 * Math.PI / 180), step = `M0 ${y - dy}H${x - dx}L${x} ${y}V346H0Z`;
  return `<svg class="hart stair" viewBox="0 0 520 346" aria-hidden="true"><defs><linearGradient id="stgp" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="346"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient></defs><image href="${STAIR_PIC_GREEK}" width="520" height="346"/>${first ? `<g class="stfirst"><path d="${step}"/><path class="lip" d="M0 ${y}H${x}"/></g>` : ""}<path d="M0 230H520V346H0Z" fill="url(#stgp)" stroke="none"/></svg>`;
}
// the photo stands once in the drawing (id + "r"); every face shows its own part of it
const rock = (id, cut, o, soft) => `<g clip-path="url(#${cut})"><use href="#${id}r" opacity="${o}"${soft ? ' style="mix-blend-mode:soft-light"' : ""}/></g>`;
function stairDraw(land, first) {
  const { in: at, w, rise, foot, deep } = STAIR, W = land ? 520 : 380, H = land ? 346 : 232, last = land ? 6 : 5, k = stairCam(0, H), id = "stg" + ++stairN; let fronts = "", treads = "";
  for (let i = 0; i <= last; i++) {
    const x0 = i ? at + i * w : -40, x1 = at + i * w + (i === 6 ? 162 : w) + (i === last ? 40 : 0), h = (foot + i * rise + (i === 6 ? 14 : 0)) / STAIR_UP, lay = 12 - i, mat = first && !i ? "a" : heroFlat ? "w" : "g";
    k.block(hBox(x1 - x0, deep, 0), h, mat, { x: (x0 + x1) / 2, y: deep / 2 }, { lay, bevel: 1.8, top: mat === "a" ? .1 : heroFlat ? .06 : .3 + i * .045, side: mat === "a" ? .1 : heroFlat ? .34 : .13 + i * .012 });
    const [l, t] = k.to([x0, 0, h - 1.8]), r = k.to([x1, 0, 0])[0], tread = `M${[[x0, 1, h], [x1, 1, h], [x1, deep, h], [x0, deep, h]].map(p => k.to(p).join(" ")).join("L")}Z`; fronts += `M${l} ${t}H${r}V${H}H${l}Z`;
    // the grain of the rock on the fronts, and fainter on the treads, step by step, because each step hides the end of the next tread
    if (!heroFlat) { const cut = `${id}c${i}`;
      k.add(`<clipPath id="${cut}"><path d="M${l} ${t + 1}H${r}V${H}H${l}Z"/></clipPath><clipPath id="${cut}t"><path d="${tread}"/></clipPath>${rock(id, cut, mat === "a" ? .4 : 1, mat === "a")}${rock(id, cut + "t", .75, true)}`, lay, 2e4); }
    if (i) k.add(`<path d="M${l} ${t}V${H}" stroke="#000" stroke-opacity="${heroFlat ? .22 : .5}" stroke-width="1.5"/>`, 19, 0); // the joint between two fronts
    // the worn edge of every step catches the light
    if (!heroFlat) k.add(`<path d="M${l} ${t}H${r}" stroke="${mat === "a" ? "#FFF" : "#FFE2C2"}" stroke-opacity="${(.3 + i * .08).toFixed(2)}" stroke-width="1.4"/>`, 21, 0);
    // warm light on the treads, more of it the higher they lie
    if (i && !heroFlat) k.add(`<path d="${tread}" fill="#FFC98C" fill-opacity="${(.09 * i).toFixed(2)}" stroke="none"/>`, lay, 3e4);
  }
  // the fronts sink into the plate
  k.add(`${heroFlat ? "" : `<path d="${fronts}" fill="url(#${id}w)" stroke="none"/>`}<path d="${fronts}" fill="url(#${id})" stroke="none"/>`, 20, 0);
  return k.svg("stair").replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `viewBox="0 0 ${W} ${H}"`).replace("<defs>", `<defs>${heroFlat ? "" : `<image id="${id}r" href="${ROCK}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`}<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${H - foot - rise * 3}" x2="0" y2="${H}"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient><radialGradient id="${id}w" gradientUnits="userSpaceOnUse" cx="${W - 60}" cy="${H - foot - rise * 7}" r="${W * .8}"><stop stop-color="#FFC07A" stop-opacity=".42"/><stop offset=".45" stop-color="#FFB066" stop-opacity=".14"/><stop offset="1" stop-color="#FFB066" stop-opacity="0"/></radialGradient>`);
}
// another look while the page is open
new MutationObserver(() => document.querySelectorAll(".tpath").forEach(p => {
  const s = p.querySelector(".stair"), t = p.querySelector(".temple"); if (s) s.outerHTML = stairSvg(!!t, !!p.querySelector(".first")); if (t) t.outerHTML = templeSvg();
})).observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin"] });
