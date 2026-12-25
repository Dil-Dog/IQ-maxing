/* ABOUT THIS FILE
   Results: this round against your usual and your best, on the same drawing as a skill page's (round-trace.js): your last 20 rounds as one calm line that fades in from the left, your usual range a band behind it,
   your best a level line, and this round the one accent stroke at the end, up or down from where you were, with the metal bead on it. Each point of the line is five rounds without their best and worst; the last is this round itself.
   Better is always up, also where less is better; there it says so. Heights are places on a scale, not lengths, so the scale may begin where your scores begin.
   The names stand on the picture itself, on the left, where the line has not begun yet: "best 40" on its line, "usual 27–36" inside the band. No key to look up, no bracket: an ordinary round is no loss, so its main reading is your usual range.
   After a new best the line runs from edge to edge, the ground between the old best and this round is green with the gain on it, and the usual range stands in the row under it.
   A part of results-page.js, which lists it. The look: themes/lab/screens/results-range.css, Greek themes/greek/results.css.
   N-Back is drawn by its levels (the percentage belongs to one level and stands in the ring): the line goes in steps from level to level.
     usualStrip(g, past, now, { a, b, old, gain, best, na, nb })   past = the rounds before this one, oldest first; old = the best before this round, given only when it was beaten;
                                                                    a, b = the ends of the usual range, na, nb = as printed; without them (fewer than 8 rounds) there is no band
*/
const STRIP_NOW = 86; // where the line ends and this round's own stroke begins, in %
function usualStrip(g, past, now, { a, b, old, gain, best, na, nb }) {
  const mids = traceVals(past).slice(-UR_WIN).map(v => g.id === "nback" ? Math.round(v) : v), prev = past.map(e => e[1]).slice(-UR_WIN), n = mids.length;
  const lvl = g.id === "nback", lo = g.dir === "lo", beat = old != null, head = beat || lvl ? 9 : 22, /* room for the word over your best */ top = beat ? old : best ?? Math[lo ? "min" : "max"](...prev, now), has = na != null, all = [...mids, now, top].concat(has ? [a, b] : []), mx = Math.max(...all), pad = !lvl ? 0 : mx > Math.min(...all) ? .5 : 1, mn = Math.min(...all) - pad, span = mx + pad - mn || 1; // a level has a height of its own, and stands in its middle
  const Y = v => { const t = (v - mn) / span; return head + (91 - head) * (lo ? t : 1 - t); }, f = v => v.toFixed(1), end = Y(now), line = Y(top);
  const half = lvl ? .5 : 0; let t = has ? Math.min(Y(a - half), Y(b + half)) : 0, u = has ? Math.max(Y(a - half), Y(b + half)) : 9; if (u - t < 14) { const c = (t + u) / 2; t = c - 7; u = c + 7; } // a range of one score still shows
  const bare = v => String(g.fmt(v)).replace(/ [a-z]+$/, "").replace(/ · .*/, ""), range = !has ? "" : na === nb ? na : lvl ? `${parseInt(na)} to ${nb}` : `${na.replace("%", "")}–${nb}`;
  const [, big, unit] = (beat && gain || "").match(/^(\S+)(.*)$/) || ["", beat ? "New" : "", ""]; // "−1.8 sec": the number big, its unit small under it
  const thin = beat && line - end < 18, small = unit || (gain ? "" : "best"), num = big && `<b class="urg" style="top:${f(Math.max(thin ? 20 : 0, Math.min(84, (end + line) / 2)))}%;--n:${big.length}">${big}${small ? `<small>${small.trim()}</small>` : ""}</b>`;
  // N-Back's names stand each in the height of its own level; a best that is also the usual level is said once
  const same = lvl && has && a <= top && top <= b, lvNames = () => (same ? "" : `<span class="rsw" style="top:${f(line)}%"><b>best</b> ${bare(top)}</span>`) + (has ? `<span class="rsw" style="top:${f((t + u) / 2)}%"><b>${same && a === b ? "best, usual" : "usual"}</b> ${range}</span>` : "");
  const two = range.length > 10, names = lvl && !beat ? lvNames() : beat ? "" : `<span class="rsw" style="top:${f(line)}%"><b>best</b> ${bare(top)}</span>${has ? `<span class="rsus" style="--at:${f((t + u) / 2)}%;--un:${f(line)}%"><b>usual</b><strong${two ? ' class="two"' : ` style="--c:${range.length + range.endsWith("%")}"`}>${two ? range.replace("–", "–<br>") : range}</strong></span>` : ""}`;
  const pts = mids.map((v, i) => [n === 1 ? STRIP_NOW : i / (n - 1) * STRIP_NOW, Y(v)]).concat([[100, end]]);
  return `<div class="urng rstrip${lvl ? " rslv" : ""}${beat ? " rsup" : " rsord"}${thin ? " rsthin" : ""}" style="--n:${big.length};--fh:${f(line - end)}" role="img" aria-label="${has ? `Your usual range is ${na} to ${nb}. ` : ""}${beat ? "Your old best" : "Your best"} is ${bare(top)}. This round: ${bare(now)}.">
    <div class="rsb"><div class="rsp">${has ? `<i class="rsu" style="top:${f(t)}%;height:${f(u - t)}%"></i>` : ""}${beat ? `<i class="rspo${thin ? " thin" : ""}" style="top:${f(end)}%;height:${f(line - end)}%"></i>` : ""}<i class="rsbl" style="top:${f(line)}%"></i>${traceLine(pts, n - 1, lvl)}<i class="rsnow" style="top:${f(end)}%"></i></div>
    ${num}${names}</div>
    <div class="rsl"><span>${upIs(g) || `${n} rounds ago`}</span>${has && beat ? `<span class="rsk"><b>usual</b> <strong>${range}</strong></span>` : ""}<span>now</span></div></div>`;
}
