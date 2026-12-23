/* ABOUT THIS FILE
   Progress, "Game by game": one big chart on the page itself, any game. The name is a picker (games that clearly moved come first); under it the middle
   of your last five rounds and how that compares with the rounds before, then the chart, the modes, and best, last and rounds.
     bigChartHtml(rs)  the empty panel; drawBig() fills it for the game in BIG
   In the chart one bold line is the middle of five rounds moving along, ending in "now"; the band behind it, "usual 30 to 38%", runs through the
   whole chart and holds the middle half of the rounds before the last five. When the game is clearly up, the gain over it is a soft green.
   Single rounds have no marks: a finger on the chart reads them. A rating is its own line on a light
   fill, with no band: round numbers on the left are the scale, and rings mark where it started and its highest point.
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
    // the cards above already tell what moved: start with the most played game they don't show
    const most = l => l.slice().sort((a, b) => n(b) - n(a))[0], told = CATS.map(c => skillLead(rs.filter(r => r.g.cat === c.k))).filter(r => r && (r.v === "up" || r.v === "down"));
    BIG.id = (most(played.filter(r => !told.includes(r))) || told[0]).g.id; BIG.i = null;
  }
  const grp = (name, l) => l.length ? `<optgroup label="${name}">${l.map(r => `<option value="${r.g.id}"${r.g.id === BIG.id ? " selected" : ""}>${r.g.name}</option>`).join("")}</optgroup>` : "";
  return `<section class="bigc"><h3>Game by game</h3><div class="bcp"><label class="bcs"><span class="bci"></span><select aria-label="Game">${grp("Clearly up", mv("up"))}${grp("Down", mv("down"))}${CATS.map(c => grp(c.name, rest.filter(r => r.g.cat === c.k))).join("")}</select><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></label><div class="bcb"></div></div></section>`;
}
function drawBig() {
  const box = $(".bigc .bcb"); if (!box) return;
  const r = gameReport(gameById(BIG.id)), g = r.g, i = r.all[BIG.i] ? BIG.i : r.all.indexOf(r.s), s = r.all[i], f = bigFacts(g, s, r), [val, unit] = bigScore(s, f.v);
  const end = s.hist[s.hist.length - 1][1], top = Math.round(Math.max(s.best ?? end, end)); // a rating stands at the top already, so it is not said again below
  const cell = (n, w) => `<div><dt>${n}</dt><dd>${w}</dd></div>`, short = v => { const [a, b] = bigScore(s, v); return b && g.id === "nback" ? `${a} <small>${b}</small>` : a; };
  $(".bigc .bci").innerHTML = gameIco(g.id);
  box.innerHTML = `<p class="bcv"><b>${val}</b>${unit ? `<span>${unit}</span>` : ""}</p><p class="bcw ${f.cls}">${f.cls ? trArw(f.cls === "up") : ""}${f.say}</p>
    <div class="bct"></div>${r.all.length > 1 ? `<div class="psel">${r.all.map((x, j) => `<button data-s="${j}" aria-pressed="${j === i}">${x.label}</button>`).join("")}</div>` : ""}
    <dl>${s.rating ? cell("Started at", short(s.hist[0][1])) + (top > Math.round(f.v) ? cell("Highest", short(top)) : "") : `${s.best == null ? "" : cell("Best", short(s.best))}${cell("Last", short(end))}`}${cell(s.rating ? "Rated rounds" : "Rounds", s.plays)}</dl>
    <button class="playgame" data-play="${g.id}">Play ${g.name}</button>`;
  // drawn to the panel's width, and again whenever that changes (the page settles, the phone turns)
  const el = box.querySelector(".bct"); let w = 0;
  const fit = () => { if (el.clientWidth && el.clientWidth !== w) { w = el.clientWidth; bigTrace(el, g, s, f); } };
  fit(); new ResizeObserver(fit).observe(el);
}
// the round numbers a rating's scale shows: three or four of them between its lowest and highest point
function scaleSteps(lo, hi) {
  const w = (hi - lo) / 3.500, p = 10 ** Math.floor(Math.log10(w)), step = [1, 2, 5, 10].map(k => k * p).find(k => k >= w), out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(v);
  return out;
}
// where the band's name stands: the first of its places with nothing of the line near it
function bandLabel(by, pts, W, H, w) {
  const mid = (by[0] + by[1]) / 2 + 4, at = []; pts = pts.flatMap((p, i) => { const o = pts[i - 1]; return o ? [.2, .4, .6, .8, 1].map(t => [o[0] + (p[0] - o[0]) * t, o[1] + (p[1] - o[1]) * t]) : [p]; });
  for (const y of [...(by[1] - by[0] < 18 ? [] : [mid]), by[1] + 14, by[0] - 7]) for (const x of [10, W - w - 10]) if (y > 12 && y < H - 30) at.push([x, y, Math.min(99, ...pts.filter(p => p[0] > x - 12 && p[0] < x + w + 12).map(p => Math.abs(p[1] - y + 4)))]);
  return at.find(a => a[2] > 14) || at.sort((a, b) => b[2] - a[2])[0];
}
function bigTrace(el, g, s, f) {
  const h = s.hist, n = h.length, W = el.clientWidth, H = 200, T = 20, B = 30, lo0 = PROG_DIR(g) === "lo", v = h.map(e => e[1]), mid = vdMiddles(g, h, s.rating), soft = !s.rating;
  // the line starts at its first full five, past the first rounds ever, which only teach the game; so does the chart
  const from = !soft || h[0][2] || n < VD_RECENT + 2 ? 0 : vdStart(n), day = t => PROG_DAY.format(t), old = vdBand(g, s);
  const seen = mid.slice(from).concat(old || []); let lo = Math.min(...seen), hi = Math.max(...seen); if (lo === hi) { lo -= 1; hi += 1; }
  // the end of the line has its name beside it, so nothing it could cross
  const [na, nb] = bigScore(s, f.v), now = s.rating ? "now" : g.id === "nback" ? nb : na, E = W - Math.max(62, 20 + now.length * 10);
  const A = s.rating ? 40 : 3, P = histPos(h), p0 = P[from], end = P[n - 1] - p0 || 1, X = i => n - 1 === from ? E : A + (P[i] - p0) / end * (E - A), Y = x => T + (lo0 ? x - lo : hi - x) / (hi - lo) * (H - T - B - 24);
  const pts = mid.map((x, i) => [X(i), Y(x)]).slice(from), last = pts[pts.length - 1], line = bigPath(pts, soft);
  const by = old ? old.map(Y).sort((a, b) => a - b) : null; if (by && by[1] - by[0] < 6) { const c = (by[0] + by[1]) / 2; by[0] = c - 3; by[1] = c + 3; } // a range of one score still shows
  const name = old && "usual " + rtBand(g, old).replace("–", " to "), lab = by && bandLabel(by, pts, E, H, name.length * 5.8), gain = by && f.cls === "up" && pts.length > 1 && last[1] < by[0];
  // a rating: its scale, and rings at the start and at the highest point (unless that is now)
  const peak = v.lastIndexOf(Math.max(...v)), top = s.rating && peak === n - 1 && n > 1, ring = (i, w) => `<circle class="mk" cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="5"/><text class="wt" x="${pts[i][0].toFixed(1)}" y="${(pts[i][1] + (w === "start" ? 24 : -12)).toFixed(1)}" text-anchor="${w === "start" ? "start" : "middle"}">${w}</text>`;
  const scale = s.rating ? scaleSteps(lo, hi).map(x => `<path class="gl" d="M${A} ${Y(x).toFixed(1)}H${E}"/><text x="0" y="${(Y(x) + 4).toFixed(1)}">${x}</text>`).join("") : "";
  const area = s.rating && pts.length > 1 ? `<defs><linearGradient id="rtfill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs><path fill="url(#rtfill)" d="${line}V${H - B + 6}H${pts[0][0].toFixed(1)}Z"/>` : "";
  el.innerHTML = `${gain ? `<svg class="gain" width="${E}" height="${by[0].toFixed(1)}" aria-hidden="true"><path d="${line}V${H}H${pts[0][0].toFixed(1)}Z"/></svg>` : ""}<svg class="draw" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${s.label}: ${plural(s.plays, "round")}, from ${s.fmt(v[0])} to ${s.fmt(v[n - 1])}">
    ${by ? `<rect class="usb" x="0" y="${by[0].toFixed(1)}" width="${W}" height="${(by[1] - by[0]).toFixed(1)}" rx="4"/>` : ""}
    ${scale}${area}<path class="gl" d="M0 ${H - B + 6}H${W}"/>${pts.length > 1 ? `<path class="ln${soft ? "" : " rt"}" d="${line}"/>` : ""}${lab ? `<text class="wt" x="${lab[0]}" y="${lab[1].toFixed(1)}">${name}</text>` : ""}
    ${s.rating && n > 2 ? ring(0, "start") + (top || !peak ? "" : ring(peak, "best")) : ""}<circle class="end" cx="${last[0]}" cy="${last[1]}" r="8"/><text class="nw" x="${E + 15}" y="${(last[1] + (soft || top ? -1 : 5)).toFixed(1)}">${now}</text>${soft ? `<text class="wt" x="${E + 15}" y="${(last[1] + 13).toFixed(1)}">${n < VD_RECENT ? "so far" : "last five"}</text>` : top ? `<text class="wt" x="${E + 15}" y="${(last[1] + 13).toFixed(1)}">your best</text>` : ""}
    ${pts.length > 1 ? `<text x="${s.rating ? A : 0}" y="${H - 6}">${day(h[from][4] || h[from][0])}</text><text x="${E}" y="${H - 6}" text-anchor="end">${day(h[n - 1][0])}</text>` : ""}
    <g class="at" style="opacity:0"><path d="M0 ${T}V${H - B + 6}"/><circle r="5"/></g></svg><div class="tip" style="opacity:0"></div>`;
  const svg = el.querySelector(".draw"), at = el.querySelector(".at"), tip = el.querySelector(".tip"), one = i => histN(h[i]) > 1 ? `average of ${histN(h[i])} rounds` : "";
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
