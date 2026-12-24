/* ABOUT THIS FILE
   The dial round the score on the results screen: a groove that fills with the accent up to this score's share of your best (the tick at the top),
   and inside it sixty fine marks, like a stopwatch. Your usual range is a pale piece of the groove itself, under the accent: did it end inside it?
   Lab only shows the marks; Greek draws its laurel over the ring. A part of results-page.js. The look: themes/lab/screens/results-ring.css.
     ringSvg(share, tick, usual)  tick = true marks your best at the top; usual = [from, to], shares of the ring like `share`, or nothing
*/
const dialPt = (r, f) => [60 + r * Math.sin(f * 2 * Math.PI), 60 - r * Math.cos(f * 2 * Math.PI)].map(x => x.toFixed(2)).join(" ");
const dialMarks = (r0, on) => Array.from({ length: 60 }, (_, i) => i).filter(on).map(i => `M${dialPt(r0, i / 60)}L${dialPt(47.6, i / 60)}`).join("");
function ringSvg(share, tick, usual) {
  return `<svg class="sring" viewBox="0 0 120 120" style="--sh:${share.toFixed(3)}" aria-hidden="true"><defs><linearGradient id="rgrv" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs><g class="dial"><path class="dfn" d="${dialMarks(45.6, i => i % 5)}"/><path class="dbd" d="${dialMarks(44.6, i => i % 5 === 0)}"/>${tick ? `<text class="dut" x="60" y="24" text-anchor="middle">best</text>` : ""}</g><circle class="grv" cx="60" cy="60" r="52.500"/>${usual ? `<circle class="usl" cx="60" cy="60" r="52.500" transform="rotate(${(usual[0] * 360 - 90).toFixed(1)} 60 60)" stroke-dasharray="${((usual[1] - usual[0]) * 329.9).toFixed(1)} 400"/>` : ""}<circle class="arc" cx="60" cy="60" r="52.500" transform="rotate(-90 60 60)"/>${tick ? `<path class="tk" d="M60 1.500V15.400"/>` : ""}</svg>`;
}
