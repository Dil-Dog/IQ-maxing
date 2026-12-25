/* ABOUT THIS FILE
   The results screen (Lab and Greek): the red ring with the score, one verdict line, your usual range, then the next game.
   No boxes: only things you tap have a shape. Greek draws a laurel for the ring (themes/greek/results.css).
     earlyLine()   the headline of a round played before there is a usual range: a plain fact about this round
     usualRange()  the middle half of your last 20 rounds, drawn with your line of rounds, your best and this round (results-strip.js)
     placeLine()   the headline of an ordinary round: the most telling true thing about it
     resultPage()  the whole screen as HTML; wireResult() makes its keys work
*/
const UR_NEED = 8, UR_WIN = 20;
// "41 pts" becomes a big 41 with a small pts under it; "9/12" becomes 9, of 12
function ringScore(g, v) {
  const s = String(g.fmt(v)), m = s.match(/^([\d.:]+(?:-back)?)(\/| · |\s+|(?=s$))(.+)$/);
  return m ? [m[1], m[2] === "/" ? "of " + m[3] : m[3] === "s" ? "seconds" : m[3] === "pts" ? "points" : m[3]] : [s, ""];
}
const urNum = (g, v) => ringScore(g, g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v * 2) / 2)[0];
const urCut = (a, p) => { const s = a.slice().sort((x, y) => x - y), i = (s.length - 1) * p, f = Math.floor(i); return s[f] + (s[Math.ceil(i)] - s[f]) * (i - f); };
// a new best: how much better than the old one, short enough for the range line (N-Back: in percent on the same level, or in levels)
function bestGain(g, old, now) {
  if (old == null) return ""; if (g.id === "nback") { const up = Math.floor(now) - Math.floor(old), pc = Math.round((now - old) * 101); return up > 0 ? `+${plural(up, "level")}` : up < 0 ? "" : `+${pc}%`; }
  const time = /:/.test(g.fmt(10)), a = time ? Math.round(old) : old, b = time ? Math.round(now) : now, d = Math.round(Math.abs(a - b) * 10) / 10;
  return d ? (g.dir === "lo" ? "−" : "+") + (time && d >= 60 ? g.fmt(d) : d + (time || g.id === "schulte" ? " sec" : "")) : "";
}
// how far apart two scores are, in the game's own units: "3", "12 sec", "1:04"; "" when it can't be said that way
function gapOf(g, a, b) {
  if (g.id === "nback") return "";
  const time = /:/.test(g.fmt(10)), d = Math.round(Math.abs(a - b) * (time ? 1 : 10)) / (time ? 1 : 10);
  return d ? (time && d >= 60 ? g.fmt(d) : d) + (time && d < 60 || g.id === "schulte" ? " sec" : "") : "";
}
// a round under your usual range: "3 short of usual", "12 sec over usual"
const shortOf = (g, edge, now) => { const d = gapOf(g, edge, now); return d && d + (g.dir === "lo" ? " over usual" : " short of usual"); };
// too few rounds for a usual range, and no best: close to the best says how close, else better than last time, else its place among all rounds, else how far it was from the best. Never a count of
// rounds ("7 rounds played" under "7 points" read as a repeat), never about rounds still to come
function earlyLine(g, prev, score, best) {
  const d = Math.abs(best - score), all = gapOf(g, best, score), gap = d <= Math.max(1, Math.abs(best) * .1) && all; if (gap) return gap + " from your best";
  if (prev.length && betterScore(g.id, score, prev[prev.length - 1], g.dir)) return "Better than last time";
  const n = prev.length + 1, place = prev.filter(v => betterScore(g.id, v, score, g.dir)).length + 1; if (place <= Math.ceil(n / 2)) return `${ordinal(place)} best of ${n}`;
  if (g.id === "nback") { const k = Math.floor(best) - Math.floor(score); return k > 0 ? `${plural(k, "level")} below your best` : k < 0 ? "Below your best" : `${Math.round((best - score) * 101)}% below your best`; }
  return all ? `${all} ${g.dir === "lo" ? "off" : "below"} your best` : "Below your best";
}
// an ordinary round, said by the best true thing about it (one line, two in Greek): it beat most of your last rounds, or every one of the latest few, or the last one; else where it stands: in your usual range.
// your best then stands on the picture under it (results-strip.js)
function placeLine(g, prev, score, verdict) {
  const last = prev.slice(-UR_WIN), n = last.length, won = v => betterScore(g.id, score, v, g.dir), beat = last.filter(won).length, back = last.slice().reverse(), run = back.findIndex(v => !won(v));
  if (beat > n / 2) return [`Better than ${beat}`, `of your last ${n}`];
  if (run > 2) return ["Your best", `in ${run + 1} rounds`];
  if (run > 0) { const d = gapOf(g, back[0], score); return [d ? `${d} ${g.id === "pairs" ? "fewer" : g.dir === "lo" ? "faster" : "more"}` : "Better", "than last time"]; }
  return verdict ? null : ["In your", "usual range"];
}
// old = the best before this round, given only when this round beat it; best = the best with this round
function usualRange(g, past, now, old, best) {
  const own = past.filter(e => !e[2]), prev = own.map(e => e[1]).slice(-UR_WIN), n = prev.length, lo = g.dir === "lo", gain = old != null && bestGain(g, old, now);
  if (n < UR_NEED) return { n, html: n > 2 ? usualStrip(g, own, now, { old, gain, best }) : "" }; // before there is a range: the rounds alone
  if (g.id === "nback") { // level and percentage are one number, in the game's own order; the ends of the range are rounds you really played
    const s = prev.slice().sort((x, y) => g.rank(x) - g.rank(y)), a = s[Math.round((n - 1) * .25)], b = s[Math.round((n - 1) * .75)], verdict = g.rank(now) > g.rank(b) ? 1 : g.rank(now) < g.rank(a) ? -1 : 0;
    return { n, ready: true, a, b, verdict, short: "", html: usualStrip(g, own, now, { a, b, old, gain, best, ...nbNames(g, a, b) }) };
  }
  // a range of whole scores where a game has only a few (Digit Span's 5, 6, 7), else to the half
  const fine = g.id === "schulte" || /:/.test(g.fmt(10)), all = [...prev, now], few = all.every(Number.isInteger) && Math.max(...all) - Math.min(...all) < 7;
  const cut = p => { const v = urCut(prev, p); return fine ? v : few ? Math.round(v) : Math.round(v * 2) / 2; }, a = cut(.25), b = cut(.75), better = (x, y) => lo ? x < y : x > y;
  const verdict = better(now, lo ? a : b) ? 1 : better(lo ? b : a, now) ? -1 : 0, na = urNum(g, a), nb = urNum(g, b);
  return { n, ready: true, a, b, verdict, short: verdict < 0 ? shortOf(g, lo ? b : a, now) : "", html: usualStrip(g, own, now, { a, b, old, gain, best, na, nb }) };
}
// games with a published test: one line, a small curve and where this round sits on it
function normLine(g, m, score, extra) {
  const N = NORMS[g.modes ? g.id + "." + m : g.id]; if (!N || (N.maxLvl && extra && extra.lvl > N.maxLvl)) return "";
  const x = N.raw && extra ? extra.raw : score;
  const bell = N.left ? `<div class="rbell">${bellSvg(N, x)}<i>${N.left}</i></div>` : bellSvg(N, x), pct = `${ordinal(normPct(N, x))} percentile`;
  const say = N.like ? `<b>${pct} on a similar test</b><span class="rlike">${N.like[0]}</span><span class="rlike low">${N.like[1]}</span>` : `<b>${pct}</b><span>of adults, ${N.test.replace(/ \(.*/, "")}</span>`;
  return `<div class="rnorm" data-g="${g.id}">${bell}<div>${say}</div><a href="#progress" data-norms="1">Sources</a></div>`;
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
// how much of the ring is filled: this score's share of your best (the tick at the top); where less is better, your best's share of this score. N-Back names a percentage: that much of it
const lessIsBetter = g => g.dir === "lo" && (S().skin !== "greek" || g.id === "schulte"); // Greek has its laurel instead of the ring, but Number Hunt shows its own (number-hunt-end.js)
const ringShare = (g, score, best) => g.id === "nback" ? Math.min(1, score % 1 * 1.01) : lessIsBetter(g) ? score > 0 && best > 0 ? Math.min(1, best / score) : 1 : g.dir === "lo" || g.rank || !(best > 0) || !(score >= 0) ? 1 : Math.min(1, score / best);
// a round that earns no wreath (Greek: bare twigs): nothing right, N-Back under half, under your usual range by more than the whole width of that range, or (before there is a range) not half as good as your best
const bareRound = (g, ur, score, best) => g.id === "nback" ? score % 1 * 101 < 49.5 : g.dir !== "lo" && !(score > 0) || !ur.ready && (g.dir === "lo" ? score > best * 2 : score * 2 < best) || ur.ready && ur.verdict < 0 && Math.abs(score - (g.dir === "lo" ? ur.b : ur.a)) > Math.max(ur.b - ur.a, Math.abs(ur.a) * .1);
@include pages/games/results-dial.js
@include pages/games/results-handover.js
@include pages/games/results-day.js
function resultPage(g, m, score, note, extra, past, r, sig) {
  const best = r.isBest && !r.first, old = past.map(histBest).reduce((a, b) => a == null || betterScore(g.id, b, a, g.dir) ? b : a, null);
  const prev = past.filter(e => !e[2]).map(e => e[1]), top = !best && !r.first && score === r.best;
  // how many of the last rounds reached this same best
  const often = top ? prev.slice(-UR_WIN).filter(v => v === score).length : 0;
  const ur = usualRange(g, past, score, best ? old : null, r.best), [num, unit0] = ringScore(g, score), unit = g.id === "nback" ? "score " + unit0 /* matches caught of matches and false alarms together: not the share caught */ : unit0, more = UR_NEED - ur.n, level = top && prev.filter(v => v === score).length <= 3, early = !ur.ready && !best && !top && !r.first ? earlyLine(g, prev, score, r.best) : "";
  const say2 = v => g.fmt(v).replace(/ pts$/, " points");
  const up = extra && extra.up; if (up && best) note += `. Level up to\u00a0${up}-back`; // N-Back: the level goes up. That is the headline, but for a new best
  const place = !up && ur.ready && ur.verdict >= 0 && !best && !top && !r.first && placeLine(g, prev, score, ur.verdict);
  const say = place ? place.join(" ") : best ? "New personal best" : up ? `Up to ${up}-back` : r.first ? "First score" : top ? "Matched your best" : early || [ur.short || "Below your usual", "About your usual", "Above your usual"][ur.verdict + 1];
  const toBest = gapOf(g, r.best, score), full = best || top || r.first, share = full && g.id !== "nback" ? 1 : ringShare(g, score, r.best);
  const lab = S().skin !== "greek";
  const sub = best ? `Your old best was ${say2(old)}` : r.first ? `${UR_NEED} rounds set your usual range` : top && up ? "Matched your best" : top ? often ? ur.n > 1 ? `Reached in ${often} of your last ${ur.n} rounds` : "" : ur.n ? `First time in more than ${ur.n} rounds` : "" : ur.html ? lab && place && toBest ? `${toBest} ${g.dir === "lo" ? "off" : "short of"} your best` : "" /* the picture has the numbers */ : /(from|below|off|with) your best$/.test(early) ? "" : toBest ? `${toBest} ${g.dir === "lo" ? "off" : "short of"} your best, ${say2(r.best)}` : `Your best is ${say2(r.best)}`;
  const tail = ur.ready || r.first ? "" : more > 1 ? `${more - 1} more round${more === 2 ? " sets" : "s set"} your usual range` : "Your usual range shows next time";
  const di = dayInfo(), mine = di.picks.some(p => p.id === g.id), nx = di.doneN < di.picks.length ? di.next : null, last = !nx && mine && !past.some(e => todayKey(new Date(e[0])) === todayKey());
  if (note && note.startsWith(num + " of ")) note = note.replace(/^[\d.]+ of \d+( correct)?( · )?/, ""); // the ring already says it
  if (note && new RegExp(`^(you reached )?${num.replace(/\W/g, "\\$&")} (points|digits|pts)\\b[^·]*$`, "i").test(note)) note = "";
  const mode = g.modes ? g.modes.find(x => x.k === m).label : "";
  if (last && lab) return sixPage(g, di.picks, num, say, best);
  const burst = best ? bestDots() : "";
  return `<div class="panel result rpage hasnext${best ? " isbest" : level ? " islevel" : ""}${last ? " islast" : !best && !top && !up && bareRound(g, ur, score, r.best) ? " rbare" : ""}" data-game="${g.id}"><span class="rsig">Round complete${sig}</span>
    <div class="scorewrap">${ringSvg(share, share < 1 && g.id !== "nback" ? ringScore(g, r.best)[0] : "")}${extra && extra.parts ? nbRing(extra.parts) : ""}${burst}<div class="rscore" style="--n:${num.length}"><b id="scoreN">${num}</b>${unit ? `<span>${unit}</span>` : ""}${mode ? `<em>${mode}</em>` : ""}</div></div>
    <h3 class="rsay${!place && say.length > 17 ? " long" : ""}${place ? lab ? ` one${say.length > 22 ? " tight" : ""}` : " two" : ""}" style="--n:${say.length}">${place ? lab ? say : place.join(" <br>") : say}</h3>
    <p class="rsub">${note ? `<span>${note[0].toUpperCase() + note.slice(1).replace(/\.$/, "")}</span>` : ""}${[sub, tail].filter(Boolean).map(t => `<span>${t}</span>`).join("")}</p>
    ${ur.html}${normLine(g, m, score, extra)}
    <div class="olb" data-olb></div>
    ${nx ? `<button type="button" class="rnext" id="rnext" data-next="${nx.id}" aria-label="Up next: ${nx.name}, ${catOf(nx.cat).name}">${heroArt(nx.id)}${gameIco(nx.id, "gico")}<span class="rnt"><span>Up next</span><b style="--n:${Math.max(...nx.name.split(" ").map(w => w.length))}">${nx.name}</b><span>${di.doneN} of ${di.picks.length} done today</span></span>${NEXT_ARW}</button>` : sixCard(di.picks, last)}
    <div class="rkeys"><button class="btn" id="again">Play again</button><button class="btn" id="home">All games</button></div></div>`;
}
function wireResult(stage, g, score) {
  RowArt.scan();
  const nx = $("#rnext", stage);
  if (nx) nx.onclick = () => { if (nx.dataset.next === "mate") S().modes.mate = "rush"; go(nx.dataset.next, nx); }; // a daily Mate Finder is always Puzzle Rush
  const six = $("#rsix", stage);
  if (six) { six.onclick = () => go("", six); const h = $("#home", stage); h.textContent = "All games"; h.onclick = () => { location.hash = "games"; }; }
  (nx || six).focus({ preventScroll: true });
  if (!holds(stage) && g.id !== "nback") /* a level is not counted up: there is no 0-back */ setTimeout(countUp, 0, $("#scoreN", stage), score, v => ringScore(g, v)[0]); // over a finished board the score has been standing there all along (results-handover.js)
}
// the focus outline on results is only for people using a real keyboard
addEventListener("keydown", e => { if (e.key === "Tab") document.documentElement.classList.add("kb"); });
addEventListener("pointerdown", () => document.documentElement.classList.remove("kb"));
