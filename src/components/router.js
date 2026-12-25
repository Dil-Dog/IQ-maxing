/* ABOUT THIS FILE
   App: opens screens and games from the address (#today, #mate ...) and runs each game.
*/
const App = {
  current: null, cleanups: [],
  clean() { this.cleanups.forEach(f => { try { f(); } catch (e) {} }); this.cleanups = []; window.IQ_test = null; },
  skip: null,
  route() { if (this.skip !== null) { const s = this.skip; this.skip = null; if (s === location.hash.slice(1) && ((this.current && this.current.id === s) || (s === "progress" && $(".prog")))) return; } const id = location.hash.slice(1); const g = gameById(id); if (g && (g.id === "mate" || g.id === "coach") && !window.Chess) { const cs = document.getElementById("chessjs"); if (cs && !cs.dataset.wait) { cs.dataset.wait = 1; cs.addEventListener("load", () => { delete cs.dataset.wait; this.route(); }, { once: true }); } if (cs) return; } const H0 = document.documentElement.dataset.scr; if (g && H0 === "games") this.place = { id: this.shown, y: scrollY }; const from = this.current; this.clean(); const sv = id.startsWith("skill-") && catOf(id.slice(6)) ? id : ""; const gv = id === "games" || sv; if (!g) this.backTo = id === "" ? "" : gv ? id : id === "progress" ? "progress" : ""; const H = document.documentElement; H.classList.remove("help", "first", "sheet-open"); H.dataset.scr = g ? "game" : id === "progress" ? "prog" : gv ? "games" : "home"; if (g) this.openGame(g); else if (id === "progress") { this.current = null; renderProgress(); } else { this.current = null; this.render(gv ? (sv || "games") : ""); } this.shown = id; window.scrollTo(0, from && !g && this.place && this.place.id === id ? this.place.y : 0); if (sv) { const c = $(".skchips .on"), r = c && c.parentNode; if (r) r.scrollLeft = c.offsetLeft - r.offsetLeft - (r.clientWidth - c.offsetWidth) / 2; } if (!g && pendingCat) { const el = document.getElementById("cat-" + pendingCat); pendingCat = null; if (el) el.scrollIntoView(); } Chrome.paint(); },
  header() {
    const d = S(); const total = Object.values(d.stats).reduce((a, s) => a + s.plays, 0);
    const cur = this.current ? this.current.cat : null;
    return `<header class="top"><a class="brand" href="#" aria-label="IQ Maxing home"><span class="mk">IQ</span><span class="bn">IQ Maxing</span></a>
      <nav class="links" aria-label="Skills"><button class="${cur || location.hash === "#progress" ? "" : "on"}" data-home="1">Train</button>${CATS.map(c => `<button data-cat="${c.k}" class="${cur === c.k ? "on" : ""}">${c.name}</button>`).join("")}<button data-prog="1" class="${location.hash === "#progress" ? "on" : ""}">Progress</button></nav>
      <div class="chips"><span class="chip">This week <b>${weekPlays(() => true)}</b></span><span class="chip">Total <b>${total}</b></span><span class="chip" id="sync" title="Where your progress is saved">${Store.synced ? "Synced" : Store.ro ? "Not saved" : "Saved here"}</span><button class="tgl" id="prg" data-prog="1" aria-label="Progress" title="Progress"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/></svg></button><button class="tgl" id="snd" data-snd="1"></button><button class="tgl" id="tgl" data-tgl="1"></button></div></header>`;
  },
  renderSync() { const el = $("#sync"); if (el) el.textContent = Store.unsaved ? "Not saved" : Store.synced ? "Synced" : Store.ro ? "Not saved" : "Saved here"; const w = document.getElementById("savewarn"); if (w) w.innerHTML = saveWarn(); const sp = document.getElementById("sprog"); if (sp) sp.textContent = progNote(); },
  render(view) {
    const picks = dailyPicks(); const doneN = picks.filter(g => playedToday(g.id)).length;
    const next = picks.find(g => !playedToday(g.id)) || picks[0];
    const date = new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    const head = doneN === picks.length ? `<span class="ln"><span>All six</span></span><span class="ln ind"><span>done</span></span>` : `<span class="ln"><span>Sharpen</span></span><span class="ln ind"><span>your mind</span></span>`;
    let html = this.header();
    html += view ? gamesView(view) : hero2();
    if (view === "games") html += `<footer class="foot"><span>${GAMES.length} games · progress saves after every round.</span></footer>`;
    $("#app").innerHTML = html; applyTheme(); enter();
    $("#app").onclick = e => {
      if (navClick(e)) return;
      const sk = e.target.closest("[data-skill]"); if (sk) { location.hash = "skill-" + sk.dataset.skill; return; }
      const tb = e.target.closest("[data-tab]"); if (tb) { e.preventDefault(); location.hash = tb.dataset.tab; return; }
      const b = e.target.closest("[data-g]"); if (b) { go(b.dataset.g, b); return; }
    };
  },
  openGame(g) {
    this.current = g;
    const c = catOf(g.cat);
    const modesH = g.modes ? `<div class="modes" role="group" aria-label="Difficulty">${g.modes.map(m => `<button class="mode" data-m="${m.k}">${m.label}</button>`).join("")}</div>` : "";
    { const di = dayInfo();
      $("#app").innerHTML = this.header() + `<div class="gwrap"><div class="gmain"><div class="gbar"><button class="back" id="back" aria-label="All games">←</button><h2${g.name.length > 10 ? ' class="glong"' : ""}>${gameIco(g.id, "gico gh")}${g.name}</h2><span class="chip">${catIco(c.k)}<span class="gcode">${gcode(g)}</span> ${c.name}</span><button class="ghelp" id="ghelp" aria-label="How to play">?</button><div class="gmeta" id="gmeta"></div></div><div class="stage" id="stage"></div></div><aside class="gside" aria-label="How to play and difficulty">${manual(g)}<p class="howto">${g.how}</p>${modesH}<div class="gmini">${ringGlobe(di.frac, 48)}<div><b>Today ${di.doneN} of ${di.picks.length}</b><br>${di.doneN === di.picks.length ? "All done" : "Next: " + di.next.name}</div></div></aside></div>`;
      $("#ghelp").onclick = () => { manualBest(g); document.documentElement.classList.toggle("help"); };
    }
    applyTheme(); enter();
    $("#app").onclick = e => { navClick(e); };
    $("#back").onclick = e => { const bt = App.backTo; if (bt) location.hash = bt; else go("", e.currentTarget); };
    { const h = $(".howto"); if (h) h.onclick = () => h.classList.toggle("open"); }
    $$(".mode").forEach(b => b.onclick = () => { S().modes[g.id] = b.dataset.m; Store.saveLocal(); this.clean(); this.start(g); });
    this.start(g);
  },
  start(g) {
    const m = modeOf(g); $$(".mode").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
    document.documentElement.toggleAttribute("data-room", g.room ? g.room() : g.cat === "memory"); // the memory games and Unscramble turn the whole screen dark (themes/lab/screens/dark-room.css)
    document.documentElement.dataset.play = g.id; // the game on screen, then "results": Greek puts a landscape behind some (themes/greek/play-landscape.css)
    ModeKey.put(); const stage = $("#stage"); stage.innerHTML = ""; stage.classList.remove("out", "stage-in"); void stage.offsetWidth; stage.classList.add("stage-in"); let alive = true; this.cleanups.push(() => alive = false);
    const key = statKey(g.id, m);
    const bestChip = () => { const st = S().stats[key]; if (g.id !== "mate") $("#gmeta").innerHTML = st && st.best != null ? `<span class="chip">Best <b>${g.fmt(st.best).replace(/ (moves|pts|correct|digits)$/, "<u> $1</u>")}</b></span>` : ""; };
    bestChip();
    const ctx = {
      mode: m,
      t: (f, ms) => { const id = setTimeout(() => alive && f(), ms); this.cleanups.push(() => clearTimeout(id)); },
      iv: (f, ms) => { const id = setInterval(() => alive && f(), ms); this.cleanups.push(() => clearInterval(id)); },
      key: f => { const h = e => { if (e.target.tagName === "INPUT" && !e.code.startsWith("Space")) return; f(e); }; document.addEventListener("keydown", h); this.cleanups.push(() => document.removeEventListener("keydown", h)); },
      // away(hidden, back): the app went to the background, and came back
      away: (gone, back) => { const h = () => { if (alive) (document.hidden ? gone : back)(); }; document.addEventListener("visibilitychange", h); this.cleanups.push(() => document.removeEventListener("visibilitychange", h)); },
      meta: html => { $("#gmeta").innerHTML = html; },
      done: (score, note, extra) => {
        if (!alive) return; this.clean();
        const r = record(key, score, g.dir); /* the line above keeps the old best: the finished board must not tell what the result says */ window.__jd = g.id;
        const past = S().stats[key].hist.slice(0, -1), prev = past.map(h => h[1]); // past = saved entries, prev = just the scores
        const show = () => { if (!stage.isConnected) return; stage.classList.remove("out"); document.documentElement.removeAttribute("data-room"); document.documentElement.dataset.play = "results";
        const sig = "​‌​​​‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​​​‌​​​‌‌​‌‌‌‌​‌‌​​‌‌‌";
        stage.innerHTML = resultPage(g, m, score, note, extra, past, r, sig); // both looks
        const nl = stage.querySelector("[data-norms]"); if (nl) nl.onclick = () => { pendingNorms = true; };
        $("#again").onclick = () => this.start(g); { const bk = App.backTo, h = $("#home"); h.textContent = h.classList.contains("pri") ? "Back to Today" : !bk ? "Today" : bk === "progress" ? "Progress" : bk === "games" ? "All games" : catOf(bk.slice(6)).name; h.onclick = e => { if (bk && !h.classList.contains("pri")) location.hash = bk; else go("", e.currentTarget); }; }
        wireResult(stage, g, score);
        Sound.play(r.isBest && !r.first ? "win" : "end");
        if (window.Online) Online.result(stage.querySelector("[data-olb]"), key);
        };
        if (reduced) show(); else if (!handOver(stage, show)) { stage.classList.add("out"); setTimeout(show, 300); } // a finished board goes into the results (pages/games/results-handover.js)
      },
    };
    g.mount(stage, ctx); if (g.id !== "coach") LiveLine.watch(stage, raceBar(stage, g, S().stats[key]), liveBest(g, S().stats[key]));
  }
};

function navClick(e) {
  const pg = e.target.closest("[data-prog]"); if (pg) { if (location.hash !== "#progress") { if (App.current) location.hash = "progress"; else go("progress", pg); } return true; }
  if (e.target.closest("[data-snd]")) { S().muted = !S().muted; Store.commit(); Sound.paint(); if (!S().muted) Sound.play("good"); return true; }
  if (e.target.closest("[data-tgl]")) { S().theme = themeNow() === "dark" ? "light" : "dark"; Store.commit(); applyTheme(); return true; }
  const b = e.target.closest("[data-cat],[data-home]"); if (!b) return false;
  const k = b.dataset.cat || null;
  if (App.current || location.hash === "#progress") { pendingCat = k; go("", b); }
  else if (k) { const el = document.getElementById("cat-" + k); if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }
  else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  return true;
}
