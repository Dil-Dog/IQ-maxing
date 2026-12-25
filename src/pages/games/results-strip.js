/* ABOUT THIS FILE
   Results: this round against your usual and your best, on the same drawing as a skill page's (round-trace.js): your last 20 rounds as one calm line that fades in from the left, your usual range a band behind it,
   your best a level line, and this round the one accent stroke at the end, up or down from where you were, with the metal bead on it. Each point of the line is five rounds without their best and worst; the last is this round itself.
   Better is always up, also where less is better; there it says so. Heights are places on a scale, not lengths, so the scale may begin where your scores begin.
   The names stand on the picture itself, on the left, where the line has not begun yet: "best 40" on its line, "usual 27–36" inside the band. No key to look up, no bracket: an ordinary round is no loss, so its main reading is your usual range.
   After a new best the line runs from edge to edge, the ground between the old best and this round is green with the gain on it, and the usual range stands in the row under it.
   A part of results-page.js, which lists it. The look: themes/lab/screens/results-range.css, Greek themes/greek/results.css.
   N-Back's level and percentage are one number (2-back at 86% is 2.85), drawn in the game's own order when more than one level is in play (a round under 50% ranks under the level before it), so a better round always stands higher.
     nbNames(g, a, b)       the ends of N-Back's usual range as printed: "3-back" over "43–71%", or "2-back 86%" over "to 3-back 57%"
     usualStrip(g, past, now, { a, b, old, gain, best, na, nb })   past = the rounds before this one, oldest first; old = the best before this round, given only when it was beaten;
                                                                    a, b = the ends of the usual range, na, nb = as printed; without them (fewer than 8 rounds) there is no band
*/
const STRIP_NOW = 86; // where the line ends and this round's own stroke begins, in %
function nbNames(g, a, b) {
  const [[la, pa], [lb, pb]] = [a, b].map(v => g.fmt(v).split(" · ")); return la === lb ? { na: la, nb: pa === pb ? pa : `${parseInt(pa)}–${pb}` } : { na: `${la} ${pa}`, nb: `to ${lb} ${pb}` };
}
function usualStrip(g, past, now, { a, b, old, gain, best, na, nb }) {
  const lvl = g.id === "nback", own = lvl && new Set([...past.map(e => e[1]).slice(-UR_WIN), now, old ?? best ?? now].map(Math.floor)).size > 1, H = v => own && v != null ? g.rank(v) : v; // the height of a score
  const mids = traceVals(past.map(e => [e[0], H(e[1])])).slice(-UR_WIN), prev = past.map(e => H(e[1])).slice(-UR_WIN), n = mids.length;
  const lo = g.dir === "lo", beat = old != null, head = beat ? 9 : 22, /* room for the word over your best */ first = beat ? old : best ?? null, top = first == null ? Math[lo ? "min" : "max"](...prev, H(now)) : H(first), has = na != null, all = [...mids, H(now), top].concat(has ? [H(a), H(b)] : []), mx = Math.max(...all), low = Math.min(...all), far = g.id === "coding" && !beat && H(now) < Math.min(...mids, has ? H(a) : top) * .7 /* Symbol Code, a round far below all the others: the scale begins at 0, so the drop is as deep as it was and no deeper */, mn = far ? 0 : low, span = mx - mn || 1;
  const Y = v => { const t = (v - mn) / span; return head + (91 - head) * (lo ? t : 1 - t); }, f = v => v.toFixed(1), end = Y(H(now)), line = Y(top);
  let t = has ? Math.min(Y(H(a)), Y(H(b))) : 0, u = has ? Math.max(Y(H(a)), Y(H(b))) : 9; if (u - t < 14) { const c = (t + u) / 2; t = c - 7; u = c + 7; } // a range of one score still shows
  const bare = v => String(g.fmt(v)).replace(/ [a-z]+$/, "").replace(" · ", " "), range = !has ? "" : lvl ? `${na}|${nb}` : na === nb ? na : `${na.replace("%", "")}–${nb}`, topName = bare(first ?? top);
  const [, big, unit] = (beat && gain || "").match(/^(\S+)(.*)$/) || ["", beat ? "New" : "", ""]; // "−1.8 sec": the number big, its unit small under it
  const thin = beat && line - end < 18, small = unit || (gain ? "" : "best"), num = big && `<b class="urg" style="top:${f(Math.max(thin ? 20 : 0, Math.min(84, (end + line) / 2)))}%;--n:${big.length}">${big}${small ? `<small>${small.trim()}</small>` : ""}</b>`;
  const two = range.length > 10, names = beat ? "" : `<span class="rsw" style="top:${f(line)}%"><b>best</b> ${topName}</span>${has ? `<span class="rsus" style="--at:${f((t + u) / 2)}%;--un:${f(line)}%"><b>usual</b><strong${two ? ' class="two"' : ` style="--c:${range.length + range.endsWith("%")}"`}>${two ? lvl ? range.replace("|", "<br>") : range.replace("–", "–<br>") : range}</strong></span>` : ""}`;
  const meet = mids.some(v => Math.abs(Y(v) - line) < 7); // your rounds run along your best (one very low round squeezes them together): its line is dashed, so they show through
  const pts = mids.map((v, i) => [n === 1 ? STRIP_NOW : i / (n - 1) * STRIP_NOW, Y(v)]).concat([[100, end]]);
  return `<div class="urng rstrip${lvl ? " rslv" : ""}${beat ? " rsup" : " rsord"}${thin ? " rsthin" : ""}${meet ? " rsmeet" : ""}" style="--n:${big.length};--fh:${f(line - end)}" role="img" aria-label="${has ? `Your usual range is ${lvl ? range.replace("|", " ") : `${na} to ${nb}`}. ` : ""}${beat ? "Your old best" : "Your best"} is ${topName}. This round: ${bare(now)}.">
    <div class="rsb"><div class="rsp">${has ? `<i class="rsu" style="top:${f(t)}%;height:${f(u - t)}%"></i>` : ""}${beat ? `<i class="rspo${thin ? " thin" : ""}" style="top:${f(end)}%;height:${f(line - end)}%"></i>` : ""}<i class="rsbl" style="top:${f(line)}%"></i>${traceLine(pts, n - 1)}<i class="rsnow" style="top:${f(end)}%"></i></div>
    ${num}${names}</div>
    <div class="rsl"><span>${upIs(g) || `${n} rounds ago`}</span>${has && beat ? `<span class="rsk"><b>usual</b> <strong>${range.replace("|", " ")}</strong></span>` : ""}<span>now</span></div></div>`;
}
