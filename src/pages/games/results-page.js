/* ABOUT THIS FILE
   The results screen (Lab look): the red ring with the score, one verdict line, your usual range, then the next game.
   No boxes: only things you tap have a shape. The Greek look keeps its own markup in router.js.
     usualRange()  the band picture: the middle half of your last 20 rounds, every one of those rounds as a tick, this round as a red dot
     resultPage()  the whole screen as HTML; wireResult() makes its keys work
*/
const UR_NEED = 8, UR_WIN = 20;
// "41 pts" becomes a big 41 with a small pts under it; "9/12" becomes 9, of 12
function bigScore(g, v) {
  const s = String(g.fmt(v)), m = s.match(/^([\d.:]+(?:-back)?)(\/| · |\s+|(?=s$))(.+)$/);
  return m ? [m[1], m[2] === "/" ? "of " + m[3] : m[3] === "s" ? "seconds" : m[3]] : [s, ""];
}
const urNum = (g, v) => g.id === "nback" ? String(g.fmt(v)).replace(" · ", " ") : bigScore(g, g.id === "schulte" || /:/.test(g.fmt(10)) ? v : Math.round(v * 2) / 2)[0];
const urCut = (a, p) => { const s = a.slice().sort((x, y) => x - y), i = (s.length - 1) * p, f = Math.floor(i); return s[f] + (s[Math.ceil(i)] - s[f]) * (i - f); };
// better is always to the right, also in games where less is better
function usualRange(g, past, now) {
  const prev = past.filter(e => !e[2]).map(e => e[1]).slice(-UR_WIN), lo = g.dir === "lo";
  if (!prev.length) return { n: 0, html: "" };
  let mn = Math.min(...prev, now), mx = Math.max(...prev, now); if (mn === mx) { mn -= 1; mx += 1; }
  const X = v => { const t = (v - mn) / (mx - mn); return +((lo ? 1 - t : t) * 100).toFixed(2); };
  const a = urCut(prev, .25), b = urCut(prev, .75), ready = prev.length >= UR_NEED;
  let l = Math.min(X(a), X(b)), r = Math.max(X(a), X(b)); if (r - l < 5) { const c = Math.max(2.5, Math.min(97.5, (l + r) / 2)); l = c - 2.5; r = c + 2.5; }
  const na = urNum(g, a), nb = urNum(g, b), lvl = na.split(" ")[0], mid = g.id === "nback" && nb.startsWith(lvl + " ") && na !== nb ? `usually ${na.replace("%", "")}–${nb.split(" ")[1]}` : na === nb ? `usually ${na}` : `usually ${lo ? nb : na}–${lo ? na : nb}`;
  // words under the line: the range under its band, the two ends only where they don't run into it (7.9px a letter on a 345px line)
  const pc = t => t.length * 7.9 / 345 * 100, half = pc(mid) / 2, at = Math.max(half, Math.min(100 - half, (l + r) / 2));
  const e1 = urNum(g, lo ? mx : mn), e2 = urNum(g, lo ? mn : mx), same = na === nb && na;
  const fit1 = !ready || (e1 !== same && pc(e1) + 3 < at - half), fit2 = !ready || (e2 !== same && 100 - pc(e2) - 3 > at + half);
  const x = X(now), verdict = !ready ? 0 : x > r + .01 ? 1 : x < l - .01 ? -1 : 0;
  return { n: prev.length, ready, verdict, html: `<div class="urng${ready ? "" : " few"}" role="img" aria-label="${ready ? `Your usual range is ${na} to ${nb}. This round: ${g.fmt(now)}.` : `This round next to your ${prev.length} earlier.`}">
    <span class="urh">${prev.length > 1 ? `Your last ${prev.length} rounds` : "Your last round"}</span>
    <div class="urx">${ready ? `<i class="urb" style="left:${l}%;width:${(r - l).toFixed(2)}%"></i>` : ""}${prev.map(v => `<i class="urt" style="left:${X(v)}%"></i>`).join("")}<i class="urd" style="left:${x}%"></i></div>
    <div class="url">${fit1 ? `<span>${e1}</span>` : ""}${ready ? `<span class="um" style="left:${at.toFixed(1)}%">${mid}</span>` : ""}${fit2 ? `<span class="ue">${e2}</span>` : ""}</div></div>` };
}
// games with a published test: one line, a small curve and where this round sits on it
function normLine(g, m, score, extra) {
  const N = NORMS[g.modes ? g.id + "." + m : g.id]; if (!N || (N.maxLvl && extra && extra.lvl > N.maxLvl)) return "";
  const x = N.raw && extra ? extra.raw : score;
  return `<div class="rnorm">${bellSvg(N, x)}<div><b>${ordinal(normPct(N, x))} percentile</b><span>of adults, ${N.test.replace(/ \(.*/, "")}</span></div><a href="#progress" data-norms="1">Sources</a></div>`;
}
const NEXT_ARW = `<i class="rgo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></i>`;
function resultPage(g, m, score, note, extra, past, r, sig) {
  const ur = usualRange(g, past, score), [num, unit] = bigScore(g, score), best = r.isBest && !r.first, more = UR_NEED - ur.n;
  const old = past.map(histBest).reduce((a, b) => a == null || betterScore(g.id, b, a, g.dir) ? b : a, null);
  const say = r.first ? "First score" : best ? "New personal best" : !ur.ready ? `Round ${ur.n + 1} of ${UR_NEED}` : ["Below your usual", "About your usual", "Above your usual"][ur.verdict + 1];
  const sub = best ? `Your old best was ${g.fmt(old)}` : r.first ? `${UR_NEED} rounds set your usual range` : score === r.best ? "Level with your best" : `Your best is ${g.fmt(r.best)}`;
  const tail = ur.ready || r.first ? "" : more > 1 ? `. ${more - 1 || 1} more to set your usual range` : ". Your usual range shows next time";
  const di = dayInfo(), mine = di.picks.some(p => p.id === g.id), nx = di.doneN < di.picks.length ? di.next : null, six = mine && !nx;
  if (note && note.startsWith(num + " of ")) note = note.replace(/^[\d.]+ of \d+( correct)?( · )?/, ""); // the ring already says it
  const mode = g.modes ? g.modes.find(x => x.k === m).label : "";
  const burst = best ? `<span class="burst" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 360 / 14}deg"></i>`).join("")}</span>` : "";
  return `<div class="panel result rpage${nx ? " hasnext" : ""}"><span class="rsig">Round complete${sig}</span>
    <div class="scorewrap"><svg class="sring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" stroke="var(--track)"/><circle class="arc" cx="60" cy="60" r="56" stroke="var(--red)" transform="rotate(-90 60 60)"/></svg>${burst}<div class="rscore" style="--n:${num.length}"><b id="scoreN">${num}</b>${unit ? `<span>${unit}</span>` : ""}${mode ? `<em>${mode}</em>` : ""}</div></div>
    <h3 class="rsay">${say}</h3>
    <p class="rsub">${note ? `<span>${note[0].toUpperCase() + note.slice(1).replace(/\.$/, "")}</span>` : ""}<span>${sub}${tail}</span></p>
    ${ur.html}${normLine(g, m, score, extra)}
    <div class="olb" data-olb></div>
    ${nx ? `<button type="button" class="rnext" id="rnext" data-next="${nx.id}" aria-label="Up next: ${nx.name}, ${catOf(nx.cat).name}">${gameIco(nx.id, "gico")}<span class="rnt"><span>Up next</span><b>${nx.name}</b><span>${di.doneN} of ${di.picks.length} done today</span></span>${NEXT_ARW}</button>` : ""}
    <div class="rkeys${six ? " six" : ""}"><button class="btn${nx || six ? "" : " pri"}" id="again">Play again</button><button class="btn${six ? " pri" : ""}" id="home">All games</button></div></div>`;
}
function wireResult(stage, g, score) {
  const nx = $("#rnext", stage);
  if (nx) nx.onclick = () => { if (nx.dataset.next === "mate") S().modes.mate = "rush"; go(nx.dataset.next, nx); }; // a daily Mate Finder is always Puzzle Rush
  (nx || $(".rkeys .pri", stage)).focus({ preventScroll: true });
  countUp($("#scoreN", stage), score, v => bigScore(g, v)[0]);
}
// the focus outline on results is only for people using a real keyboard
addEventListener("keydown", e => { if (e.key === "Tab") document.documentElement.classList.add("kb"); });
addEventListener("pointerdown", () => document.documentElement.classList.remove("kb"));
