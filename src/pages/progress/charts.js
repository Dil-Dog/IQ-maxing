/* ABOUT THIS FILE
   Progress charts and trend numbers.
*/
/* ---------- progress dashboard ---------- */
const PROG_DIR = g => g.dir || "hi";
function progSeries(g) {
  // every stat key belonging to this game, newest-format first
  const st = S().stats, out = [];
  for (const k of Object.keys(st)) {
    if (k !== g.id && !k.startsWith(g.id + ".")) continue;
    const h = st[k].hist || []; if (!h.length) continue;
    const m = k.includes(".") ? k.slice(g.id.length + 1) : null;
    let label, fmt = g.fmt;
    if (g.id === "mate") { label = m === "rush" ? "Puzzle Rush" : "Rating"; fmt = s => String(Math.round(s)); }
    else if (g.id === "coach") { label = "Rating after each game"; fmt = s => String(Math.round(s)); }
    else if (m && g.modes) label = (g.modes.find(x => x.k === m) || { label: m }).label;
    else if (m) { label = "Older " + m + " rounds"; fmt = s => String(Math.round(s)); }
    else label = "All rounds";
    // avg = how an average of several rounds is written (N-Back's level and percent can't be averaged together)
    const avg = g.avg && !(m && !g.modes) ? g.avg : x => fmt(Math.round(x * 10) / 10);
    out.push({ key: k, label, fmt, avg, hist: h, plays: st[k].plays, best: st[k].best, legacy: !!(m && !g.modes && g.id !== "mate"), rating: g.id === "coach" || (g.id === "mate" && m !== "rush") });
  }
  return out.sort((a, b) => (a.legacy - b.legacy) || b.hist.length - a.hist.length);
}
// how much better the recent rounds are than the early ones, as a signed percentage (positive = improving)
const trendK = hist => Math.min(10, Math.floor(hist.reduce((a, e) => a + histN(e), 0) / 2)); // how many rounds each side of the comparison has
// scores as the game ranks them (N-Back: 3-back at 10% is a worse round than 2-back at 93%); a block's average stays as it is
const rankHist = (g, h) => g.rank ? h.map(e => e[2] ? e : [e[0], g.rank(e[1])]) : h;
function progTrend(hist, dir, pts) {
  // first k rounds vs last k rounds (k up to 10), weighted by game count so merged history blocks count properly
  const N = hist.reduce((a, e) => a + histN(e), 0); if (N < 4) return null;
  const k = trendK(hist);
  const take = es => { let left = k, s = 0; for (const e of es) { const t = Math.min(left, histN(e)); s += e[1] * t; left -= t; if (!left) break; } return s / k; };
  const a = take(hist), b = take(hist.slice().reverse());
  if (pts) return Math.round(b - a);
  if (!a) return null;
  const pct = (b - a) / Math.abs(a) * 100;
  return Math.round(dir === "lo" ? -pct : pct);
}
// drawn up/down arrows for trends (the ▲▼ text glyphs can look like emoji on iPhone, v170)
const trArw = up => `<svg class="trarw" viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? "M5 1.5 9.2 8.5H.8z" : "M5 8.5 .8 1.5h8.4z"}" fill="currentColor"/></svg>`;
const trendTxt = (t, pts, k) => t == null ? `<span class="tr nil">${k >= 2 ? "No trend yet: your first rounds scored 0" : "Play 8+ rounds for a trend"}</span>` : `<span class="tr ${t > 0 ? "up" : t < 0 ? "down" : ""}">${t > 0 ? trArw(true) + t + (pts ? " points" : "% better") : t < 0 ? trArw(false) + (-t) + (pts ? " points" : "% worse") : "Holding steady"}</span><span class="tr-sub"> ${pts ? "rating, " : ""}last ${k} vs first ${k} ${pts ? "games" : "rounds"}</span>`;
const PROG_DAY = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
// a line through the points: straight between real scores, soft for the middles (it never runs past one of them)
function bigPath(p, soft) {
  const f = c => c.toFixed(1); if (!soft || p.length < 3) return "M" + p.map(q => q.map(f).join(" ")).join("L");
  const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / Math.max(.01, q[0] - p[i][0])), m = p.map((q, i) => { const a = d[i - 1], b = d[i]; return a == null || b == null ? 0 : a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  return p.map((q, i) => { if (!i) return `M${f(q[0])} ${f(q[1])}`; const o = p[i - 1], w = (q[0] - o[0]) / 3; return `C${f(o[0] + w)} ${f(o[1] + m[i - 1] * w)} ${f(q[0] - w)} ${f(q[1] - m[i] * w)} ${f(q[0])} ${f(q[1])}`; }).join("");
}
function progChart(el, s, dir) {
  const h = s.hist, W = Math.max(220, el.clientWidth), H = 150, L = 8, R = 8, T = 16, B = 22;
  const v = h.map(x => x[1]); let lo = Math.min(...v), hi = Math.max(...v);
  if (hi === lo) { hi += 1; lo -= 1; }
  const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
  const HP = histPos(h), HT = HP[HP.length - 1] || 1; const X = i => h.length === 1 ? W / 2 : L + HP[i] * (W - L - R) / HT;
  const Y = x => dir === "lo" ? T + (x - lo) / (hi - lo) * (H - T - B) : H - B - (x - lo) / (hi - lo) * (H - T - B);
  const pts = h.map((x, i) => [X(i), Y(x[1])]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  let bi = v.indexOf(s.best); if (bi < 0) bi = h.findIndex(e => histBest(e) === s.best);
  const day = t => PROG_DAY.format(t), rounds = h.reduce((a, e) => a + histN(e), 0);
  const val = i => histN(h[i]) > 1 ? s.avg(v[i]) : s.fmt(v[i]), top = v.indexOf(dir === "lo" ? Math.min(...v) : Math.max(...v)), low = v.indexOf(dir === "lo" ? Math.max(...v) : Math.min(...v));
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${s.label}: ${rounds} round${rounds === 1 ? "" : "s"} from ${val(0)} to ${val(h.length - 1)}${s.best == null ? "" : ", best " + s.fmt(s.best)}">
    <line class="gl" x1="0" x2="${W}" y1="${T}" y2="${T}"/><line class="gl" x1="0" x2="${W}" y1="${(T + H - B) / 2}" y2="${(T + H - B) / 2}"/><line class="ax" x1="0" x2="${W}" y1="${H - B}" y2="${H - B}"/>
    ${h.length > 1 ? `<path class="ar" d="${d} L${pts[pts.length - 1][0]} ${H - B} L${pts[0][0]} ${H - B}Z"/><path class="ln" d="${d}"/>` : ""}
    ${bi >= 0 ? `<circle class="bst" cx="${pts[bi][0]}" cy="${pts[bi][1]}" r="5"/>` : ""}
    <circle class="end" cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="4"/>
    <text class="tk yl" x="${W - R}" y="${T - 4}" text-anchor="end">${val(top)}</text><text class="tk yl" x="${W - R}" y="${H - B - 4}" text-anchor="end">${val(low)}</text><text class="tk" x="${L}" y="${H - 6}">${day(h[0][0])}</text><text class="tk" x="${W - R}" y="${H - 6}" text-anchor="end">${day(h[h.length - 1][0])}</text>
    <line class="xh" x1="0" x2="0" y1="${T}" y2="${H - B}" style="opacity:0"/><circle class="dot" r="5" style="opacity:0"/>
  </svg><div class="tip" style="opacity:0"></div>`;
  const svg = el.querySelector("svg"), xh = el.querySelector(".xh"), dot = el.querySelector(".dot"), tip = el.querySelector(".tip");
  const show = e => {
    const r = svg.getBoundingClientRect(), x = e.clientX - r.left;
    let i = 0, bd = 1e9; pts.forEach((p, j) => { const dd = Math.abs(p[0] - x); if (dd < bd) { bd = dd; i = j; } });
    const [px, py] = pts[i];
    xh.setAttribute("x1", px); xh.setAttribute("x2", px); xh.style.opacity = 1; dot.setAttribute("cx", px); dot.setAttribute("cy", py); dot.style.opacity = 1;
    const hn = histN(h[i]), r0 = Math.round(HP[i] - (hn - 1) / 2) + 1;
    tip.innerHTML = hn > 1 ? `<b>${s.avg(v[i])}</b><span>Average of rounds ${r0}–${r0 + hn - 1} · ${day(h[i][4] || h[i][0])}–${day(h[i][0])}${i === bi ? " · best inside" : ""}</span>` : `<b>${s.fmt(v[i])}</b><span>Round ${r0} · ${day(h[i][0])}${i === bi ? " · best" : ""}</span>`;
    tip.style.opacity = 1; const tw = tip.offsetWidth; tip.style.left = Math.min(W - tw, Math.max(0, px - tw / 2)) + "px"; tip.style.top = Math.max(0, py - 52) + "px";
  };
  const hide = () => { xh.style.opacity = 0; dot.style.opacity = 0; tip.style.opacity = 0; };
  svg.addEventListener("pointermove", show); svg.addEventListener("pointerdown", show); svg.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") hide(); });
  el.hideTip = hide;
}
// one listener for every chart: a tap outside a chart hides its tip
document.addEventListener("pointerdown", e => $$(".pch,.bct").forEach(c => { if (c.hideTip && !c.contains(e.target)) c.hideTip(); }), true);
let pendingNorms = false;
