/* ABOUT THIS FILE
   Bot faces: Mirror, the bot that plays at your own rating. It is a hand mirror and never a face: the glass shows an empty room and
   the board in front of it. A picture made with the chess pieces (components/chess/turned-pieces.js). Listed by bot-face.js.
*/
function ccMirrorFace(id, clip) {
  return `<svg class="bface mirror" viewBox="0 0 64 64">${clip}<defs><linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop style="stop-color:var(--d0)"/><stop offset="1" style="stop-color:var(--d1)"/></linearGradient></defs>
    <g clip-path="url(#${id})"><rect class="fbg" fill="url(#${id}d)" width="64" height="64"/><g class="fmh"><use class="fms" href="#pt-mirror"/><use class="fmb" href="#pt-bronze"/></g></g></svg>`;
}
