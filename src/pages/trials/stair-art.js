/* ABOUT THIS FILE
   A trial's path under its medallions. The Trials page shows one picture: the stair and the small temple on its landing, in Lab one block of the dark rock Sisyphus climbs on Progress
   in the painting's warm light (assets/trials/stair.webp, made once by assets/trials/make/stair.py); in Greek it is drawn flat in marble (stair-flat.js). The rest is drawn with the camera and lamp of the big game pictures
   (components/hero-art/solids.js), which that picture shares: Lab's plain stair on the card after a round (the same rock, assets/trials/rock.webp). A part of path.js.
     stairSvg(land, first)  six steps, and a wide landing after them when land is true; first = the first step is where an open trial starts, in the accent.
     templeSvg()            the reward, the Greek look, a small temple on that landing: only its place, because the picture has it
*/
const STAIR = { in: 22, w: 56, rise: 26, foot: 40, deep: 59 }; // in the drawing's units: where the first step begins, a step's width and rise, the first step's height, how deep a tread is
const stairCam = (cx, cy) => heroKit({ pitch: 24, slant: -.22, cx, cy }), STAIR_UP = Math.cos(24 * Math.PI / 180); // one unit up is this much on the page
let stairN = 0;
const STAIR_PIC = "data:image/webp;base64,{{base64 assets/trials/stair.webp}}";
const ROCK = "data:image/webp;base64,{{base64 assets/trials/rock.webp}}";
// drawn in Lab's rock, also when the look has just changed and the drawing set is still Greek's
function inRock(draw) { const was = heroFlat; heroFlat = false; try { return draw(); } finally { heroFlat = was; } }
const stairSvg = (land, first) => document.documentElement.dataset.skin === "greek" ? stairFlat(land, first) : land ? stairPhoto(first) : inRock(() => stairDraw(first)), templeSvg = () => `<i class="temple"></i>`;
// the picture, six blank medals standing on its treads (the page draws their pictures on them). The first step of an open trial is lit along its top edge: the same rock in the accent
// (its own light and grain, taken as gray, colored and brighter), full at the edge and gone a little below it. The medal that stands there is lit the same way, whole: the one in the accent.
// Everything darkens with its distance from the touching fingertips above (stgd)
function stairPhoto(first) {
  const { in: at, w, foot, deep } = STAIR, x = at + w, y = 346 - foot, dx = deep * .22, back = y - deep * Math.sin(24 * Math.PI / 180), cx = at + 21, a = 17.5; // a: half the medal's width where the tread begins behind it
  const step = `M0 ${back}H${cx - a}A21.5 21.5 0 0 0 ${cx + a} ${back}H${x - dx}L${x} ${y}V346H0Z`, medal = `<circle cx="42.8" cy="269.6" r="21.4"/>`;
  return `<svg class="hart stair" viewBox="0 0 520 346" aria-hidden="true"><defs><linearGradient id="stgp" gradientUnits="userSpaceOnUse" x1="0" y1="284" x2="0" y2="346"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient><radialGradient id="stgd" gradientUnits="userSpaceOnUse" cx="250" cy="-215" r="660"><stop offset=".46" stop-color="#0C0806" stop-opacity="0"/><stop offset=".72" stop-color="#0C0806" stop-opacity=".12"/><stop offset="1" stop-color="#0C0806" stop-opacity=".5"/></radialGradient>${first ? `<linearGradient id="stfe" gradientUnits="userSpaceOnUse" x1="0" y1="${back}" x2="0" y2="346"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#fff" stop-opacity=".22"/><stop offset=".37" stop-color="#fff" stop-opacity=".95"/><stop offset=".44" stop-color="#fff" stop-opacity=".62"/><stop offset=".62" stop-color="#fff" stop-opacity=".16"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="stfm" maskUnits="userSpaceOnUse" x="0" y="270" width="80" height="76"><path d="M0 270H80V346H0Z" fill="url(#stfe)"/></mask><clipPath id="stfc"><path d="${step}"/></clipPath><clipPath id="stfk">${medal}</clipPath>
    <filter id="stfr" filterUnits="userSpaceOnUse" x="0" y="240" width="80" height="106" color-interpolation-filters="sRGB"><feColorMatrix values="1.75 1.75 .4 0 .1 1.75 1.75 .4 0 .1 1.75 1.75 .4 0 .1 0 0 0 1 0" result="g"/><feFlood class="stfa"/><feComposite in2="g" operator="arithmetic" k1="1" k3=".1"/><feComposite in2="SourceGraphic" operator="in"/></filter><filter id="stfq" filterUnits="userSpaceOnUse" x="0" y="240" width="80" height="60" color-interpolation-filters="sRGB"><feColorMatrix values=".9 .9 .1 0 -.3 .9 .9 .1 0 -.3 .9 .9 .1 0 -.3 0 0 0 1 0" result="g"/><feFlood class="stfa"/><feComposite in2="g" operator="arithmetic" k1="1" k3=".04"/><feComposite in2="SourceGraphic" operator="in"/></filter>` : ""}</defs>
    <image id="stpic" href="${STAIR_PIC}" width="520" height="346"/><path d="M0 0H520V346H0Z" fill="url(#stgd)" stroke="none"/>${first ? `<g mask="url(#stfm)"><g filter="url(#stfr)"><g clip-path="url(#stfc)"><use href="#stpic"/></g></g></g><g filter="url(#stfq)"><g clip-path="url(#stfk)"><use href="#stpic"/></g></g>` : ""}<path d="M0 230H520V346H0Z" fill="url(#stgp)" stroke="none"/>${first ? `<path class="stfl" d="M0 ${y - .5}H${x - 2}"/>` : ""}</svg>`;
}
@include pages/trials/stair-flat.js
// the photo stands once in the drawing (id + "r"); every face shows its own part of it
const rock = (id, cut, o, soft) => `<g clip-path="url(#${cut})"><use href="#${id}r" opacity="${o}"${soft ? ' style="mix-blend-mode:soft-light"' : ""}/></g>`;
function stairDraw(first) {
  const { in: at, w, rise, foot, deep } = STAIR, W = 380, H = 232, last = 5, k = stairCam(0, H), id = "stg" + ++stairN; let fronts = "";
  for (let i = 0; i <= last; i++) {
    const x0 = i ? at + i * w : -40, x1 = at + i * w + w + (i === last ? 40 : 0), h = (foot + i * rise) / STAIR_UP, lay = 12 - i, mat = first && !i ? "a" : "g";
    k.block(hBox(x1 - x0, deep, 0), h, mat, { x: (x0 + x1) / 2, y: deep / 2 }, { lay, bevel: 1.8, top: mat === "a" ? .1 : .3 + i * .045, side: mat === "a" ? .1 : .13 + i * .012 });
    const [l, t] = k.to([x0, 0, h - 1.8]), r = k.to([x1, 0, 0])[0], tread = `M${[[x0, 1, h], [x1, 1, h], [x1, deep, h], [x0, deep, h]].map(p => k.to(p).join(" ")).join("L")}Z`; fronts += `M${l} ${t}H${r}V${H}H${l}Z`;
    // the grain of the rock on the fronts, and fainter on the treads, step by step, because each step hides the end of the next tread
    const cut = `${id}c${i}`;
    k.add(`<clipPath id="${cut}"><path d="M${l} ${t + 1}H${r}V${H}H${l}Z"/></clipPath><clipPath id="${cut}t"><path d="${tread}"/></clipPath>${rock(id, cut, mat === "a" ? .4 : 1, mat === "a")}${rock(id, cut + "t", .75, true)}`, lay, 2e4);
    if (i) k.add(`<path d="M${l} ${t}V${H}" stroke="#000" stroke-opacity=".5" stroke-width="1.5"/>`, 19, 0); // the joint between two fronts
    // the worn edge of every step catches the light
    k.add(`<path d="M${l} ${t}H${r}" stroke="${mat === "a" ? "#FFF" : "#FFE2C2"}" stroke-opacity="${(.3 + i * .08).toFixed(2)}" stroke-width="1.4"/>`, 21, 0);
    // warm light on the treads, more of it the higher they lie
    if (i) k.add(`<path d="${tread}" fill="#FFC98C" fill-opacity="${(.09 * i).toFixed(2)}" stroke="none"/>`, lay, 3e4);
  }
  // the fronts sink into the plate
  k.add(`<path d="${fronts}" fill="url(#${id}w)" stroke="none"/><path d="${fronts}" fill="url(#${id})" stroke="none"/>`, 20, 0);
  return k.svg("stair").replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `viewBox="0 0 ${W} ${H}"`).replace("<defs>", `<defs><image id="${id}r" href="${ROCK}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${H - foot - rise * 3}" x2="0" y2="${H}"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient><radialGradient id="${id}w" gradientUnits="userSpaceOnUse" cx="${W - 60}" cy="${H - foot - rise * 7}" r="${W * .8}"><stop stop-color="#FFC07A" stop-opacity=".42"/><stop offset=".45" stop-color="#FFB066" stop-opacity=".14"/><stop offset="1" stop-color="#FFB066" stop-opacity="0"/></radialGradient>`);
}
// another look while the page is open
new MutationObserver(() => document.querySelectorAll(".tpath").forEach(p => {
  const s = p.querySelector(".stair"), t = p.querySelector(".temple"); if (s) s.outerHTML = stairSvg(!!t, !!p.querySelector(".first")); if (t) t.outerHTML = templeSvg();
})).observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin"] });
