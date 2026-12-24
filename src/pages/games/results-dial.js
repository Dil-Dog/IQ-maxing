/* ABOUT THIS FILE
   The dial round the score on the results screen: a groove that fills with the accent up to this score's share of your best (the tick at the top),
   and inside it sixty fine marks, like a stopwatch. Your usual range is a gray band under the marks, named at the foot of the dial.
   Lab only shows the marks; Greek draws its laurel over the ring. A part of results-page.js. The look: themes/lab/screens/results-ring.css.
     ringSvg(share, tick, usual)  tick = true marks your best at the top; usual = { from, to, words }: the range as shares of your best, or false
*/
const dialPt = (r, f) => [60 + r * Math.sin(f * 2 * Math.PI), 60 - r * Math.cos(f * 2 * Math.PI)].map(x => x.toFixed(2)).join(" ");
const dialMark = (r0, r1, f) => `M${dialPt(r0, f)}L${dialPt(r1, f)}`;
// a band on the dial from share a to share b
function dialBand({ from, to }) {
  let a = Math.max(0, from), b = Math.min(.998, to); if (b - a < .03) { const c = Math.min(.983, (a + b) / 2); a = c - .015; b = c + .015; } // a range of one score still shows
  return `M${dialPt(46.3, a)}A46.300 46.300 0 ${b - a > .5 ? 1 : 0} 1 ${dialPt(46.3, b)}`;
}
function ringSvg(share, tick, usual) {
  const marks = Array.from({ length: 60 }, (_, i) => i), at = i => i / 60, fine = marks.filter(i => i % 5).map(i => dialMark(45.6, 47.6, at(i))).join(""), bold = marks.filter(i => i % 5 === 0).map(i => dialMark(44.6, 47.6, at(i))).join("");
  return `<svg class="sring" viewBox="0 0 120 120" style="--sh:${share.toFixed(3)}" aria-hidden="true"><defs><linearGradient id="rgrv" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs><g class="dial">${usual ? `<path class="dusb" d="${dialBand(usual)}"/><g class="dusw"><rect x="${(60 - 4.2 - usual.words.length * 1.45 - 7.6).toFixed(1)}" y="95.700" width="6" height="3.6" rx="1.2"/><text class="dut" x="63" y="99.300" text-anchor="middle">usual ${usual.words}</text></g>` : ""}<path class="dfn" d="${fine}"/><path class="dbd" d="${bold}"/>${tick ? `<text class="dut" x="60" y="22.500" text-anchor="middle">best</text>` : ""}</g><circle class="grv" cx="60" cy="60" r="52.500"/><circle class="arc" cx="60" cy="60" r="52.500" transform="rotate(-90 60 60)"/>${tick ? `<path class="tk" d="M60 1.500V15.400"/>` : ""}</svg>`;
}
