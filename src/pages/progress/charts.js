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
    out.push({ key: k, label, fmt, hist: h, plays: st[k].plays, best: st[k].best, legacy: !!(m && !g.modes && g.id !== "mate"), rating: g.id === "coach" || (g.id === "mate" && m !== "rush") });
  }
  return out.sort((a, b) => (a.legacy - b.legacy) || b.hist.length - a.hist.length);
}
// how much better the recent rounds are than the early ones, as a signed percentage (positive = improving)
function progTrend(hist, dir, pts) {
  // first k rounds vs last k rounds (k up to 10), weighted by game count so merged history blocks count properly
  const N = hist.reduce((a, e) => a + histN(e), 0); if (N < 4) return null;
  const k = Math.min(10, Math.floor(N / 2));
  const take = es => { let left = k, s = 0; for (const e of es) { const t = Math.min(left, histN(e)); s += e[1] * t; left -= t; if (!left) break; } return s / k; };
  const a = take(hist), b = take(hist.slice().reverse());
  if (pts) return Math.round(b - a);
  if (!a) return null;
  const pct = (b - a) / Math.abs(a) * 100;
  return Math.round(dir === "lo" ? -pct : pct);
}
// drawn up/down arrows for trends (the ▲▼ text glyphs can look like emoji on iPhone, v170)
const trArw = up => `<svg class="trarw" viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? "M5 1.5 9.2 8.5H.8z" : "M5 8.5 .8 1.5h8.4z"}" fill="currentColor"/></svg>`;
const trendTxt = (t, pts) => t == null ? `<span class="tr nil">Play 4+ rounds for a trend</span>` : `<span class="tr ${t > 0 ? "up" : t < 0 ? "down" : ""}">${t > 0 ? trArw(true) + t + (pts ? " points" : "% better") : t < 0 ? trArw(false) + (-t) + (pts ? " points" : "% worse") : "Holding steady"}</span><span class="tr-sub"> ${pts ? "rating, " : ""}last 10 vs first 10 ${pts ? "games" : "rounds"}</span>`;
const PROG_DAY = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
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
  const day = t => PROG_DAY.format(t);
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${s.label}: ${h.length} rounds from ${s.fmt(v[0])} to ${s.fmt(v[v.length - 1])}, best ${s.fmt(s.best)}">
    <line class="gl" x1="0" x2="${W}" y1="${T}" y2="${T}"/><line class="gl" x1="0" x2="${W}" y1="${(T + H - B) / 2}" y2="${(T + H - B) / 2}"/><line class="ax" x1="0" x2="${W}" y1="${H - B}" y2="${H - B}"/>
    ${h.length > 1 ? `<path class="ar" d="${d} L${pts[pts.length - 1][0]} ${H - B} L${pts[0][0]} ${H - B}Z"/><path class="ln" d="${d}"/>` : ""}
    ${bi >= 0 ? `<circle class="bst" cx="${pts[bi][0]}" cy="${pts[bi][1]}" r="5"/>` : ""}
    <circle class="end" cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="4"/>
    <text class="tk yl" x="${W - R}" y="${T - 4}" text-anchor="end">${s.fmt(dir === "lo" ? Math.min(...v) : Math.max(...v))}</text><text class="tk yl" x="${W - R}" y="${H - B - 4}" text-anchor="end">${s.fmt(dir === "lo" ? Math.max(...v) : Math.min(...v))}</text><text class="tk" x="${L}" y="${H - 6}">${day(h[0][0])}</text><text class="tk" x="${W - R}" y="${H - 6}" text-anchor="end">${day(h[h.length - 1][0])}</text>
    <line class="xh" x1="0" x2="0" y1="${T}" y2="${H - B}" style="opacity:0"/><circle class="dot" r="5" style="opacity:0"/>
  </svg><div class="tip" style="opacity:0"></div>`;
  const svg = el.querySelector("svg"), xh = el.querySelector(".xh"), dot = el.querySelector(".dot"), tip = el.querySelector(".tip");
  const show = e => {
    const r = svg.getBoundingClientRect(), x = e.clientX - r.left;
    let i = 0, bd = 1e9; pts.forEach((p, j) => { const dd = Math.abs(p[0] - x); if (dd < bd) { bd = dd; i = j; } });
    const [px, py] = pts[i];
    xh.setAttribute("x1", px); xh.setAttribute("x2", px); xh.style.opacity = 1; dot.setAttribute("cx", px); dot.setAttribute("cy", py); dot.style.opacity = 1;
    const hn = histN(h[i]), r0 = Math.round(HP[i] - (hn - 1) / 2) + 1;
    tip.innerHTML = hn > 1 ? `<b>${s.fmt(v[i])}</b><span>Average of rounds ${r0}–${r0 + hn - 1} · ${day(h[i][4] || h[i][0])}–${day(h[i][0])}${i === bi ? " · best inside" : ""}</span>` : `<b>${s.fmt(v[i])}</b><span>Round ${r0} · ${day(h[i][0])}${i === bi ? " · best" : ""}</span>`;
    tip.style.opacity = 1; const tw = tip.offsetWidth; tip.style.left = Math.min(W - tw, Math.max(0, px - tw / 2)) + "px"; tip.style.top = Math.max(0, py - 52) + "px";
  };
  const hide = () => { xh.style.opacity = 0; dot.style.opacity = 0; tip.style.opacity = 0; };
  svg.addEventListener("pointermove", show); svg.addEventListener("pointerdown", show); svg.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") hide(); });
  document.addEventListener("pointerdown", e => { if (!el.contains(e.target)) hide(); }, true);
}
let pendingNorms = false;
