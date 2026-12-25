/* ABOUT THIS FILE
   Lighter copies of the big game pictures, for lists that show many at once. A drawing has 100 to 1,500 parts, and the browser
   weighs every part against all of the app's style rules each time it is shown. heroPicture() hands over the same drawing as one or
   a few finished <image>s, so a screen with sixteen of them opens as quickly as one with none.
     heroPicture(id, acc)   what goes inside the <svg>; acc = the accent color to draw it in (an <image> can't see the page's --hero-acc)
     heroSpot(id)           an empty <svg> that RowArt (pages/games-list/row-art.js) fills before it is first seen: use it where one big picture must be there at once
   Letters stay real text between the images, because an <image> can't use the app's fonts.
*/
const HERO_ROOM = [-90, -60, 440, 320]; // left, top, width, height: every drawing, with what hangs over its edge, fits in here
function heroPicture(id, acc) {
  const { items, defs } = HERO_SCENES[id]().parts(), [x, y, w, h] = HERO_ROOM, at = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  let out = "", run = "", soft = null;
  const shut = () => { if (soft) run += "</g>"; soft = null; };
  const flush = () => {
    shut(); if (!run) return;
    const mine = defs.filter(d => run.includes(`#${/id="([^"]+)"/.exec(d)[1]})`)).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${HERO_ROOM.join(" ")}" width="${w}" height="${h}" style="--hero-acc:${acc}" stroke-width=".5" stroke-linejoin="round"><defs>${mine}</defs>${run}</svg>`;
    out += `<image ${at} preserveAspectRatio="none" href="data:image/svg+xml,${svg.replace(/"/g, "'").replace(/[%#&]/g, encodeURIComponent)}"/>`; run = "";
  };
  items.forEach(i => {
    if (i.html.includes("<text")) { flush(); out += i.html; return; }
    if (i.soft !== soft) { shut(); if (i.soft) run += heroFlat ? "<g>" : `<g filter="url(#${i.soft})">`; soft = i.soft; } // shadows on one surface are blurred together
    run += i.html;
  });
  flush();
  return out;
}
const heroFrame = (id, more = "") => `<svg class="hart ha-${id} " ${more}viewBox="0 0 240 200" preserveAspectRatio="xMaxYMid meet" stroke-width=".5" stroke-linejoin="round" aria-hidden="true"></svg>`;
const heroSpot = id => HERO_SCENES[id] ? heroFrame(id, `data-art="${id}" `) : "";
