/* ABOUT THIS FILE
   The dial round the score on the results screen: a groove that fills with the accent up to this score's share of your best (the tick at the top),
   and inside it sixty fine marks, like a stopwatch. Your usual range is a gray band set into the dial where those marks would be, with the word "usual" on it, along the curve.
   Lab only shows the marks; Greek draws its laurel over the ring. A part of results-page.js. The look: themes/lab/screens/results-ring.css.
     ringSvg(share, tick, usual)  tick = true marks your best at the top; usual = { from, to }: the range as shares of your best, or false
*/
const dialPt = (r, f) => [60 + r * Math.sin(f * 2 * Math.PI), 60 - r * Math.cos(f * 2 * Math.PI)].map(x => x.toFixed(2)).join(" ");
const dialMark = (r0, r1, f) => `M${dialPt(r0, f)}L${dialPt(r1, f)}`;
const DIAL_US = 45.3; // the middle of the band
// a band on the dial from share a to share b
function dialBand({ from, to }) {
  let a = Math.max(0, from), b = Math.min(.984, to); if (b - a < .03) { const c = Math.min(.969, (a + b) / 2); a = c - .015; b = c + .015; } // a range of one score still shows
  return { a, b, d: `M${dialPt(DIAL_US, a)}A${DIAL_US} ${DIAL_US} 0 ${b - a > .5 ? 1 : 0} 1 ${dialPt(DIAL_US, b)}` };
}
// the word stands upright on both halves of the dial: over the top it runs with the clock, under the middle against it. On a band too short for it, it stands just inside
function dialWord({ a, b }) {
  const m = (a + b) / 2, up = m < .25 || m > .75, inside = b - a < .07, r = (inside ? 38.6 : DIAL_US) + (up ? -1.8 : 1.8), w = .16;
  return `<path id="rusp" d="M${dialPt(r, up ? m - w : m + w)}A${r} ${r} 0 0 ${up ? 1 : 0} ${dialPt(r, up ? m + w : m - w)}"/><text class="${inside ? "dut" : "dut duw"}"><textPath href="#rusp" startOffset="50%" text-anchor="middle">usual</textPath></text>`;
}
function ringSvg(share, tick, usual) {
  const band = usual && dialBand(usual), marks = Array.from({ length: 60 }, (_, i) => i).filter(i => !band || i / 60 < band.a - .004 || i / 60 > band.b + .004), at = i => i / 60, fine = marks.filter(i => i % 5).map(i => dialMark(45.6, 47.6, at(i))).join(""), bold = marks.filter(i => i % 5 === 0).map(i => dialMark(44.6, 47.6, at(i))).join("");
  return `<svg class="sring" viewBox="0 0 120 120" style="--sh:${share.toFixed(3)}" aria-hidden="true"><defs><linearGradient id="rgrv" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs><g class="dial">${band ? `<path class="dusb" d="${band.d}"/>${dialWord(band)}` : ""}<path class="dfn" d="${fine}"/><path class="dbd" d="${bold}"/>${tick ? `<text class="dut" x="60" y="24" text-anchor="middle">best</text>` : ""}</g><circle class="grv" cx="60" cy="60" r="52.500"/><circle class="arc" cx="60" cy="60" r="52.500" transform="rotate(-90 60 60)"/>${tick ? `<path class="tk" d="M60 1.500V15.400"/>` : ""}</svg>`;
}
