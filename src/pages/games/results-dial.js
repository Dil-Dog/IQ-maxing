/* ABOUT THIS FILE
   The dial round the score on the results screen: a groove that fills with the accent up to this score's share of your best (the tick at the top),
   and inside it sixty fine marks, like a stopwatch. Your usual range is a gray arc on the rim, on the same scale, named along the marks; a needle across the rim shows where this round ended.
   Lab only shows the marks; Greek draws its laurel over the ring. A part of results-page.js. The look: themes/lab/screens/results-ring.css.
     ringSvg(share, tick, usual)  tick = true marks your best at the top; usual = the two ends of your usual range as shares of your best, or null
*/
const dialPt = (r, f) => [60 + r * Math.sin(f * 2 * Math.PI), 60 - r * Math.cos(f * 2 * Math.PI)].map(x => x.toFixed(2)).join(" ");
const dialMarks = (r0, on) => Array.from({ length: 60 }, (_, i) => i).filter(on).map(i => `M${dialPt(r0, i / 60)}L${dialPt(47.6, i / 60)}`).join("");
const dialArc = (r, a, b, back) => { const [p, q] = back ? [b, a] : [a, b]; return `M${dialPt(r, p)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} ${back ? 0 : 1} ${dialPt(r, q)}`; };
// the word along the marks in the middle of the arc, clear of "best" at the top; on the lower half it runs the other way, so it is never upside down. { a, b, back } = the part of the circle it takes
function dialWord([a, b], tick) {
  const w = .05, m = Math.min((a + b) / 2, tick ? .885 : .95), back = m > .25 && m < .75; return { a: m - w, b: m + w, back };
}
function ringSvg(share, tick, usual) {
  const u = usual && usual.slice().sort((x, y) => x - y); if (u && u[1] - u[0] < .02) u[0] = u[1] - .02;
  const w = u && dialWord(u, tick), mid = i => w && i / 60 > w.a - .004 && i / 60 < w.b + .004;
  return `<svg class="sring" viewBox="0 0 120 120" style="--sh:${share.toFixed(3)}" aria-hidden="true"><defs><linearGradient id="rgrv" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs><g class="dial"><path class="dfn" d="${dialMarks(45.6, i => i % 5 && !mid(i))}"/><path class="dbd" d="${dialMarks(44.6, i => i % 5 === 0 && !mid(i))}"/>${tick ? `<text class="dut" x="60" y="24" text-anchor="middle">best</text>` : ""}${u ? `<path class="dus" d="${dialArc(57.9, u[0], Math.min(u[1], .9999))}"/><path id="dialw" class="dwp" d="${dialArc(w.back ? 47 : 43.6, w.a, w.b, w.back)}"/><text class="dut"><textPath href="#dialw" startOffset="50%" text-anchor="middle">usual</textPath></text>` : ""}</g><circle class="grv" cx="60" cy="60" r="52.500"/><circle class="arc" cx="60" cy="60" r="52.500" transform="rotate(-90 60 60)"/>${tick ? `<path class="tk" d="M60 1.500V15.400"/>` : ""}${tick && u ? `<path class="ndl" d="M${dialPt(49, share)}L${dialPt(60, share)}"/>` : ""}</svg>`;
}
