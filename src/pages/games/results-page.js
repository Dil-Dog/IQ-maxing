/* ABOUT THIS FILE
   The results screen (Lab and Greek): the red ring with the score, one verdict line, your usual range, then the next game.
   No boxes: only things you tap have a shape. Greek draws a laurel for the ring (themes/greek/results.css).
     earlyLine()   the headline of a round played before there is a usual range: a plain fact about this round
     usualRange()  the band picture: the middle half of your last 20 rounds, a small column for every score you got (taller = more often), and this round as the dot that lands on top of them; a game with only a few possible scores gets one solid
                   bar for each score instead (usualBars)
                   Lab draws the rounds as a line instead (results-strip.js), and marks the range on the dial too
     placeLine()   the headline of an ordinary round: the most telling true thing about it
     resultPage()  the whole screen as HTML; wireResult() makes its keys work
*/
const UR_NEED = 8, UR_WIN = 20;
// "41 pts" becomes a big 41 with a small pts under it; "9/12" becomes 9, of 12
function ringScore(g, v) {
  const s = String(g.fmt(v)), m = s.match(/^([\d.:]+(?:-back)?)(\/| · |\s+|(?=s$))(.+)$/);
  return m ? [m[1], m[2] === "/" ? "of " + m[3] : m[3] === "s" ? "seconds" : m[3] === "pts" ? "points" : m[3]] : [s, ""];
}
const urNum = (g, v) => g.id === "nback" ? String(g.fmt(v)).replace(" · ", " ") : ringScore(g, g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v * 2) / 2)[0];
const urCut = (a, p) => { const s = a.slice().sort((x, y) => x - y), i = (s.length - 1) * p, f = Math.floor(i); return s[f] + (s[Math.ceil(i)] - s[f]) * (i - f); };
// better is always to the right, also in games where less is better
// a new best: how much better than the old one, short enough for the range line (N-Back's level and accuracy don't subtract)
function bestGain(g, old, now) {
  if (g.id === "nback" || old == null) return "";
  const time = /:/.test(g.fmt(10)), a = time ? Math.round(old) : old, b = time ? Math.round(now) : now, d = Math.round(Math.abs(a - b) * 10) / 10;
  return d ? (g.dir === "lo" ? "−" : "+") + d + (time || g.id === "schulte" ? " sec" : "") : "";
}
// equal scores (or too close to tell apart on the line) stand on each other: [[place on the line, how many], ...]
function urPiles(xs) {
  const out = [];
  xs.slice().sort((a, b) => a - b).forEach(x => { const p = out[out.length - 1]; if (p && x - p.at < 2) { p.xs.push(x); } else out.push({ at: x, xs: [x] }); });
  return out.map(p => [p.xs.reduce((a, b) => a + b, 0) / p.xs.length, p.xs.length]);
}
// how far apart two scores are, in the game's own units: "3", "12 sec", "1:04"; "" when it can't be said that way
function gapOf(g, a, b) {
  if (g.id === "nback") return "";
  const time = /:/.test(g.fmt(10)), d = Math.round(Math.abs(a - b) * (time ? 1 : 10)) / (time ? 1 : 10);
  return d ? (time && d >= 60 ? g.fmt(d) : d) + (time && d < 60 || g.id === "schulte" ? " sec" : "") : "";
}
// a round under your usual range: "3 short of usual", "12 sec over usual"
const shortOf = (g, edge, now) => { const d = gapOf(g, edge, now); return d && d + (g.dir === "lo" ? " over usual" : " short of usual"); };
// too few rounds for a usual range, and no best: close to the best says how close, else better than last time, else its place among all rounds
function earlyLine(g, prev, score, best) {
  const d = Math.abs(best - score), gap = d <= Math.max(1, Math.abs(best) * .1) && gapOf(g, best, score); if (gap) return gap + " off your best";
  if (prev.length && betterScore(g.id, score, prev[prev.length - 1], g.dir)) return "Better than last time";
  const n = prev.length + 1, place = prev.filter(v => betterScore(g.id, v, score, g.dir)).length + 1; return place <= Math.ceil(n / 2) ? `${ordinal(place)} best of ${n}` : `${n} rounds played`;
}
// an ordinary round, said by the best true thing about it, on two lines: it beat most of your last rounds, or every one of the latest few, or the last one; else it is right on your usual.
// null when none of these fits (verdict: 1 above your usual range, 0 in it)
function placeLine(g, prev, score, verdict) {
  const last = prev.slice(-UR_WIN), n = last.length, won = v => betterScore(g.id, score, v, g.dir), beat = last.filter(won).length, back = last.slice().reverse(), run = back.findIndex(v => !won(v));
  if (beat > n / 2) return [`Better than ${beat}`, `of your last ${n}`];
  if (run > 2) return ["Your best", `in ${run + 1} rounds`];
  if (run > 0) { const d = gapOf(g, back[0], score); return [d ? `${d} ${g.id === "pairs" ? "fewer" : g.dir === "lo" ? "faster" : "more"}` : "Better", "than last time"]; }
  return verdict ? null : ["Right on", "your usual"];
}
// few whole-number scores (Digit Span's 5, 6, 7): one wide column each, a solid bar for the rounds there, the usual range behind whole columns
const URC_MAX = 7;
function urColumns(g, prev, now) {
  if (g.id === "nback" || g.id === "schulte" || /:/.test(g.fmt(10)) || prev.length < UR_NEED) return null;
  const all = [...prev, now]; if (!all.every(Number.isInteger)) return null;
  let mn = Math.min(...all), mx = Math.max(...all); if (mx - mn >= URC_MAX) return null;
  while (mx - mn < 2) { if (mn > 0) mn--; else mx++; }
  const cols = Array.from({ length: mx - mn + 1 }, (_, i) => mn + i); return g.dir === "lo" ? cols.reverse() : cols;
}
function usualBars(g, prev, now, cols, a, b, old) {
  const n = v => prev.filter(x => x === v).length, most = Math.max(...cols.map(n)), i = [a, b].map(v => cols.indexOf(v)).sort((x, y) => x - y), w = 100 / cols.length;
  return `<div class="urc" style="--most:${most}"><i class="urb" style="left:${(i[0] * w).toFixed(2)}%;right:${((cols.length - 1 - i[1]) * w).toFixed(2)}%"></i>${cols.map(v => `<span style="--n:${n(v)}">${v === now ? `<i class="urd"></i>` : ""}<i class="urk${v === old ? " old" : ""}"></i></span>`).join("")}</div>
    <div class="urcl">${cols.map(v => `<span${v === now ? ' class="on"' : ""}>${urNum(g, v)}</span>`).join("")}</div>`;
}
// old = the best before this round, given only when this round beat it: the dots at that score turn black, with the gain in red after them
// counted = the line above already says how many rounds, so the picture's own words leave the number out
function usualRange(g, past, now, old, counted, best) {
  const prev = past.filter(e => !e[2]).map(e => e[1]).slice(-UR_WIN), lo = g.dir === "lo";
  if (prev.length < UR_NEED) return { n: prev.length, html: S().skin !== "greek" && prev.length > 2 ? usualStrip(g, prev, now, { old, gain: old != null && bestGain(g, old, now), best }) : "" }; // before there is a range Lab shows the rounds alone, Greek nothing
  let mn = Math.min(...prev, now, old ?? now), mx = Math.max(...prev, now, old ?? now); if (mn === mx) { mn -= 1; mx += 1; }
  const X = v => { const t = (v - mn) / (mx - mn); return +((lo ? 1 - t : t) * 100).toFixed(2); };
  const cols = urColumns(g, prev, now), rd = v => cols ? Math.round(v) : g.id === "nback" || g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v * 2) / 2, cut = p => rd(urCut(prev, p)), a = cut(.25), b = cut(.75) /* drawn where its words say */;
  let l = Math.min(X(a), X(b)), r = Math.max(X(a), X(b)); if (r - l < 5) { const c = Math.max(2.5, Math.min(97.5, (l + r) / 2)); l = c - 2.5; r = c + 2.5; }
  const na = urNum(g, a), nb = urNum(g, b), lvl = na.split(" ")[0], mid = g.id === "nback" && nb.startsWith(lvl + " ") && na !== nb ? `usually ${na.replace("%", "")}–${nb.split(" ")[1]}` : na === nb ? `usually ${na}` : `usually ${lo ? nb : na}–${lo ? na : nb}`;
  // words under the line: the range under its band, the two ends only where they don't run into it (7.9px a letter on a 329px line)
  const pc = t => t.length * 7.9 / 329 * 100, half = pc(mid) / 2, at = Math.max(half, Math.min(100 - half, (l + r) / 2));
  const e1 = urNum(g, lo ? mx : mn), e2 = urNum(g, lo ? mn : mx), same = na === nb && na;
  // an end's words are centered under its dot; long ones start at the edge instead
  const end = t => t.length > 4 ? pc(t) - 4.8 : pc(t) / 2, fit1 = e1 !== same && end(e1) + 3 < at - half, fit2 = e2 !== same && 100 - end(e2) - 3 > at + half;
  const x = X(now), verdict = x > r + .01 ? 1 : x < l - .01 ? -1 : 0;
  const short = verdict < 0 ? shortOf(g, lo ? b : a, now) : "", gain = old != null && bestGain(g, old, now);
  if (S().skin !== "greek") return { n: prev.length, ready: true, a, b, verdict, short, na, nb, html: usualStrip(g, prev, now, { a, b, old, gain, best, na, nb }) };
  const piles = urPiles(prev.map(X)), under = Math.max(0, ...piles.filter(p => Math.abs(p[0] - x) < 5.6).map(p => p[1])) /* the big dot is wider than a pile: it stands clear of the ones beside it */, most = Math.max(...piles.map(p => p[1]), under);
  const atOld = old != null ? X(old) : null;
  return { n: prev.length, ready: true, a, b, verdict, short, html: `<div class="urng" role="img" aria-label="Your usual range is ${na} to ${nb}. This round: ${g.fmt(now)}.">
    <span class="urh">${counted ? cols ? mid[0].toUpperCase() + mid.slice(1).replace("–", " to ") : "Taller: more rounds at that score" : `Your last ${prev.length} rounds${cols ? `, ${mid}` : ""}`}${gain ? `<b class="urg">${gain}</b>` : ""}</span>
    ${cols ? usualBars(g, prev, now, cols, a, b, old) : `<div class="urx${most > 5 ? " tall" : ""}" style="--most:${most}"><i class="urb" style="left:${l < 1 ? "-16px" : l.toFixed(2) + "%"};right:${r > 99 ? "-16px" : (100 - r).toFixed(2) + "%"}"></i>${piles.map(([at, n]) => `<i class="urt${atOld != null && Math.abs(at - atOld) < 1 ? " old" : ""}" style="left:${at.toFixed(2)}%;--n:${n}"></i>`).join("")}${old != null ? `<i class="uro" style="left:${atOld}%;width:${(x - atOld).toFixed(2)}%"></i>` : ""}<i class="urd${x >= l && x <= r ? " in" : ""}" style="left:${x}%;--n:${under}"></i></div>
    <div class="url">${fit1 ? `<span${e1.length > 4 ? ' class="wide"' : ""}>${e1}</span>` : ""}<span class="um" style="left:${at.toFixed(1)}%">${mid}</span>${fit2 ? `<span class="ue${e2.length > 4 ? " wide" : ""}">${e2}</span>` : ""}</div>`}</div>` };
}
// games with a published test: one line, a small curve and where this round sits on it
function normLine(g, m, score, extra) {
  const N = NORMS[g.modes ? g.id + "." + m : g.id]; if (!N || (N.maxLvl && extra && extra.lvl > N.maxLvl)) return "";
  const x = N.raw && extra ? extra.raw : score;
  return `<div class="rnorm">${bellSvg(N, x)}<div><b>${ordinal(normPct(N, x))} percentile</b><span>of adults, ${N.test.replace(/ \(.*/, "")}</span></div><a href="#progress" data-norms="1">Sources</a></div>`;
}
@include pages/games/results-strip.js
const NEXT_ARW = `<i class="rgo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></i>`;
// Today's Six are done: this card takes Up Next's place and goes to Today. Nothing is left to do, so it is graphite. On the round that
// finished them (fresh) it is the high point of the day: the ticks land one by one, then the headline fills the card's width.
const SIX_OK = `<svg class="rok" viewBox="0 0 12 12"><path d="M2.5 6.4 5 8.8l4.5-5.4"/></svg>`;
function sixCard(picks, fresh) {
  const n = daysPlayed(), up = beatUsual(picks);
  return `<button type="button" class="rnext rsix${fresh ? " fresh" : ""}" id="rsix" aria-label="Six of six done today. Back to Today"><span class="rsi" aria-hidden="true">${picks.map((p, i) => `<i style="--i:${i}">${gameIco(p.id, "gico")}${SIX_OK}</i>`).join("")}</span><b class="rsh">Six of six</b><span class="rsd"><b>Day ${n}</b>${up ? `<span>${up} above your usual</span>` : ""}</span><span class="rtd">Today</span></button>`;
}
// a new best: dots like the planet's thrown off all round the disc, smaller and paler the farther they get; none where the words stand
function bestDots() {
  let out = ""; const N = 44;
  for (let k = 0; k < 6; k++) for (let i = 0; i < N; i++) {
    const a = (i + (k & 1) / 2) * 2 * Math.PI / N, r = 70 + k * 5.6 + (k * k) * .35, x = Math.sin(a) * r, y = -Math.cos(a) * r, wave = .62 + .38 * Math.sin(a * 5 + k * .9), s = (1.75 - k * .2) * wave; if (y > 48 || y < -71 || s < .35) continue;
    out += `<circle cx="${(60 + x).toFixed(1)}" cy="${(60 + y).toFixed(1)}" r="${s.toFixed(2)}" opacity="${((1 - k * .13) * Math.min(1, (y + 76) / 12)).toFixed(2)}"/>`;
  }
  return `<svg class="burst" viewBox="0 0 120 120" aria-hidden="true">${out}</svg>`;
}
// how much of the ring is filled: this score's share of your best (the tick at the top); where less is better, your best's share of this score. N-Back's score is two numbers: all of it
const lessIsBetter = g => g.dir === "lo" && S().skin !== "greek";
const ringShare = (g, score, best) => lessIsBetter(g) ? score > 0 && best > 0 ? Math.min(1, best / score) : 1 : g.dir === "lo" || g.rank || !(best > 0) || !(score >= 0) ? 1 : Math.min(1, score / best);
@include pages/games/results-dial.js
@include pages/games/results-day.js
function resultPage(g, m, score, note, extra, past, r, sig) {
  const best = r.isBest && !r.first, old = past.map(histBest).reduce((a, b) => a == null || betterScore(g.id, b, a, g.dir) ? b : a, null);
  const prev = past.filter(e => !e[2]).map(e => e[1]), top = !best && !r.first && score === r.best;
  // how many of the last rounds reached this same best
  const often = top ? prev.slice(-UR_WIN).filter(v => v === score).length : 0;
  const ur = usualRange(g, past, score, best ? old : null, often, r.best), [num, unit] = ringScore(g, score), more = UR_NEED - ur.n, level = top && prev.filter(v => v === score).length <= 3, early = !ur.ready && !best && !top && !r.first ? earlyLine(g, prev, score, r.best) : "";
  const say2 = v => g.fmt(v).replace(/ pts$/, " points");
  const place = ur.ready && ur.verdict >= 0 && !best && !top && !r.first && placeLine(g, prev, score, ur.verdict);
  const say = place ? place.join(" ") : r.first ? "First score" : best ? "New personal best" : top ? "Matched your best" : early || [ur.short || "Below your usual", "About your usual", "Above your usual"][ur.verdict + 1];
  const toBest = gapOf(g, r.best, score), full = best || top || r.first, share = full ? 1 : ringShare(g, score, r.best);
  // the dial carries the usual range where it shows a share of your best
  const lab = S().skin !== "greek", dial = lab && ur.ready && share < 1 && { from: ringShare(g, g.dir === "lo" ? ur.b : ur.a, r.best), to: ringShare(g, g.dir === "lo" ? ur.a : ur.b, r.best) };
  const sub = best ? `Your old best was ${say2(old)}` : r.first ? `${UR_NEED} rounds set your usual range` : top ? often ? ur.n > 1 ? `Reached in ${often} of your last ${ur.n} rounds` : "" : ur.n ? `First time in more than ${ur.n} rounds` : "" : dial ? `You usually get ${ur.na === ur.nb ? ur.na : `${ur.na} to ${ur.nb}`}. Your best is ${urNum(g, r.best)}` : early.endsWith("off your best") ? "" : toBest ? `${toBest} ${g.dir === "lo" ? "off" : "short of"} your best, ${say2(r.best)}` : `Your best is ${say2(r.best)}`;
  const tail = ur.ready || r.first ? "" : more > 1 ? `${more - 1} more round${more === 2 ? " sets" : "s set"} your usual range` : "Your usual range shows next time";
  const di = dayInfo(), mine = di.picks.some(p => p.id === g.id), nx = di.doneN < di.picks.length ? di.next : null, last = !nx && mine && !past.some(e => todayKey(new Date(e[0])) === todayKey());
  if (note && note.startsWith(num + " of ")) note = note.replace(/^[\d.]+ of \d+( correct)?( · )?/, ""); // the ring already says it
  if (note && new RegExp(`^(you reached )?${num.replace(/\W/g, "\\$&")} (points|digits|pts)\\b[^·]*$`, "i").test(note)) note = "";
  const mode = g.modes ? g.modes.find(x => x.k === m).label : "";
  if (last && lab) return sixPage(g, di.picks, num, say, best);
  const burst = best ? bestDots() : "";
  return `<div class="panel result rpage hasnext${best ? " isbest" : level ? " islevel" : ""}${last ? " islast" : ""}${dial ? " rpdial" : ""}"><span class="rsig">Round complete${sig}</span>
    <div class="scorewrap">${ringSvg(share, share < 1, dial)}${burst}<div class="rscore" style="--n:${num.length}"><b id="scoreN">${num}</b>${unit ? `<span>${unit}</span>` : ""}${mode ? `<em>${mode}</em>` : ""}</div></div>
    <h3 class="rsay${!(place && lab) && say.length > 17 ? " long" : ""}${place ? " two" : ""}" style="--n:${say.length}">${place ? place.join(" <br>") : say}</h3>
    <p class="rsub">${note ? `<span>${note[0].toUpperCase() + note.slice(1).replace(/\.$/, "")}</span>` : ""}${[sub, tail].filter(Boolean).map(t => `<span>${t}</span>`).join("")}</p>
    ${ur.html}${normLine(g, m, score, extra)}
    <div class="olb" data-olb></div>
    ${nx ? `<button type="button" class="rnext" id="rnext" data-next="${nx.id}" aria-label="Up next: ${nx.name}, ${catOf(nx.cat).name}">${heroArt(nx.id)}${gameIco(nx.id, "gico")}<span class="rnt"><span>Up next</span><b style="--n:${Math.max(...nx.name.split(" ").map(w => w.length))}">${nx.name}</b><span>${di.doneN} of ${di.picks.length} done today</span></span>${NEXT_ARW}</button>` : sixCard(di.picks, last)}
    <div class="rkeys"><button class="btn" id="again">Play again</button><button class="btn" id="home">All games</button></div></div>`;
}
function wireResult(stage, g, score) {
  const nx = $("#rnext", stage);
  if (nx) nx.onclick = () => { if (nx.dataset.next === "mate") S().modes.mate = "rush"; go(nx.dataset.next, nx); }; // a daily Mate Finder is always Puzzle Rush
  const six = $("#rsix", stage);
  if (six) { six.onclick = () => go("", six); const h = $("#home", stage); h.textContent = "All games"; h.onclick = () => { location.hash = "games"; }; }
  (nx || six).focus({ preventScroll: true });
  countUp($("#scoreN", stage), score, v => ringScore(g, v)[0]);
}
// the focus outline on results is only for people using a real keyboard
addEventListener("keydown", e => { if (e.key === "Tab") document.documentElement.classList.add("kb"); });
addEventListener("pointerdown", () => document.documentElement.classList.remove("kb"));
