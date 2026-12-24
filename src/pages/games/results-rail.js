/* ABOUT THIS FILE
   Results in the Lab look, a round that is no best, in a game where less is better or N-Back (there the dial cannot show a share of your best): this round against your usual on one rail,
   the same picture as on Progress and a skill's page. The band is your usual range, the tick at the right end your best, the upright mark this round; better is to the right.
   A part of results-page.js. The look: themes/lab/screens/results-rail.css.
     usualRail(g, prev, now, { a, b, best, na, nb })   prev = your last rounds, a, b = the ends of the usual range, na, nb = as printed
*/
function usualRail(g, prev, now, { a, b, best, na, nb }) {
  const all = [...prev, now, a, b].concat(best ?? []), mn = Math.min(...all), span = Math.max(...all) - mn || 1, lo = g.dir === "lo", f = v => v.toFixed(1);
  const X = v => { const t = (v - mn) / span; return (lo ? 1 - t : t) * 100; }; let l = Math.min(X(a), X(b)), r = Math.max(X(a), X(b)); if (r - l < 6) { const c = Math.max(3, Math.min(97, (l + r) / 2)); l = c - 3; r = c + 3; }
  const range = na === nb ? na : lo ? `${nb}–${na}` : `${na}–${nb}`, half = (range.length + 8) * 7 / 361 * 50;
  return `<div class="urng rsrail" role="img" aria-label="Your usual range is ${na} to ${nb}. Your best is ${g.fmt(best)}. This round: ${g.fmt(now)}."><span class="rrb">best <b>${String(g.fmt(best)).replace(" · ", " ").replace(/ [a-z]+$/, "")}</b></span>
    <div class="rrl"><i class="rru" style="left:${f(l)}%;width:${f(r - l)}%"></i><i class="rrt" style="left:${f(X(best))}%"></i><i class="rrn" style="left:${f(X(now))}%"></i></div>
    <span class="rrw" style="left:${f(Math.max(half, Math.min(100 - half, (l + r) / 2)))}%">usually <b>${range}</b></span></div>`;
}
