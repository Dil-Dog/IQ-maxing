/* ABOUT THIS FILE
   Progress, "Game by game": one big dark chart, any game. The name is a picker (games that clearly moved come first); under it the middle
   of your last five rounds and how that compares with the rounds before, then the chart, the modes, and best, last and rounds.
     bigChartHtml(rs)  the empty panel; drawBig() fills it for the game in BIG
   In the chart one bold line is the middle of five rounds moving along, ending in "now"; the band behind it, "usual before", holds the
   middle half of the rounds before the last five. When the game is clearly up, the gain over that band is filled softly in green.
   Single rounds have no marks: a finger on the chart reads them. A rating is its own line, with no band.
   A part of progress-lab.js.
*/
const BIG = { id: null, i: null };
// a score in two sizes: "3-back" and "54%", "46" and "points"
function bigScore(s, v) {
  const [a, b] = s.fmt(v).split(" · "), m = a.match(/^(\S*\d\S*) ([a-z]+)$/i);
  return m ? [m[1], m[2] === "pts" ? "points" : m[2]] : [a, b || ""];
}
// what the panel says about one kind of round: the number, and up, down, steady or how many rounds are still needed
function bigFacts(g, s, r) {
  if (s.rating) {
    const old = s.hist.filter(e => e[0] <= Date.now() - 30 * 864e5).pop(), v = r.rating && s === r.s ? r.value : s.hist[s.hist.length - 1][1], d = old ? Math.round(v - old[1]) : null;
    return { v, cls: d > 0 ? "up" : d < 0 ? "down" : "", say: d == null ? "Your rating now" : d ? `${Math.abs(d)} ${d > 0 ? "higher" : "lower"} than 30 days ago` : "The same as 30 days ago" };
  }
  const k = vdOf(g, s), v = vdUsual(g, s);
  if (k.v === "wait") return { v, cls: "", say: `${plural(k.need, "more round")} to see a trend` };
  if (k.v === "level") return { v, cls: "", say: "Steady against earlier rounds" };
  const gap = vdGap(g, k); return { v, before: k.before, cls: k.v, say: /was /.test(gap) ? (k.v === "up" ? "Up" : "Down") + " from " + gap.split("was ")[1] : gap + " than before" };
}
function bigChartHtml(rs) {
  const played = rs.filter(r => r.s), mv = v => played.filter(r => r.v === v), rest = played.filter(r => r.v !== "up" && r.v !== "down");
  if (!played.length) return ""; // a save can count rounds without holding any of them
  if (!played.some(r => r.g.id === BIG.id)) {
    const n = r => r.s.hist.filter(e => Date.now() - e[0] < 30 * 864e5).length;
    BIG.id = (mv("up")[0] || mv("down")[0] || rest.slice().sort((a, b) => n(b) - n(a))[0]).g.id; BIG.i = null;
  }
  const grp = (name, l) => l.length ? `<optgroup label="${name}">${l.map(r => `<option value="${r.g.id}"${r.g.id === BIG.id ? " selected" : ""}>${r.g.name}</option>`).join("")}</optgroup>` : "";
  return `<section class="bigc"><h3>Game by game</h3><div class="bcp"><label class="bcs"><span class="bci"></span><select aria-label="Game">${grp("Clearly up", mv("up"))}${grp("Down", mv("down"))}${CATS.map(c => grp(c.name, rest.filter(r => r.g.cat === c.k))).join("")}</select><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></label><div class="bcb"></div></div></section>`;
}
function drawBig() {
  const box = $(".bigc .bcb"); if (!box) return;
  const r = gameReport(gameById(BIG.id)), g = r.g, i = r.all[BIG.i] ? BIG.i : r.all.indexOf(r.s), s = r.all[i], f = bigFacts(g, s, r), [val, unit] = bigScore(s, f.v);
  const cell = (n, w) => `<div><dt>${n}</dt><dd>${w}</dd></div>`, short = v => { const [a, b] = bigScore(s, v); return b && g.id === "nback" ? `${a} <small>${b}</small>` : a; };
  $(".bigc .bci").innerHTML = gameIco(g.id);
  box.innerHTML = `<p class="bcv"><b>${val}</b>${unit ? `<span>${unit}</span>` : ""}</p><p class="bcw ${f.cls}">${f.cls ? trArw(f.cls === "up") : ""}${f.say}</p>
    <div class="bct"></div>${r.all.length > 1 ? `<div class="psel">${r.all.map((x, j) => `<button data-s="${j}" aria-pressed="${j === i}">${x.label}</button>`).join("")}</div>` : ""}
    <dl>${s.best == null ? "" : cell(s.rating ? "Highest" : "Best", short(s.best))}${cell("Last", short(s.hist[s.hist.length - 1][1]))}${cell("Rounds", s.plays)}</dl>
    <button class="playgame" data-play="${g.id}">Play ${g.name}</button>`;
  // drawn to the panel's width, and again whenever that changes (the page settles, the phone turns)
  const el = box.querySelector(".bct"); let w = 0;
  const fit = () => { if (el.clientWidth && el.clientWidth !== w) { w = el.clientWidth; bigTrace(el, g, s, f); } };
  fit(); new ResizeObserver(fit).observe(el);
}
// a line through the points: straight between real scores, soft for the middles (it never runs past one of them)
function bigPath(p, soft) {
  const f = c => c.toFixed(1); if (!soft || p.length < 3) return "M" + p.map(q => q.map(f).join(" ")).join("L");
  const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / Math.max(.01, q[0] - p[i][0])), m = p.map((q, i) => { const a = d[i - 1], b = d[i]; return a == null || b == null ? 0 : a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  return p.map((q, i) => { if (!i) return `M${f(q[0])} ${f(q[1])}`; const o = p[i - 1], w = (q[0] - o[0]) / 3; return `C${f(o[0] + w)} ${f(o[1] + m[i - 1] * w)} ${f(q[0] - w)} ${f(q[1] - m[i] * w)} ${f(q[0])} ${f(q[1])}`; }).join("");
}
// where the band's name stands: the first of its places with nothing of the line near it
function bandLabel(by, pts, W, H) {
  const w = 70, mid = (by[0] + by[1]) / 2 + 4, at = []; pts = pts.flatMap((p, i) => { const o = pts[i - 1]; return o ? [.2, .4, .6, .8, 1].map(t => [o[0] + (p[0] - o[0]) * t, o[1] + (p[1] - o[1]) * t]) : [p]; });
  for (const y of [mid, by[1] + 14, by[0] - 7]) for (const x of [10, W - w - 10]) if (y > 12 && y < H - 30) at.push([x, y, Math.min(99, ...pts.filter(p => p[0] > x - 12 && p[0] < x + w + 12).map(p => Math.abs(p[1] - y + 4)))]);
  return at.find(a => a[2] > 14) || at.sort((a, b) => b[2] - a[2])[0];
}
function bigTrace(el, g, s, f) {
  const h = s.hist, n = h.length, soft = !s.rating && n >= VD_RECENT + 2, W = el.clientWidth, H = 200, T = 36, B = 30, R = 8, lo0 = PROG_DIR(g) === "lo", v = h.map(e => e[1]);
  // the middle of five, moving along; a rating or an old average stands for itself
  const mid = h.map((e, i) => { const w = h.slice(Math.max(0, i - VD_RECENT + 1), i + 1); return !soft || w.some(x => x[2]) ? e[1] : vdMiddle(g, w); });
  // the line starts at its first full five, past the first rounds ever, which only teach the game; so does the chart
  const from = !soft || h[0][2] ? 0 : vdStart(n), day = t => PROG_DAY.format(t);
  // the middle half of the rounds before the last five, when there are enough for a verdict
  const old = s.rating || vdOf(g, s).v === "wait" ? [] : vdRounds(s).slice(-VD_RECENT - VD_USUAL, -VD_RECENT).map(e => e[1]).sort((a, b) => a - b), q = f => old[Math.round((old.length - 1) * f)];
  const seen = mid.slice(from).concat(old.length ? [q(.25), q(.75)] : []); let lo = Math.min(...seen), hi = Math.max(...seen); if (lo === hi) { lo -= 1; hi += 1; }
  const P = histPos(h), p0 = P[from], end = P[n - 1] - p0 || 1, X = i => n - 1 === from ? W / 2 : 3 + (P[i] - p0) / end * (W - R - 5), Y = x => T + (lo0 ? x - lo : hi - x) / (hi - lo) * (H - T - B - 8);
  const pts = mid.map((x, i) => [X(i), Y(x)]).slice(from), last = pts[pts.length - 1];
  const by = old.length ? [Math.min(Y(q(.25)), Y(q(.75))), Math.max(Y(q(.25)), Y(q(.75)))] : null; if (by && by[1] - by[0] < 24) { const c = Math.min(H - B - 12, Math.max(T, (by[0] + by[1]) / 2)); by[0] = c - 12; by[1] = c + 12; }
  const [na, nb] = bigScore(s, s.rating ? v[n - 1] : f.v), now = g.id === "nback" ? nb : na, ny = Math.min(last[1] - 4, ...pts.filter(p => p[0] > W - 90).map(p => p[1])) - 13, line = bigPath(pts, soft), lab = by && bandLabel(by, pts, W, H);
  // the gain, only when the verdict is up: what the last stretch of the line has over the band's better edge, or over its middle if it ends close to that edge
  const edge = by && (last[1] < by[0] - 10 ? by[0] : (by[0] + by[1]) / 2), since = by ? pts[pts.findLastIndex(p => p[1] >= edge) + 1] || last : last, x0 = by && pts[Math.max(0, pts.indexOf(since) - 1)][0];
  const gain = by && f.cls === "up" && pts.length > 1 ? `<defs><linearGradient id="bcgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity=".42"/><stop offset="1" stop-opacity=".08"/></linearGradient><clipPath id="bcgc"><rect x="${x0.toFixed(1)}" y="0" width="${W}" height="${edge.toFixed(1)}"/></clipPath></defs><path class="gain" clip-path="url(#bcgc)" d="${line}V${H}H${pts[0][0].toFixed(1)}Z"/>` : "";
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${s.label}: ${plural(s.plays, "round")}, from ${s.fmt(v[0])} to ${s.fmt(v[n - 1])}">
    ${by ? `<rect class="was" x="0" y="${by[0].toFixed(1)}" width="${W}" height="${(by[1] - by[0]).toFixed(1)}" rx="4"/>` : ""}${gain}
    <path class="gl" d="M0 ${H - B + 6}H${W}"/>${pts.length > 1 ? `<path class="ln" d="${line}"/>` : ""}${lab ? `<text class="wt" x="${lab[0]}" y="${lab[1].toFixed(1)}">usual before</text>` : ""}
    <circle class="end" cx="${last[0]}" cy="${last[1]}" r="8"/><text class="nw" x="${pts.length > 1 ? W : W / 2}" y="${ny.toFixed(1)}" text-anchor="${pts.length > 1 ? "end" : "middle"}">now ${now}</text>
    ${pts.length > 1 ? `<text x="0" y="${H - 6}">${day(h[from][4] || h[from][0])}</text><text x="${W}" y="${H - 6}" text-anchor="end">${day(h[n - 1][0])}</text>` : ""}
    <g class="at" style="opacity:0"><path d="M0 ${T}V${H - B + 6}"/><circle r="5"/></g></svg><div class="tip" style="opacity:0"></div>`;
  const svg = el.firstElementChild, at = el.querySelector(".at"), tip = el.querySelector(".tip"), one = i => histN(h[i]) > 1 ? `average of ${histN(h[i])} rounds` : "";
  // the finger reads the line, and under it the single round of that day
  const show = e => {
    const x = e.clientX - svg.getBoundingClientRect().left; let j = 0; pts.forEach((p, k) => { if (Math.abs(p[0] - x) < Math.abs(pts[j][0] - x)) j = k; }); const i = j + from, [px, py] = pts[j];
    at.style.opacity = tip.style.opacity = 1; at.firstElementChild.setAttribute("transform", `translate(${px} 0)`); at.lastElementChild.setAttribute("cx", px); at.lastElementChild.setAttribute("cy", py);
    tip.innerHTML = `<b>${histN(h[i]) > 1 ? s.avg(mid[i]) : s.fmt(mid[i])}</b><span>${[one(i), soft && !one(i) ? `middle of 5 rounds, this one ${s.fmt(v[i])}` : "", day(h[i][0])].filter(Boolean).join(", ")}</span>`;
    tip.style.left = Math.min(W - tip.offsetWidth, Math.max(0, px - tip.offsetWidth / 2)) + "px"; tip.style.top = (py < 70 ? py + 14 : py - 58) + "px";
  };
  el.hideTip = () => { at.style.opacity = tip.style.opacity = 0; };
  svg.addEventListener("pointermove", show); svg.addEventListener("pointerdown", show); svg.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") el.hideTip(); });
}
