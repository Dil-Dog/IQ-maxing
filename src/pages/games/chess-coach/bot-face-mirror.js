/* ABOUT THIS FILE
   Bot faces: Mirror, the bot that plays at your own rating. It is a hand mirror and never a face: the glass shows an empty room and
   the board in front of it. A picture made with the chess pieces (components/chess/turned-pieces.js). Listed by bot-face.js.
*/
function ccMirrorFace(id, clip) {
  return `<svg class="bface mirror" viewBox="0 0 64 64">${clip}<defs>${ccFaceDisc(id)}</defs>
    <g clip-path="url(#${id})"><rect class="fbg" fill="url(#${id}d)" width="64" height="64"/><g class="fmh"><use class="fms" href="#pt-mirror"/><use class="fmb" href="#pt-bronze"/></g></g></svg>`;
}
