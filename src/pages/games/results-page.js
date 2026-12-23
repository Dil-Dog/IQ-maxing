/* ABOUT THIS FILE
   The results screen (Lab look): the red ring with the score, one verdict line, your usual range, then the next game.
   No boxes: only things you tap have a shape. The Greek look keeps its own markup in router.js.
     usualRange()  the band picture: the middle half of your last 20 rounds, every one of those rounds as a small dot (equal scores
                   pile up), and this round as the red dot that lands on its pile
     resultPage()  the whole screen as HTML; wireResult() makes its keys work
*/
const UR_NEED = 8, UR_WIN = 20;
// "41 pts" becomes a big 41 with a small pts under it; "9/12" becomes 9, of 12
function bigScore(g, v) {
  const s = String(g.fmt(v)), m = s.match(/^([\d.:]+(?:-back)?)(\/| · |\s+|(?=s$))(.+)$/);
  return m ? [m[1], m[2] === "/" ? "of " + m[3] : m[3] === "s" ? "seconds" : m[3] === "pts" ? "points" : m[3]] : [s, ""];
}
const urNum = (g, v) => g.id === "nback" ? String(g.fmt(v)).replace(" · ", " ") : bigScore(g, g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v * 2) / 2)[0];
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
// a round under your usual range, in its own units: "3 short of usual", "12 sec over usual", "1:04 over usual"; "" when it can't be said that way
function shortOf(g, edge, now) {
  if (g.id === "nback") return "";
  const time = /:/.test(g.fmt(10)), d = Math.round(Math.abs(edge - now) * (time ? 1 : 10)) / (time ? 1 : 10);
  return d ? (time && d >= 60 ? g.fmt(d) : d) + (time && d < 60 || g.id === "schulte" ? " sec" : "") + (g.dir === "lo" ? " over usual" : " short of usual") : "";
}
// old = the best before this round, given only when this round beat it: its mark stands on the line, with the gain in red after it
function usualRange(g, past, now, old) {
  const prev = past.filter(e => !e[2]).map(e => e[1]).slice(-UR_WIN), lo = g.dir === "lo";
  if (!prev.length) return { n: 0, html: "" };
  let mn = Math.min(...prev, now, old ?? now), mx = Math.max(...prev, now, old ?? now); if (mn === mx) { mn -= 1; mx += 1; }
  const X = v => { const t = (v - mn) / (mx - mn); return +((lo ? 1 - t : t) * 100).toFixed(2); };
  const rd = v => g.id === "nback" || g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v * 2) / 2, a = rd(urCut(prev, .25)), b = rd(urCut(prev, .75)) /* drawn where its words say */, ready = prev.length >= UR_NEED;
  let l = Math.min(X(a), X(b)), r = Math.max(X(a), X(b)); if (r - l < 5) { const c = Math.max(2.5, Math.min(97.5, (l + r) / 2)); l = c - 2.5; r = c + 2.5; }
  const na = urNum(g, a), nb = urNum(g, b), lvl = na.split(" ")[0], mid = g.id === "nback" && nb.startsWith(lvl + " ") && na !== nb ? `usually ${na.replace("%", "")}–${nb.split(" ")[1]}` : na === nb ? `usually ${na}` : `usually ${lo ? nb : na}–${lo ? na : nb}`;
  // words under the line: the range under its band, the two ends only where they don't run into it (7.9px a letter on a 345px line)
  const pc = t => t.length * 7.9 / 345 * 100, half = pc(mid) / 2, at = Math.max(half, Math.min(100 - half, (l + r) / 2));
  const e1 = urNum(g, lo ? mx : mn), e2 = urNum(g, lo ? mn : mx), same = na === nb && na;
  const fit1 = !ready || (e1 !== same && pc(e1) + 3 < at - half), fit2 = !ready || (e2 !== same && 100 - pc(e2) - 3 > at + half);
  const x = X(now), verdict = !ready ? 0 : x > r + .01 ? 1 : x < l - .01 ? -1 : 0;
  const piles = urPiles(prev.map(X)), under = (piles.find(p => Math.abs(p[0] - x) < 2) || [0, 0])[1], most = Math.max(...piles.map(p => p[1]), under);
  return { n: prev.length, ready, verdict, short: verdict < 0 ? shortOf(g, lo ? b : a, now) : "", html: `<div class="urng${ready ? "" : " few"}" role="img" aria-label="${ready ? `Your usual range is ${na} to ${nb}. This round: ${g.fmt(now)}.` : `This round next to your ${prev.length} earlier.`}">
    <span class="urh">${prev.length > 1 ? `Your last ${prev.length} rounds` : "Your last round"}${old != null && bestGain(g, old, now) ? `<b class="urg">${bestGain(g, old, now)}</b>` : ""}</span>
    <div class="urx${most > 5 ? " tall" : ""}" style="--most:${most}">${ready ? `<i class="urb" style="left:${l < 1 ? "-16px" : l.toFixed(2) + "%"};right:${r > 99 ? "-16px" : (100 - r).toFixed(2) + "%"}"></i>` : ""}${piles.map(([at, n]) => `<i class="urt" style="left:${at.toFixed(2)}%;--n:${n}"></i>`).join("")}${old != null ? `<i class="uro" style="left:${X(old)}%;width:${(x - X(old)).toFixed(2)}%"></i>` : ""}<i class="urd${x >= l && x <= r ? " in" : ""}" style="left:${x}%;--n:${under}"></i></div>
    <div class="url">${fit1 ? `<span>${e1}</span>` : ""}${ready ? `<span class="um" style="left:${at.toFixed(1)}%">${mid}</span>` : ""}${fit2 ? `<span class="ue">${e2}</span>` : ""}</div></div>` };
}
// games with a published test: one line, a small curve and where this round sits on it
function normLine(g, m, score, extra) {
  const N = NORMS[g.modes ? g.id + "." + m : g.id]; if (!N || (N.maxLvl && extra && extra.lvl > N.maxLvl)) return "";
  const x = N.raw && extra ? extra.raw : score;
  return `<div class="rnorm">${bellSvg(N, x)}<div><b>${ordinal(normPct(N, x))} percentile</b><span>of adults, ${N.test.replace(/ \(.*/, "")}</span></div><a href="#progress" data-norms="1">Sources</a></div>`;
}
const NEXT_ARW = `<i class="rgo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></i>`;
// Today's Six are done: this card takes Up Next's place and goes to Today. Nothing is left to do, so it is graphite. On the round that
// finished them (fresh) the ticks land one by one; when the headline above already says Six of six (lead), the card says which day it was.
const SIX_OK = `<svg class="rok" viewBox="0 0 12 12"><path d="M2.5 6.4 5 8.8l4.5-5.4"/></svg>`;
function sixCard(picks, fresh, lead) {
  const n = daysPlayed(), up = lead ? beatUsual(picks) : 0;
  return `<button type="button" class="rnext rsix${fresh ? " fresh" : ""}" id="rsix" aria-label="All six done today. Back to Today"><span class="rsi" aria-hidden="true">${picks.map(p => `<i>${gameIco(p.id, "gico")}${SIX_OK}</i>`).join("")}</span><span class="rnt"><b>${lead ? `Day ${n}` : "Six of six"}</b><span>${lead ? up ? `${up} of 6 beat your usual` : "All done today" : `${n} day${n === 1 ? "" : "s"} played`}</span></span><span class="rtd">Today</span></button>`;
}
function resultPage(g, m, score, note, extra, past, r, sig) {
  const best = r.isBest && !r.first, old = past.map(histBest).reduce((a, b) => a == null || betterScore(g.id, b, a, g.dir) ? b : a, null);
  const ur = usualRange(g, past, score, best ? old : null), [num, unit] = bigScore(g, score), more = UR_NEED - ur.n, level = !best && !r.first && score === r.best;
  const say2 = v => g.fmt(v).replace(/ pts$/, " points");
  const say = r.first ? "First score" : best ? "New personal best" : level ? "Matched your best" : !ur.ready ? `Round ${ur.n + 1} of ${UR_NEED}` : [ur.short || "Below your usual", "About your usual", "Above your usual"][ur.verdict + 1];
  const same = level ? past.filter(e => !e[2]).slice(-UR_WIN).filter(e => e[1] === score).length : 0;
  const sub = best ? `Your old best was ${say2(old)}` : r.first ? `${UR_NEED} rounds set your usual range`   : level ? same && ur.n > 1 ? `${same} of your last ${ur.n} rounds reached it too` : "" : `Your best is ${say2(r.best)}`;
  const tail = ur.ready || r.first ? "" : more > 1 ? `. ${more - 1 || 1} more to set your usual range` : ". Your usual range shows next time";
  const di = dayInfo(), mine = di.picks.some(p => p.id === g.id), nx = di.doneN < di.picks.length ? di.next : null, last = !nx && mine && !past.some(e => todayKey(new Date(e[0])) === todayKey());
  if (note && note.startsWith(num + " of ")) note = note.replace(/^[\d.]+ of \d+( correct)?( · )?/, ""); // the ring already says it
  if (note && new RegExp(`^(you reached )?${num.replace(/\W/g, "\\$&")} (points|digits|pts)\\b[^·]*$`, "i").test(note)) note = "";
  const lead = last && !best; // the round that finished today's six: that is the headline, the round's own verdict comes under it
  const mode = g.modes ? g.modes.find(x => x.k === m).label : "";
  const burst = best ? `<span class="burst" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 360 / 14}deg"></i>`).join("")}</span>` : "";
  return `<div class="panel result rpage hasnext${best ? " isbest" : level ? " islevel" : ""}"><span class="rsig">Round complete${sig}</span>
    <div class="scorewrap"><svg class="sring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" stroke="var(--track)"/><circle class="arc" cx="60" cy="60" r="56" stroke="var(--red)" transform="rotate(-90 60 60)"/></svg>${burst}<div class="rscore" style="--n:${num.length}"><b id="scoreN">${num}</b>${unit ? `<span>${unit}</span>` : ""}${mode ? `<em>${mode}</em>` : ""}</div></div>
    <h3 class="rsay">${lead ? "Six of six" : say}</h3>
    <p class="rsub">${lead && ur.ready ? `<span><b>${say}</b></span>` : ""}${note ? `<span>${note[0].toUpperCase() + note.slice(1).replace(/\.$/, "")}</span>` : ""}${lead && !ur.ready ? `<span>${sub || say}</span>` : sub || tail ? `<span>${sub}${sub ? tail : tail.slice(2)}</span>` : ""}</p>
    ${ur.html}${normLine(g, m, score, extra)}
    <div class="olb" data-olb></div>
    ${nx ? `<button type="button" class="rnext" id="rnext" data-next="${nx.id}" aria-label="Up next: ${nx.name}, ${catOf(nx.cat).name}">${gameIco(nx.id, "gico")}<span class="rnt"><span>Up next</span><b>${nx.name}</b><span>${di.doneN} of ${di.picks.length} done today</span></span>${NEXT_ARW}</button>` : sixCard(di.picks, last, lead)}
    <div class="rkeys"><button class="btn" id="again">Play again</button><button class="btn" id="home">All games</button></div></div>`;
}
function wireResult(stage, g, score) {
  const nx = $("#rnext", stage);
  if (nx) nx.onclick = () => { if (nx.dataset.next === "mate") S().modes.mate = "rush"; go(nx.dataset.next, nx); }; // a daily Mate Finder is always Puzzle Rush
  const six = $("#rsix", stage);
  if (six) { six.onclick = () => go("", six); const h = $("#home", stage); h.textContent = "All games"; h.onclick = () => { location.hash = "games"; }; }
  (nx || six).focus({ preventScroll: true });
  countUp($("#scoreN", stage), score, v => bigScore(g, v)[0]);
}
// the focus outline on results is only for people using a real keyboard
addEventListener("keydown", e => { if (e.key === "Tab") document.documentElement.classList.add("kb"); });
addEventListener("pointerdown", () => document.documentElement.classList.remove("kb"));
