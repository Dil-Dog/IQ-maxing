/* ABOUT THIS FILE
   The dial round the score on the results screen: a groove that fills with the accent up to this score's share of your best (the tick at the top),
   and inside it sixty fine marks, like a stopwatch. Your usual range is on the rail below it, not here.
   Lab only shows the marks; Greek draws its laurel over the ring. A part of results-page.js. The look: themes/lab/screens/results-ring.css.
     ringSvg(share, tick)  tick = true marks your best at the top
*/
const dialPt = (r, f) => [60 + r * Math.sin(f * 2 * Math.PI), 60 - r * Math.cos(f * 2 * Math.PI)].map(x => x.toFixed(2)).join(" ");
const dialMark = (r0, r1, f) => `M${dialPt(r0, f)}L${dialPt(r1, f)}`;
function ringSvg(share, tick) {
  const marks = Array.from({ length: 60 }, (_, i) => i), at = i => i / 60, fine = marks.filter(i => i % 5).map(i => dialMark(45.6, 47.6, at(i))).join(""), bold = marks.filter(i => i % 5 === 0).map(i => dialMark(44.6, 47.6, at(i))).join("");
  return `<svg class="sring" viewBox="0 0 120 120" style="--sh:${share.toFixed(3)}" aria-hidden="true"><defs><linearGradient id="rgrv" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs><g class="dial"><path class="dfn" d="${fine}"/><path class="dbd" d="${bold}"/>${tick ? `<text class="dut" x="60" y="22.500" text-anchor="middle">best</text>` : ""}</g><circle class="grv" cx="60" cy="60" r="52.500"/><circle class="arc" cx="60" cy="60" r="52.500" transform="rotate(-90 60 60)"/>${tick ? `<path class="tk" d="M60 1.500V15.400"/>` : ""}</svg>`;
}
