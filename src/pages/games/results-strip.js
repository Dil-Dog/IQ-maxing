/* ABOUT THIS FILE
   Results: this round against your usual and your best, on the same drawing as a skill page's (round-trace.js): your last 20 rounds as one calm line that fades in from the left, your usual range a band behind it,
   your best a level line, and this round the one accent stroke at the end, up or down from where you were, with the metal bead on it. Each point of the line is five rounds without their best and worst; the last is this round itself.
   Better is always up, also where less is better; there it says so. Heights are places on a scale, not lengths, so the scale may begin where your scores begin.
   The line runs from edge to edge. Your best is named on its line where the dial does not name it; how far this round is from it stands in a column of its own on the right, small and in words ("8 to your best"),
   with a bracket from the best down to the bead: an ordinary round is no loss, so its main reading is your usual range, in large numbers under the picture.
   After a new best the ground between the old best and this round is green, with the gain on it.
   A part of results-page.js, which lists it. The look: themes/lab/screens/results-range.css, Greek themes/greek/results.css.
     usualStrip(g, past, now, { told, a, b, old, gain, gap, best, na, nb })   told = the dial has named your best already, so its line has no label; past = the rounds before this one, oldest first; old = the best before this round, given only when it was beaten;
                                                                    gap = how far this round is from the best ("8", "12 sec"), "" when the headline says it; a, b = the ends of the usual range, na, nb = as printed; without them (fewer than 8 rounds) there is no band
*/
const STRIP_NOW = 86; // where the line ends and this round's own stroke begins, in %
function usualStrip(g, past, now, { told, a, b, old, gain, gap, best, na, nb }) {
  const mids = traceVals(past).slice(-UR_WIN), prev = past.map(e => e[1]).slice(-UR_WIN), n = mids.length;
  const lo = g.dir === "lo", beat = old != null, head = beat ? 9 : told ? 15 : 26, /* room for the word over your best */ top = beat ? old : best ?? Math[lo ? "min" : "max"](...prev, now), has = na != null, all = [...mids, now, top].concat(has ? [a, b] : []), mn = Math.min(...all), span = Math.max(...all) - mn || 1;
  const Y = v => { const t = (v - mn) / span; return head + (91 - head) * (lo ? t : 1 - t); }, f = v => v.toFixed(1), end = Y(now), line = Y(top);
  let t = has ? Math.min(Y(a), Y(b)) : 0, u = has ? Math.max(Y(a), Y(b)) : 9; if (u - t < 14) { const c = (t + u) / 2; t = c - 7; u = c + 7; } // a range of one score still shows
  const bare = v => String(g.fmt(v)).replace(/ [a-z]+$/, "").replace(" · ", " "), lvl = has && g.id === "nback" && na.split(" ")[0] === nb.split(" ")[0] && na.split(" ")[0], cut = v => lvl ? v.split(" ")[1] : v, range = !has ? "" : na === nb ? cut(na) : `${cut(na).replace("%", "")}–${cut(nb)}`;
  const [, big, unit] = ((beat ? gain : gap) || "").match(/^(\S+)(.*)$/) || ["", beat ? "New" : "", ""]; // "−1.8 sec": the number big, its unit small under it
  const thin = beat && line - end < 18, small = beat ? unit || (gain ? "" : "best") : unit + " to your best", num = big && `<b class="urg" style="top:${f(Math.max(beat ? thin ? 20 : 0 : beat ? 16 : told ? 24 : 30, Math.min(beat ? 84 : 70, (end + line) / 2)))}%;--n:${big.length}">${big}${small ? `<small>${small.trim()}</small>` : ""}</b>`;
  const pts = mids.map((v, i) => [n === 1 ? STRIP_NOW : i / (n - 1) * STRIP_NOW, Y(v)]).concat([[100, end]]);
  return `<div class="urng rstrip${beat ? " rsup" : " rsord"}${thin ? " rsthin" : ""}${!beat && big ? " rsgap" : ""}" style="--n:${big.length};--fh:${f(line - end)}" role="img" aria-label="${has ? `Your usual range is ${na} to ${nb}. ` : ""}${beat ? "Your old best" : "Your best"} is ${g.fmt(top)}. This round: ${g.fmt(now)}.">
    <div class="rsb"><div class="rsp">${has ? `<i class="rsu" style="top:${f(t)}%;height:${f(u - t)}%"></i>` : ""}${beat ? `<i class="rspo${thin ? " thin" : ""}" style="top:${f(end)}%;height:${f(line - end)}%"></i>` : ""}<i class="rsbl" style="top:${f(line)}%"></i>${traceLine(pts, n - 1)}<i class="rsnow" style="top:${f(end)}%"></i>${!beat && big ? `<i class="rsdm" style="top:${f(line)}%;height:${f(end - line)}%"></i>` : ""}</div>
    ${num}${beat || told ? "" : `<span class="rsw" style="top:${f(line)}%"><b>best</b> ${bare(top)}</span>`}</div>
    <div class="rsl"><span>${upIs(g) || `${n} rounds ago`}</span>${has ? `<span class="rsk"><b>usual${lvl ? `, ${lvl}` : ""}</b> <strong>${range}</strong></span>` : ""}<span>now</span></div></div>`;
}
