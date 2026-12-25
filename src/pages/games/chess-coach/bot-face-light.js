/* ABOUT THIS FILE
   Bot faces: the light that makes one solid bust of the parts. One lamp from the upper left warms the brow, the cheek and the shoulder and falls away to the
   lower right; a cool light from behind draws a thin line down the right edge. Only gradients laid over the shapes, no blurs, so a page of thirty faces
   stays quick. Same faces, same colors: it changes nothing about who they are. Listed by bot-face.js.
*/
// lk = lamp and falloff on the head and hair, ly = on the clothes, le = the light on the right edge, lp = a soft lit spot
const ccFaceLightDefs = id => `<radialGradient id="${id}lk" gradientUnits="userSpaceOnUse" cx="25" cy="17" r="33"><stop stop-color="#FFF6E8" stop-opacity=".28"/><stop offset=".36" stop-color="#FFF6E8" stop-opacity=".05"/><stop offset=".5" stop-color="#140C12" stop-opacity=".02"/><stop offset="1" stop-color="#140C12" stop-opacity=".42"/></radialGradient>`
  + `<linearGradient id="${id}ly" gradientUnits="userSpaceOnUse" x1="14" y1="46" x2="50" y2="64"><stop stop-color="#FFF" stop-opacity=".2"/><stop offset=".4" stop-color="#FFF" stop-opacity="0"/><stop offset=".55" stop-color="#0A0A12" stop-opacity=".04"/><stop offset="1" stop-color="#0A0A12" stop-opacity=".5"/></linearGradient>`
  + `<linearGradient id="${id}le" gradientUnits="userSpaceOnUse" x1="36" y1="0" x2="46" y2="0"><stop stop-color="#E4ECFF" stop-opacity="0"/><stop offset="1" stop-color="#E4ECFF" stop-opacity=".85"/></linearGradient>`
  + `<radialGradient id="${id}lp"><stop stop-color="#FFF6EC" stop-opacity=".62"/><stop offset="1" stop-color="#FFF6EC" stop-opacity="0"/></radialGradient>`;
// over a finished shape: the lamp, and the line of light inside its right edge (clip = the clip-path of that shape, edge = the part of its outline that catches it)
const ccFaceLit = (id, d, clip, k = "lk", w = 1.3, edge = d) => `<path fill="url(#${id}${k})" d="${d}"/>` + (clip ? `<path fill="none" stroke="url(#${id}le)" stroke-width="${w}" clip-path="url(#${id}${clip})" d="${edge}"/>` : "");
// where skin shines: the brow, the ridge and tip of the nose, the lower lip
function ccFaceShine(L, G, id) {
  const n = x => +x.toFixed(2), { fx, t, ey, T, hy } = G, nx = fx + t * .9, bald = L.hair === "bald";
  const spot = (x, y, a, b, o = 1) => `<ellipse fill="url(#${id}lp)" opacity="${o}" cx="${n(x)}" cy="${n(y)}" rx="${a}" ry="${b}"/>`;
  return (bald ? spot(fx - 4.4, T + 6.4, 6.4, 4.6, .95) : spot(fx - 3, (hy + ey) / 2 - 1.2, 5.6, 2.6, .5)) + spot(nx - .5, ey + 5.6, 1.5, 1.7, .95) + (L.beard ? "" : spot(fx - .6, ey + 13.2, 1.9, .8, .7));
}
