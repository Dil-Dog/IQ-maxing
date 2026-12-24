/* ABOUT THIS FILE
   Results in the Lab look: this round against your usual and your best, on the same kind of picture as a skill page's row (round-trace.js): your last 20 rounds as 20 slim level marks,
   each at the height of its score, your usual range a band behind them, your best a level line, and this round the one strong mark at the end, in the accent. An ordinary round gets it too: the numbers of your best and your usual range stand here, not in a sentence. Better is always up, also where less is better; there it says so.
   Heights are places on a scale, not lengths, so the scale may begin where your scores begin. After a new best the ground between the old best and this round is green, with the gain beside it.
   The words stand at the left end, each on the line or band it names, and the plot runs on to the right edge of the page. A part of results-page.js, which lists it. The look: themes/lab/screens/results-range.css.
     usualStrip(g, prev, now, { a, b, old, gain, best, na, nb })   old = the best before this round, given only when it was beaten; a, b = the ends of the usual range, na, nb = as printed; without them (fewer than 8 rounds) there is no band
*/
// moves the words apart: ys = wished heights in %, from the top down; each pair keeps the room its two words need
function stripSpread(ys, room) {
  const y = ys.slice(); for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + room[i - 1]);
  if (y.length && y[y.length - 1] > 88) { y[y.length - 1] = 88; for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - room[i]); } return y;
}
function usualStrip(g, prev, now, { a, b, old, gain, best, na, nb }) {
  const lo = g.dir === "lo", beat = old != null, top = beat ? old : best ?? Math[lo ? "min" : "max"](...prev, now), has = na != null, all = [...prev, now, top].concat(has ? [a, b] : []), mn = Math.min(...all), span = Math.max(...all) - mn || 1;
  const Y = v => { const t = (v - mn) / span; return 9 + 82 * (lo ? t : 1 - t); }, f = v => v.toFixed(1), n = prev.length, end = Y(now), line = Y(top);
  let t = has ? Math.min(Y(a), Y(b)) : 0, u = has ? Math.max(Y(a), Y(b)) : 9; if (u - t < 8) { const c = (t + u) / 2; t = c - 4; u = c + 4; } // a range of one score still shows
  const bare = v => String(g.fmt(v)).replace(/ [a-z]+$/, "").replace(" · ", " "), lvl = has && g.id === "nback" && na.split(" ")[0] === nb.split(" ")[0] && na.split(" ")[0], cut = v => lvl ? v.split(" ")[1] : v, range = !has ? "" : na === nb ? cut(na) : `${cut(na).replace("%", "")}–${cut(nb)}`;
  const [, big, unit] = (gain || "").match(/^(\S+)(.*)$/) || ["", "New", ""]; // "−1.8 sec": the number big, its unit small under it
  const words = [[line, beat ? "" : `<b>best</b> <span class="rswn">${bare(top)}</span>`, "rsw1"], [(t + u) / 2, has && `<b>usual${lvl ? `<i class="rslv">, ${lvl}</i>` : ""}</b> <span class="rswn">${range}</span>`, "rsw2"]].filter(w => w[1]);
  const at = stripSpread(beat ? [Math.max(20, (end + line) / 2), ...words.map(w => w[0])] : words.map(w => w[0]), [beat ? 32 : 24]), say = beat ? words.map((w, i) => [at[i + 1], w[1], w[2]]) : words.map((w, i) => [at[i], w[1], w[2]]);
  return `<div class="urng rstrip${beat ? " rsup" : " rsord"}${Math.max(range.length, bare(top).length) > 6 ? " rswide" : ""}" role="img" aria-label="${has ? `Your usual range is ${na} to ${nb}. ` : ""}${beat ? "Your old best" : "Your best"} is ${g.fmt(top)}. This round: ${g.fmt(now)}.">
    <div class="rsb"><div class="rsp" style="--slot:${f(96 / n)}%">${has ? `<i class="rsu" style="top:${f(t)}%;height:${f(u - t)}%"></i>` : ""}${beat ? `<i class="rspo" style="top:${f(end)}%;height:${f(line - end)}%"></i>` : ""}<i class="rsbl" style="top:${f(line)}%"></i>${prev.map((v, i) => `<i class="rsm" style="left:${f(i / n * 96)}%;top:${f(Y(v))}%"></i>`).join("")}<i class="rsnow" style="top:${f(end)}%"></i></div>
    ${beat ? `<b class="urg" style="top:${f(at[0])}%;--n:${big.length}">${big}${unit || !gain ? `<small>${unit.trim() || "best"}</small>` : ""}</b>` : ""}${say.map(([y, w, c]) => `<span class="rsw ${c}" style="top:${f(y)}%">${w}</span>`).join("")}</div>
    <div class="rsl"><span>${n} rounds ago${lo ? g.id === "pairs" ? ". Up is fewer" : ". Up is faster" : ""}</span><span>now</span></div></div>`;
}
