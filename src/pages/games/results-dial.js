/* ABOUT THIS FILE
   The dial round the score on the results screen: a groove that fills with the accent up to this score's share of your best (the tick at the top),
   and inside it sixty fine marks, like a stopwatch. Your usual range is the heavy stretch of those marks, in the same scale as the groove.
   Lab only shows the marks; Greek draws its laurel over the ring. A part of results-page.js. The look: themes/lab/screens/results-ring.css.
     ringSvg(share, tick, usual, room)  usual = [from, to] as shares of the best, or null; room = the score is short enough for the word "usual" beside it
*/
const dialPt = (r, f) => [60 + r * Math.sin(f * 2 * Math.PI), 60 - r * Math.cos(f * 2 * Math.PI)].map(x => x.toFixed(2)).join(" ");
const dialMark = (r0, r1, f) => `M${dialPt(r0, f)}L${dialPt(r1, f)}`;
const dialArc = (r, a, b) => `M${dialPt(r, a)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${dialPt(r, b)}`;
function ringSvg(share, tick, usual, room) {
  const marks = Array.from({ length: 60 }, (_, i) => i), at = i => i / 60, fine = marks.filter(i => i % 5).map(i => dialMark(45.6, 47.6, at(i))).join(""), bold = marks.filter(i => i % 5 === 0).map(i => dialMark(44.6, 47.6, at(i))).join("");
  let u = "";
  if (usual) {
    let [a, b] = usual.map(x => Math.max(0, Math.min(.999, x))); if (b - a < .02) { a = Math.max(0, a - .01); b = Math.min(.999, a + .02); }
    const word = room && b - a > .13; // long enough to carry its name
    u = `<path class="dus" d="${dialArc(46.1, a, b)}"/>${word ? `<path id="dusp" d="${dialArc(39.4, a, b)}"/><text class="dut"><textPath href="#dusp" startOffset="50%" text-anchor="middle">usual</textPath></text>` : ""}`;
  }
  return `<svg class="sring" viewBox="0 0 120 120" style="--sh:${share.toFixed(3)}" aria-hidden="true"><defs><linearGradient id="rgrv" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs><g class="dial"><path class="dfn" d="${fine}"/><path class="dbd" d="${bold}"/>${u}${tick && !(usual && usual[1] > .93) ? `<text class="dut" x="60" y="22.500" text-anchor="middle">best</text>` : ""}</g><circle class="grv" cx="60" cy="60" r="52.500"/><circle class="arc" cx="60" cy="60" r="52.500" transform="rotate(-90 60 60)"/>${tick ? `<path class="tk" d="M60 1.500V15.400"/>` : ""}</svg>`;
}
