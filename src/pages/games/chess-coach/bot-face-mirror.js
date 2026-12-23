/* ABOUT THIS FILE
   Bot faces: Mirror, the bot that plays at your own rating. It is a hand mirror and never a face. Listed by bot-face.js.
*/
// Mirror plays at your own rating, so it is an empty hand mirror: plain glass, so it looks like nobody in particular
function ccMirrorFace(id, clip) {
  const lin = (k, x2, y2, st) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(([o, c], i) => `<stop offset="${o}" style="stop-color:var(--m${k}${i},${c})"/>`).join("")}</linearGradient>`;
  return `<svg class="bface mirror" viewBox="0 0 64 64">${clip}<defs><linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop style="stop-color:var(--d0)"/><stop offset="1" style="stop-color:var(--d1)"/></linearGradient>${lin("g", .55, 1, [[0, "#FDFDFE"], [.38, "#DDDFE6"], [.62, "#B7BAC6"], [1, "#8B8E9C"]])}${lin("r", .3, 1, [[0, "#8A8A96"], [.18, "#4A4A54"], [.6, "#26262C"], [1, "#3C3C45"]])}${lin("h", 1, 0, [[0, "#26262C"], [.3, "#83838F"], [.55, "#3A3A43"], [1, "#17171B"]])}${lin("s", 0, 1, [[0, "rgba(20,20,34,.5)"], [.3, "rgba(20,20,34,0)"]])}<clipPath id="${id}m"><ellipse cx="32" cy="28" rx="17.5" ry="21"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect class="fbg" fill="url(#${id}d)" width="64" height="64"/><path class="fmh" fill="url(#${id}h)" d="M29 50h6l1.3 16h-8.6z"/><ellipse class="fmh" fill="url(#${id}r)" cx="32" cy="28" rx="20.3" ry="23.8"/><path class="fmh" fill="url(#${id}h)" d="M27.5 50.3q4.5 2.3 9 0l-.5 3.2q-4 1.6-8 0z"/><ellipse class="fmr" fill="url(#${id}g)" cx="32" cy="28" rx="17.5" ry="21"/>
    <g class="fml" clip-path="url(#${id}m)"><path fill="#fff" opacity=".5" d="M8 38 36 2h12L12 50z"/><path fill="#fff" opacity=".28" d="M22 58 56 13v5L26 59z"/><ellipse fill="none" stroke="url(#${id}s)" stroke-width="3" cx="32" cy="28" rx="17.5" ry="21"/></g><ellipse class="fme" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width=".5" cx="32" cy="28" rx="17.8" ry="21.3"/></g></svg>`;
}
