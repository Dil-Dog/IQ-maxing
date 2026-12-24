/* ABOUT THIS FILE
   The last rounds of a game as slim upright bars, one a round, each as tall as its score counted from zero: 12 in a short row, 20 where there is room. The last five stand in the accent,
   your usual (the middle of the rounds before them) is one thin line across with its number at the end. A game with fewer rounds leaves its places at the left empty,
   so the last five stand in the same place in every row. Fewer moves and shorter times make shorter bars; the row says that shorter is better.
   A part of round-trace.js, which draws N-Back and ratings as a line. The look is in themes/lab/screens/round-bars.css.
     barGame(g, s)              can this game be drawn as bars?
     roundBars(g, s, words)     the same words as moveTrace(); with dates it is the large one, under it the day of its first bar, or that shorter is better, when there is room
*/
const barGame = (g, s) => !s.rating && g.id !== "nback";
function roundBars(g, s, { now, usual, dates, best }) {
  const lo = PROG_DIR(g) === "lo", max = dates ? 20 : 12, kept = s.hist.filter(e => !e[2]).slice(-max), vals = kept.map(e => vdShown(g, e[1])), n = vals.length; if (!n) return `<span class="mvt none"></span>`;
  const band = usual && vdBand(g, s), mid = band ? vdShown(g, band[2]) : 0, top = Math.max(...vals, mid) || 1, h = v => (v / top * 100).toFixed(1);
  const bars = Array.from({ length: max }, (_, i) => { const k = i - (max - n); return k < 0 ? "<i></i>" : `<i class="${k >= n - VD_RECENT ? "l5" : "ln"}" style="height:${h(vals[k])}%"></i>`; }).join("");
  return `<span class="mvt bars"><span class="mtp">${bars}${band ? `<u style="bottom:${h(mid)}%"></u>` : ""}</span>${band ? `<small style="top:${(100 - h(mid)).toFixed(1)}%">${usual}</small>` : ""}${dates ? `<em style="left:calc((100% - var(--gut))*${lo ? 0 : ((max - n) / max).toFixed(3)})">${n < 12 ? "" : !lo ? PROG_DAY.format(kept[0][0]) : g.id === "pairs" ? "Fewer is better" : "Shorter is better"}</em>${now ? `<em class="l5">${now}</em>` : ""}` : ""}${best ? `<em class="bst">${best}</em>` : ""}</span>`;
}
