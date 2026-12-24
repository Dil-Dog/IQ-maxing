/* ABOUT THIS FILE
   Results in the Lab look: your last 20 rounds as a strip of slim bars, the oldest on the left and this round last, in the accent color. The band behind them is your usual range,
   named under it. A thin line stands at your best, named over it (not after a new best, which is the last bar). The bars start at zero where they can. A taller bar is always the better round, also in games where less is better; there the strip says so in words. After a new best the bar of the
   old best is black and the gain stands over this round. A part of results-page.js, which lists it. The look: themes/lab/screens/results-range.css.
     usualStrip(g, prev, now, { a, b, mid, old, gain, best, counted, na, nb })   best = your best so far, a, b = the ends of the usual range, mid = its words, na, nb = the ends as printed
*/
function usualStrip(g, prev, now, { a, b, mid, old, gain, best, counted, na, nb }) {
  const all = [...prev, now], lo = g.dir === "lo", ends = best == null ? all : [...all, best]; let mn = Math.min(...ends), mx = Math.max(...ends); if (mn === mx) { mn -= 1; mx += 1; }
  if (!lo && mn > 0 && mn < mx * .75) mn = -mx * 4 / 21; // the bars start at zero, unless all scores are close together (16% is the shortest bar)
  const H = v => { const t = (v - mn) / (mx - mn); return 16 + 84 * (lo ? 1 - t : t); }, f = v => v.toFixed(1);
  let from = Math.min(H(a), H(b)), to = Math.max(H(a), H(b)); if (to - from < 10) { const c = Math.min(95, (from + to) / 2); from = c - 5; to = c + 5; } // a range of one score still shows
  const was = old == null ? -1 : prev.lastIndexOf(old), up = lo ? g.id === "pairs" ? ", taller is fewer" : ", taller is faster" : "";
  return `<div class="urng rstrip" role="img" aria-label="Your usual range is ${na} to ${nb}. This round: ${g.fmt(now)}.">
    <span class="urh">${counted ? "Each bar is a round" : `Your last ${prev.length} rounds`}${up}${gain ? `<b class="urg">${gain}</b>` : best != null ? `<span class="rsbn">best ${String(g.fmt(best)).replace(/ [a-z]+$/, "").replace(" · ", " ")}</span>` : ""}</span>
    <div class="rsb">${best != null && !gain ? `<i class="rsbl" style="bottom:${f(H(best))}%"></i>` : ""}<i class="rsu" style="bottom:${f(from)}%;height:${f(to - from)}%"></i>${all.map((v, i) => `<i class="rsr${i === prev.length ? " now" : i === was ? " was" : ""}" style="height:${f(H(v))}%"></i>`).join("")}</div>
    <div class="rsl"><span><i></i>${mid}</span><span>now</span></div></div>`;
}
