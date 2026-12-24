/* ABOUT THIS FILE
   Results: this round against your usual and your best, on the same drawing as a skill page's (round-trace.js): your last 20 rounds as one calm line that fades in from the left, your usual range a band behind it,
   your best a level line, and this round the one accent stroke at the end, up or down from where you were, with the metal bead on it. Each point of the line is five rounds without their best and worst; the last is this round itself.
   Better is always up, also where less is better; there it says so. Heights are places on a scale, not lengths, so the scale may begin where your scores begin.
   After a new best the ground between the old best and this round is green, with the gain beside it.
   The words stand at the left end, each on the line or band it names. A part of results-page.js, which lists it. The look: themes/lab/screens/results-range.css, Greek themes/greek/results.css.
     usualStrip(g, past, now, { a, b, old, gain, best, na, nb })   past = the rounds before this one, oldest first; old = the best before this round, given only when it was beaten;
                                                                    a, b = the ends of the usual range, na, nb = as printed; without them (fewer than 8 rounds) there is no band
*/
const STRIP_NOW = 86; // where the line ends and this round's own stroke begins, in %
// moves the words apart: ys = wished heights in %, from the top down; each pair keeps the room its two words need
function stripSpread(ys, room) {
  const y = ys.slice(); for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + room[i - 1]);
  if (y.length && y[y.length - 1] > 88) { y[y.length - 1] = 88; for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - room[i]); } return y;
}
function usualStrip(g, past, now, { a, b, old, gain, best, na, nb }) {
  const mids = traceVals(past).slice(-UR_WIN), prev = past.map(e => e[1]).slice(-UR_WIN), n = mids.length;
  const lo = g.dir === "lo", beat = old != null, top = beat ? old : best ?? Math[lo ? "min" : "max"](...prev, now), has = na != null, all = [...mids, now, top].concat(has ? [a, b] : []), mn = Math.min(...all), span = Math.max(...all) - mn || 1;
  const Y = v => { const t = (v - mn) / span; return 9 + 82 * (lo ? t : 1 - t); }, f = v => v.toFixed(1), end = Y(now), line = Y(top);
  let t = has ? Math.min(Y(a), Y(b)) : 0, u = has ? Math.max(Y(a), Y(b)) : 9; if (u - t < 14) { const c = (t + u) / 2; t = c - 7; u = c + 7; } // a range of one score still shows
  const bare = v => String(g.fmt(v)).replace(/ [a-z]+$/, "").replace(" · ", " "), lvl = has && g.id === "nback" && na.split(" ")[0] === nb.split(" ")[0] && na.split(" ")[0], cut = v => lvl ? v.split(" ")[1] : v, range = !has ? "" : na === nb ? cut(na) : `${cut(na).replace("%", "")}–${cut(nb)}`;
  const [, big, unit] = (gain || "").match(/^(\S+)(.*)$/) || ["", "New", ""]; // "−1.8 sec": the number big, its unit small after it
  const words = [[has && Math.abs(line - t) < 14 ? Math.max(12, t - 13) : line, beat ? "" : `<b>best</b> <span class="rswn">${bare(top)}</span>`, "rsw1"], [(t + u) / 2, has && `<b>usual${lvl ? `<i class="rslv">, ${lvl}</i>` : ""}</b> <span class="rswn">${range}</span>`, "rsw2"]].filter(w => w[1]);
  const at = stripSpread(beat ? [Math.max(20, (end + line) / 2), ...words.map(w => w[0])] : words.map(w => w[0]), [beat ? 32 : 24]), say = words.map((w, i) => [at[i + (beat ? 1 : 0)], w[1], w[2]]);
  const pts = mids.map((v, i) => [n === 1 ? STRIP_NOW : i / (n - 1) * STRIP_NOW, Y(v)]).concat([[100, end]]);
  return `<div class="urng rstrip${beat ? " rsup" : " rsord"}${Math.max(range.length, bare(top).length) > 6 ? " rswide" : ""}" role="img" aria-label="${has ? `Your usual range is ${na} to ${nb}. ` : ""}${beat ? "Your old best" : "Your best"} is ${g.fmt(top)}. This round: ${g.fmt(now)}.">
    <div class="rsb"><div class="rsp">${has ? `<i class="rsu" style="top:${f(t)}%;height:${f(u - t)}%"></i>` : ""}${beat ? `<i class="rspo${line - end < 30 ? " thin" : ""}" style="top:${f(end)}%;height:${f(line - end)}%"></i>` : ""}<i class="rsbl" style="top:${f(line)}%"></i>${traceLine(pts, n - 1)}<i class="rsnow" style="top:${f(end)}%"></i></div>
    ${beat ? `<b class="urg" style="top:${f(at[0])}%;--n:${big.length + (unit || !gain ? 2 : 0)}">${big}${unit || !gain ? `<small>${unit.trim() || "best"}</small>` : ""}</b>` : ""}${say.map(([y, w, c]) => `<span class="rsw ${c}" style="top:${f(y)}%">${w}</span>`).join("")}</div>
    <div class="rsl"><span>${n} rounds ago${upIs(g) && ". " + upIs(g)}</span><span>now</span></div></div>`;
}
