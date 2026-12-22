/* ABOUT THIS FILE
   Percentile math and the bell-curve drawing.
*/
// Curve of the published norm. A norm with a floor (the fewest moves or the fastest time anyone could
// manage) is right-skewed: modelled as a shifted lognormal with the published mean and SD above that floor,
// so no share of adults ever sits below what's possible (Dylan 2026-11-30). Others are a normal curve.
// Ticks sit at the same shares of adults as a normal curve's -2..+2 SD, so the band labels stay true.
function normDist(N) {
  if (N.floor == null) return { z: x => (x - N.mean) / N.sd, q: z => N.mean + z * N.sd, pdf: x => Math.exp(-(((x - N.mean) / N.sd) ** 2) / 2) };
  const f = N.floor, m = N.mean - f, s2 = Math.log(1 + (N.sd / m) ** 2), s = Math.sqrt(s2), mu = Math.log(m) - s2 / 2;
  return { z: x => x <= f ? -9 : (Math.log(x - f) - mu) / s, q: z => f + Math.exp(mu + z * s), pdf: x => x <= f ? 0 : Math.exp(-(((Math.log(x - f) - mu) / s) ** 2) / 2) / (x - f) };
}
function bellSvg(N, x, tag) {
  const D = normDist(N), W = 300, H = 92, base = 74, top = 16, lo = N.floor != null ? N.floor : D.q(-3.2), hi = D.q(N.floor != null ? 2.7 : 3.2);
  const xs0 = [], dens = []; for (let i = 0; i <= 120; i++) { const v = lo + (hi - lo) * i / 120; xs0.push(v); dens.push(D.pdf(v)); }
  const pk = Math.max(...dens) || 1;
  const X = v => ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * W, Y = v => base - D.pdf(Math.max(lo, Math.min(hi, v))) / pk * (base - top);
  const pts = xs0.map((v, i) => `${X(v).toFixed(1)},${(base - dens[i] / pk * (base - top)).toFixed(1)}`);
  const line = "M" + pts.join("L"), has = x != null && isFinite(x), xs = has ? X(x) : 0;
  const fillPts = has ? pts.filter(p => N.lo ? +p.split(",")[0] >= xs - 0.01 : +p.split(",")[0] <= xs + 0.01) : [];
  const fill = !has ? "" : N.lo ? `M${xs.toFixed(1)},${base}L${xs.toFixed(1)},${Y(x).toFixed(1)}L${fillPts.join("L")}L${W},${base}Z` : `M0,${base}L${fillPts.join("L")}L${xs.toFixed(1)},${Y(x).toFixed(1)}L${xs.toFixed(1)},${base}Z`;
  // labels that would collide on a skewed curve are dropped, keeping the middle ones
  const spaced = (arr, gap) => { const out = [], c = (arr.length - 1) / 2, ok = v => out.every(o => Math.abs(o.x - v.x) >= gap); [...arr.keys()].sort((a, b) => Math.abs(a - c) - Math.abs(b - c)).forEach(i => { if (ok(arr[i])) out.push(arr[i]); }); return out; };
  const r1 = v => Math.round(v * 10) / 10, ticks = spaced([-2, -1, 0, 1, 2].map(k => ({ x: X(D.q(k)), t: r1(D.q(k)) })), 30).map(o => `<text x="${o.x.toFixed(1)}" y="${base + 12}" text-anchor="middle">${o.t}</text>`).join("");
  const bands = spaced([...(N.floor != null ? [["L", "16%"]] : [[-2.5, "2%"], [-1.5, "14%"]]), [-.5, "34%"], [.5, "34%"], [1.5, "14%"], [2.5, "2%"]].map(([z, t]) => ({ x: z === "L" ? X(D.q(-1)) / 2 : X(D.q(z)), t })), 24).map(o => `<text class="bt" x="${o.x.toFixed(1)}" y="${base + 23}" text-anchor="middle">${o.t}</text>`).join("");
  const anc = xs < 40 ? "start" : xs > W - 40 ? "end" : "middle";
  const me = has ? `<line class="bu" x1="${xs.toFixed(1)}" y1="${Y(x).toFixed(1)}" x2="${xs.toFixed(1)}" y2="${base}"/><circle class="bd" cx="${xs.toFixed(1)}" cy="${Y(x).toFixed(1)}" r="4.5"/><text class="by" x="${xs.toFixed(1)}" y="8" text-anchor="${anc}">${tag || "YOU"} ${r1(x)}</text>` : "";
  return `<svg class="bell" viewBox="-6 0 ${W + 12} ${H + 10}" role="img" aria-label="${N.floor != null ? "Skewed curve" : "Bell curve"} of ${N.lo ? "adult times or counts, lower is better" : "adult scores"}: average ${N.mean}, standard deviation ${N.sd}${N.floor != null ? `, nobody below ${r1(N.floor)}` : ""}${has ? `, your score ${r1(x)} marked` : ""}"><line class="bx" x1="0" y1="${base}" x2="${W}" y2="${base}"/>${has ? `<g class="bfill"><path class="bf" d="${fill}"/></g>` : ""}<path class="bc" d="${line}"/><line class="bm" x1="${X(D.q(0)).toFixed(1)}" y1="${top - 2}" x2="${X(D.q(0)).toFixed(1)}" y2="${base}"/>${ticks}${bands}${me}</svg>`;
}
const normPct = (N, x) => { const z = normDist(N).z(x); return Math.max(1, Math.min(99, Math.round(normCdf(N.lo ? -z : z) * 100))); };
const normCdf = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
// past = the earlier rounds as saved. Old entries can stand for a block of 10 or more rounds, where only the average is known,
// so a player with blocks is compared with their last 100 rounds, which are always kept one by one (history.js)
function normBlock(g, mode, score, extra, past) {
  const all = past.reduce((a, e) => a + histN(e), 0), cut = past.some(e => e[2]); if (cut) past = past.filter(e => !e[2]).slice(-100);
  const rounds = past.length;
  const key = g.modes ? g.id + "." + mode : g.id, N = NORMS[key], out = [];
  if (N && (!N.maxLvl || !extra || extra.lvl <= N.maxLvl)) {
    const x = N.raw && extra ? extra.raw : score, p = normPct(N, x), S = NORM_SRC[N.src], better = N.lo ? x <= N.mean : x >= N.mean;
    out.push(`<div class="pctl">${bellSvg(N, x)}<b>${ordinal(p)} percentile</b><span>${N.raw ? `${x} correct · ` : ""}vs adults on the ${N.test}. Average ${N.mean}${N.unit ? " " + N.unit : ""}, so you did ${better ? "better" : "worse"} than average.</span><small>${N.note} <a href="#progress" data-norms="1">Sources</a></small></div>`);
  } else if (N && N.maxLvl) out.push(`<div class="pctl nil"><span>No percentile at level ${extra.lvl}: shuffling and hiding the key make it harder than the published test.</span></div>`);
  else if (NO_NORM[g.id]) out.push(`<div class="pctl nil"><span>No published percentile: ${NO_NORM[g.id]}</span></div>`);
  else out.push(`<div class="pctl nil"><span>No published norms exist for this exact game, so here's how it compares with your own rounds.</span></div>`);
  // personal percentile: always, once there's history
  if (rounds >= 4) {
    const beat = past.filter(e => betterScore(g.id, score, e[1])).length, lost = past.filter(e => betterScore(g.id, e[1], score)).length;
    const pp = Math.round((beat + (rounds - beat - lost) / 2) / rounds * 100);
    out.push(`<div class="pctl me"><b>Better than ${pp}% of your ${cut ? "last " + rounds : "past"} rounds</b><span>${cut ? `The newest ${rounds} of your ${all}` : rounds} earlier rounds of ${g.name}${g.modes ? " · " + g.modes.find(x => x.k === mode).label : ""}</span></div>`);
  } else out.push(`<div class="pctl me nil"><span>Play ${4 - rounds} more round${4 - rounds === 1 ? "" : "s"} to see how this compares with your own history.</span></div>`);
  return `<div class="pctls">${out.join("")}</div>`;
}
function normsSection() {
  const rows = Object.entries(NORMS).map(([k, n]) => { const g = gameById(k.split(".")[0]), m = g && g.modes ? g.modes.find(x => x.k === k.split(".")[1]) : null; return `<li><b>${g ? g.name : k}${m ? " · " + m.label : ""}</b> vs ${n.test}: average ${n.mean}, SD ${n.sd}. ${n.note}</li>`; }).join("");
  const curves = Object.entries(NORMS).map(([k, n]) => { const g = gameById(k.split(".")[0]), m = g && g.modes ? g.modes.find(x => x.k === k.split(".")[1]) : null, st = S().stats[k], cv = n.cur ? n.cur() : null, b = n.cur ? (cv ? Math.round(cv) : null) : !n.raw && st && st.best != null ? st.best : null;
    return `<div class="ncurve"><b>${g ? g.name : k}${m ? " · " + m.label : ""}</b>${bellSvg(n, b, n.cur ? "NOW" : "BEST")}<span>${b != null ? `Your ${n.cur ? "rating" : "best"} is around the ${ordinal(normPct(n, b))} percentile.` : n.raw ? "Your score shows on the curve after each round at levels 1–2." : n.cur && g.id === "coach" ? "Play a ranked game to see your rating on the curve." : "Play a round to see your best on the curve."}</span></div>`; }).join("");
  const src = Object.values(NORM_SRC).map(s => `<li>${s.cite} <span>${s.via}.</span> <a href="${s.url}" target="_blank" rel="noopener">Link</a></li>`).join("");
  return `<div class="pcard norms" id="norms"><div class="ph"><h3>How percentiles work</h3></div>
    <p>A percentile only appears when a game scores the same thing as a published test. Percentiles assume scores follow a bell curve around the published average, drawn below with the share of adults in each band. Pairs and Number Hunt use a skewed curve instead, because nobody can beat the fewest possible moves or an instant time. The studies didn't use this app, so treat them as estimates. Mate Finder's curve is the one exception to "published": Lichess doesn't publish puzzle ratings, so it uses a sample of real Lichess players instead. Every other game compares you with your own past rounds instead.</p>
    <div class="ncurves">${curves}</div><ul class="nlist">${rows}</ul><h4>Sources</h4><ul class="nsrc">${src}</ul>
    <p class="nil">No percentile for: ${Object.keys(NO_NORM).filter(id => !NORMS[id] || id === "mate").map(id => gameById(id).name + (id === "mate" ? " Puzzle Rush" : id === "pairs" ? " 6×6" : "")).join(", ")}, or the games built for this app (Matrix, Series, Word Logic, Crowns, Trail, Sudoku and others), because no published norms exist for them.</p></div>`;
}

