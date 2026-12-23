/* ABOUT THIS FILE
   Progress, "Game by game": one big dark chart, any game. The name is a picker (games that clearly moved come first); under it the middle
   of your last five rounds and how that compares with the rounds before, then the chart, the modes, and best, last and rounds.
     bigChartHtml(rs)  the empty panel; drawBig() fills it for the game in BIG
   In the chart one bold line is the middle of five rounds moving along, ending in "now"; the band behind it, "before", holds the middle half
   of the rounds before the last five; every round is a tiny dash. A rating is its own line, with no band.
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
const bigPath = (p, soft) => !soft ? "M" + p.map(q => q.map(c => c.toFixed(1)).join(" ")).join("L") : p.map((q, i) => { if (!i) return `M${q[0].toFixed(1)} ${q[1].toFixed(1)}`; const o = p[i - 1], m = ((o[0] + q[0]) / 2).toFixed(1); return `C${m} ${o[1].toFixed(1)} ${m} ${q[1].toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join("");
function bigTrace(el, g, s, f) {
  const h = s.hist, n = h.length, soft = !s.rating && n >= VD_RECENT + 2, W = el.clientWidth, H = 200, T = 34, B = 26, R = 6, lo0 = PROG_DIR(g) === "lo", v = h.map(e => e[1]);
  // the middle of five, moving along; a rating or an old average stands for itself
  const mid = h.map((e, i) => { const w = h.slice(Math.max(0, i - VD_RECENT + 1), i + 1); return !soft || w.some(x => x[2]) ? e[1] : vdMiddle(g, w); });
  let lo = Math.min(...v), hi = Math.max(...v); if (lo === hi) { lo -= 1; hi += 1; }
  const P = histPos(h), end = P[n - 1] || 1, X = i => n === 1 ? W / 2 : 2 + P[i] / end * (W - R - 2), Y = x => T + (lo0 ? x - lo : hi - x) / (hi - lo) * (H - T - B);
  // the line starts at its first full five, past the first rounds ever, which only teach the game
  const from = !soft || h[0][2] ? 0 : vdStart(n);
  const raw = v.map((x, i) => [X(i), Y(x)]), pts = mid.map((x, i) => [X(i), Y(x)]).slice(from), last = pts[pts.length - 1], day = t => PROG_DAY.format(t);
  // the middle half of the rounds before the last five, when there are enough for a verdict
  const old = s.rating || vdOf(g, s).v === "wait" ? [] : vdRounds(s).slice(-VD_RECENT - VD_USUAL, -VD_RECENT).map(e => e[1]).sort((a, b) => a - b), q = f => Y(old[Math.round((old.length - 1) * f)]);
  const by = old.length ? [Math.min(q(.25), q(.75)), Math.max(q(.25), q(.75))] : null; if (by && by[1] - by[0] < 20) { const c = Math.min(H - B - 10, (by[0] + by[1]) / 2); by[0] = c - 10; by[1] = c + 10; }
  const top = lo0 ? lo : hi, txt = x => s.fmt(x).replace(" · ", " "), [na, nb] = bigScore(s, s.rating ? v[n - 1] : f.v), ny = Math.min(last[1] - 3, ...(soft || s.rating ? pts : raw).filter(p => p[0] > W - 90).map(p => p[1])) - 11;
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${s.label}: ${plural(s.plays, "round")}, from ${s.fmt(v[0])} to ${s.fmt(v[n - 1])}">
    ${by ? `<rect class="was" x="0" y="${by[0].toFixed(1)}" width="${W}" height="${(by[1] - by[0]).toFixed(1)}" rx="4"/><text class="wt" x="8" y="${((by[0] + by[1]) / 2 + 4).toFixed(1)}">before</text>` : ""}
    <path class="gl" d="M0 ${H - B}H${W}"/>${s.rating ? "" : `<path class="raw" d="${raw.map(p => `M${(p[0] - 2.5).toFixed(1)} ${p[1].toFixed(1)}h5`).join("")}"/>`}
    ${n > 1 && (soft || s.rating) ? `<path class="ln" d="${bigPath(pts, soft)}"/>` : ""}
    <circle class="end" cx="${last[0]}" cy="${last[1]}" r="6"/><text class="nw" x="${W}" y="${ny.toFixed(1)}" text-anchor="end">now ${g.id === "nback" ? nb : na}</text>
    <text x="0" y="11">best ${txt(top)}</text><text x="0" y="${H - 7}">${day(h[0][4] || h[0][0])}</text>${n > 1 ? `<text x="${W}" y="${H - 7}" text-anchor="end">${day(h[n - 1][0])}</text>` : ""}
    <g class="at" style="opacity:0"><path d="M0 ${T}V${H - B}"/><circle r="5"/></g></svg><div class="tip" style="opacity:0"></div>`;
  const svg = el.firstElementChild, at = el.querySelector(".at"), tip = el.querySelector(".tip");
  const show = e => {
    const x = e.clientX - svg.getBoundingClientRect().left; let i = 0; raw.forEach((p, j) => { if (Math.abs(p[0] - x) < Math.abs(raw[i][0] - x)) i = j; });
    at.style.opacity = tip.style.opacity = 1; at.firstElementChild.setAttribute("transform", `translate(${raw[i][0]} 0)`); at.lastElementChild.setAttribute("cx", raw[i][0]); at.lastElementChild.setAttribute("cy", raw[i][1]);
    tip.innerHTML = `<b>${histN(h[i]) > 1 ? s.avg(v[i]) : s.fmt(v[i])}</b><span>${histN(h[i]) > 1 ? `average of ${histN(h[i])} rounds, ` : ""}${day(h[i][0])}</span>`;
    tip.style.left = Math.min(W - tip.offsetWidth, Math.max(0, raw[i][0] - tip.offsetWidth / 2)) + "px"; tip.style.top = (raw[i][1] < 70 ? raw[i][1] + 14 : raw[i][1] - 58) + "px";
  };
  el.hideTip = () => { at.style.opacity = tip.style.opacity = 0; };
  svg.addEventListener("pointermove", show); svg.addEventListener("pointerdown", show); svg.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") el.hideTip(); });
}
