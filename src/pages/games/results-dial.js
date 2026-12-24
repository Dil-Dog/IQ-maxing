/* ABOUT THIS FILE
   The dial round the score on the results screen: a groove that fills with the accent up to this score's share of your best (the tick at the top),
   and inside it sixty fine marks, like a stopwatch. One ring, one mark: your usual range is told by the picture under it (results-strip.js), a second color in the ring read as a printing error.
   Lab only shows the marks; Greek draws its laurel over the ring. A part of results-page.js. The look: themes/lab/screens/results-ring.css.
     ringSvg(share, best)  best = your best as printed, the numeral at the mark on top; "" where the picture under the dial says it ("best 40"), so the number stands there once
*/
const dialPt = (r, f) => [60 + r * Math.sin(f * 2 * Math.PI), 60 - r * Math.cos(f * 2 * Math.PI)].map(x => x.toFixed(2)).join(" ");
const dialMarks = (r0, on) => Array.from({ length: 60 }, (_, i) => i).filter(on).map(i => `M${dialPt(r0, i / 60)}L${dialPt(47.6, i / 60)}`).join("");
function ringSvg(share, best) {
  const tick = share < 1;
  return `<svg class="sring${tick ? " part" : ""}" viewBox="0 0 120 120" style="--sh:${share.toFixed(3)}" aria-hidden="true"><defs><linearGradient id="rgrv" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient><clipPath id="rcut"><path clip-rule="evenodd" d="M-9 -9H129V129H-9ZM57 0H60V14H57Z"/></clipPath></defs><g class="dial"><path class="dfn" d="${dialMarks(45.6, i => i % 5)}"/><path class="dbd" d="${dialMarks(44.6, i => i % 5 === 0)}"/>${tick && best ? `<text class="dut" x="60" y="24" text-anchor="middle">${best}</text>` : ""}</g><circle class="grv" cx="60" cy="60" r="52.500"/><g${tick ? ` clip-path="url(#rcut)"` : ""}><circle class="arc" cx="60" cy="60" r="52.500" transform="rotate(-90 60 60)"/></g>${tick ? `<path class="tk" d="M60 1.500V15.400"/>` : ""}</svg>`;
}
