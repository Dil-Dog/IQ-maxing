/* ABOUT THIS FILE
   Draws the Progress screen.
*/
function renderProgress() {
  const d = S(), stats = d.stats;
  const total = Object.values(stats).reduce((a, s) => a + s.plays, 0);
  // plays per day for the activity grid, from every saved round
  const per = Object.assign({}, actMap());
  d.days.forEach(k => { if (!per[k]) per[k] = 1; });
  const WEEKS = (() => { const el = document.querySelector('#app') || document.body, w = Math.min(el.clientWidth || window.innerWidth, 1200); const card = window.innerWidth >= 900 ? Math.min(w, 900) : w; return Math.max(15, Math.min(53, Math.floor((card - 40) / 14))); })(), today = new Date(); today.setHours(12, 0, 0, 0); // noon: some countries change their clocks at midnight
  const startD = new Date(today); startD.setDate(startD.getDate() - today.getDay() - (WEEKS - 1) * 7);
  let cells = "", active = 0;
  for (let i = 0; i < WEEKS * 7; i++) {
    const dt = new Date(startD); dt.setDate(startD.getDate() + i);
    const k = todayKey(dt), n = per[k] || 0, fut = dt > today; if (n) active++;
    const lv = fut ? "f" : n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
    cells += `<i class="h${lv}" title="${dt.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${n} round${n === 1 ? "" : "s"}"></i>`;
  }
  const skills = CATS.map(c => {
    const games = GAMES.filter(g => g.cat === c.k).map(g => ({ g, ser: progSeries(g) }));
    const tr = games.map(({ g, ser }) => { const ts = ser.filter(s => !s.legacy && !s.rating).map(s => progTrend(rankHist(g, s.hist), PROG_DIR(g))).filter(x => x != null); return ts.length ? ts.reduce((a, b) => a + b, 0) / ts.length : null; }).filter(x => x != null);
    const plays = games.reduce((a, x) => a + x.ser.reduce((b, s) => b + s.plays, 0), 0);
    return { c, games, plays, trend: tr.length ? Math.round(tr.reduce((a, b) => a + b, 0) / tr.length) : null };
  });
  let html = App.header() + `<div class="gbar"><button class="back" id="back" aria-label="All games">←</button><h2>Progress</h2>${gearKey()}</div>
  <section class="prog${total ? "" : " empty"}">
    <div class="ptiles">
      <div class="pt"><span>Rounds played</span><b>${total}</b></div>
      <div class="pt"><span>Days played</span><b>${daysPlayed()}</b></div>
      <div class="pt"><span>Days this week</span><b>${daysThisWeek()}</b></div>
      <div class="pt"><span>Puzzle rating</span><b>${stats.mate ? Math.round(d.chess.rating) : "–"}</b></div>
    </div>
    ${weekRecap(total)}
    ${total ? "" : `<div class="pcard pempty"><h3>No rounds yet</h3><p>Your activity chart and skill trends start after your first round.</p><a class="btn pri" href="#${dayInfo().next.id}"><svg class="plyi" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.2v7.6L10 6z" fill="currentColor"/></svg>Play ${dayInfo().next.name}</a></div>`}<div class="pcard heat"><div class="ph"><h3>Activity</h3><span>${active} active day${active === 1 ? "" : "s"} in the last ${WEEKS} weeks</span></div>
      <div class="hgrid" style="--w:${WEEKS}">${cells}</div>
      <div class="hkey"><span>Less</span><i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>More</span></div></div>
    <div class="pskills">${skills.map(s => `<a class="psk" href="#prog-${s.c.k}">${catIco(s.c.k)}<b>${s.c.name}</b><span>${s.plays} round${s.plays === 1 ? "" : "s"}</span>${s.trend == null ? `<em class="nil">No trend yet</em>` : `<em class="${s.trend > 0 ? "up" : s.trend < 0 ? "down" : ""}">${s.trend > 0 ? trArw(true) + s.trend : s.trend < 0 ? trArw(false) + -s.trend : "±0"}%</em>`}</a>`).join("")}</div>
    ${skills.map(s => `<div class="pcat" id="prog-${s.c.k}"><div class="cathead"><h3>${s.c.name}</h3><span class="s">${s.c.sub}</span></div><div class="pgames">${s.games.filter(x => x.ser.length).map(({ g, ser }) => {
      return `<div class="pcard pg" data-g2="${g.id}"><div class="ph"><h4>${g.name}</h4>${ser.length > 1 ? `<div class="psel">${ser.map((x, i) => `<button data-s="${i}" aria-pressed="${i === 0}">${x.label}</button>`).join("")}</div>` : `<span>${ser[0].label}</span>`}</div><div class="pstat"></div><div class="pch"></div></div>`;
    }).join("")}</div>${s.games.some(x => !x.ser.length) ? `<div class="pnot"><span>Not played yet</span>${s.games.filter(x => !x.ser.length).map(({ g }) => `<button data-play="${g.id}"><svg class="plyi" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.2v7.6L10 6z" fill="currentColor"/></svg>${g.name}</button>`).join("")}</div>` : ""}</div>`).join("")}
  ${normsSection()}</section>`;
  $("#app").innerHTML = html; applyTheme(); enter();
  if (pendingNorms) { pendingNorms = false; const nz = document.getElementById("norms"); if (nz) setTimeout(() => nz.scrollIntoView(), 60); }
  const draw = card => {
    const g = gameById(card.dataset.g2), ser = progSeries(g), i = +(card.dataset.si || 0), s = ser[i], dir = PROG_DIR(g);
    const last = s.hist[s.hist.length - 1][1];
    card.querySelector(".pstat").innerHTML = `<div><span>Best</span><b>${s.best == null ? "–" : s.fmt(s.best)}</b></div><div><span>Last</span><b>${s.fmt(last)}</b></div><div><span>Rounds</span><b>${s.plays}</b></div><p>${s.legacy ? `<span class="tr nil">Scored the old way</span>` : trendTxt(progTrend(rankHist(g, s.hist), dir, s.rating), s.rating, trendK(s.hist))}</p>`;
    progChart(card.querySelector(".pch"), s, dir);
  };
  const cards = $$(".pg[data-g2]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.dataset.drawn = 1; draw(e.target); } }), { rootMargin: "600px 0px" });
    cards.forEach(c => io.observe(c));
  } else cards.forEach(draw);
  $("#app").onclick = e => {
    if (navClick(e)) return;
    const sb = e.target.closest(".psel button"); if (sb) { const card = sb.closest(".pg"); card.dataset.si = sb.dataset.s; $$(".psel button", card).forEach(b => b.setAttribute("aria-pressed", String(b === sb))); draw(card); return; }
    const pb = e.target.closest("[data-play]"); if (pb) { go(pb.dataset.play, pb); return; }
    const sk = e.target.closest(".psk"); if (sk) { e.preventDefault(); const el = document.getElementById(sk.getAttribute("href").slice(1)); if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }
  };
  $("#back").onclick = e => go("", e.currentTarget);
  let rw = innerWidth; const onR = () => { if (location.hash !== "#progress") { removeEventListener("resize", onR); return; } if (innerWidth !== rw) { rw = innerWidth; cards.forEach(c => { if (c.dataset.drawn) draw(c); }); } };
  addEventListener("resize", onR);
}

