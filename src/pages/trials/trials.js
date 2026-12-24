/* ABOUT THIS FILE
   Trials: Trial 01 goals, the trial run, the Trials page.
*/
/* Trials (Dylan 2026-11-27, board SewXtaKrZ7LLApa46LYbob, layout C + wreath):
   tab bar = Games · Trials · red home key · Progress · Settings (START removed);
   Trials page with Trial 01 "Greatness" (gap card, Dylan pick): opens at 10 days played (any days, not in a row; a 10-day streak until v169) + 100 rounds (300 until v114) + every skill at Level 1 (Level 3 until v157, 5 until v115)
   (a skill gains a level every 10 rounds, 8 until v157); the trial = one round from each skill, back to back,
   each at or above your own median for that game; clearing it will unlock a new theme (not made yet, shown as "coming soon"). */
@include pages/trials/trial-facts.js
@include pages/trials/path.js
(() => {
  const GOAL = { days: 10, rounds: 100, lvl: 1, per: 10 };
  // The Creation of Adam in color, two layers (cleaned up from a photo of the painting with a photo upscaler), so the space between the fingers can be the meter
  const IMG = { l: "data:image/webp;base64,{{base64 assets/trials/fresco-left.webp}}", r: "data:image/webp;base64,{{base64 assets/trials/fresco-right.webp}}" };
  const WREATH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.6 20.4A8 8 0 0 1 5.4 6.6M13.4 20.4A8 8 0 0 0 18.6 6.6"/><path d="M8.0 5.1Q10.1 3.9 9.8 1.5Q7.6 2.7 8.0 5.1zM4.7 8.6Q5.8 6.4 4.2 4.7Q3.1 6.8 4.7 8.6zM4.1 13.4Q3.8 11.0 1.4 10.5Q1.7 12.9 4.1 13.4zM6.1 17.4Q4.5 15.5 2.2 16.4Q3.8 18.2 6.1 17.4zM16.0 5.1Q13.9 3.9 14.2 1.5Q16.4 2.7 16.0 5.1zM19.3 8.6Q18.2 6.4 19.8 4.7Q20.9 6.8 19.3 8.6zM19.9 13.4Q20.2 11.0 22.6 10.5Q22.3 12.9 19.9 13.4zM17.9 17.4Q19.5 15.5 21.8 16.4Q20.2 18.2 17.9 17.4z" fill="currentColor" stroke-width="1"/></svg>`;
  const HOME = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>`;
  const LOCK = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  const Hd = document.documentElement;
  const TR = () => S().trials || (S().trials = {});
  const snd = n => { try { Sound.play(n); } catch (e) {} };
  const pct = x => Math.floor(x * 100 + 1e-9) + "%";
  const fmtDate = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  /* ---- progress toward the three conditions ---- */
  function prog() {
    const d = S(), sk = {}; CATS.forEach(c => sk[c.k] = 0);
    let total = 0;
    Object.entries(d.stats).forEach(([k, s]) => { total += s.plays; const g = gameById(k.split(".")[0]); if (g) sk[g.cat] += s.plays; });
    const skills = CATS.map(c => ({ c, r: sk[c.k], lvl: Math.min(10, Math.floor(sk[c.k] / GOAL.per)) }));
    const st = daysPlayed(), done = skills.filter(s => s.lvl >= GOAL.lvl).length;
    const f = [Math.min(1, st / GOAL.days), Math.min(1, total / GOAL.rounds), skills.reduce((a, s) => a + Math.min(1, s.r / (GOAL.per * GOAL.lvl)), 0) / 6];
    const met = f[0] >= 1 && f[1] >= 1 && done === 6;
    return { st, total, skills, done, f, p: (f[0] + f[1] + f[2]) / 3, met };
  }
  // once all three are full the trial stays open for good
  const isOpen = P => { const t = TR(); if (!t.g1open && P.met) { t.g1open = Date.now(); Store.commit(); } return !!t.g1open; };

  /* ---- the ending: a new theme, not made yet ---- */
  function comingSoon() { Greek.sheet(); }


  /* ---- the trial run ---- */
  const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  // the score that clears this round, in the game's own words: "reach 32 pts", "0:42 or faster". N-Back's level and accuracy don't make one number
  function toReach(g, key = statKey(g.id, modeOf(g))) {
    if (g.rank) return ""; const med = median(((S().stats[key] || {}).hist || []).map(h => h[1])); if (med == null) return "any score clears it";
    const whole = g.id !== "schulte"; return g.dir === "lo" ? `${g.fmt(whole ? Math.floor(med) : med)} or ${g.id === "pairs" ? "fewer" : "faster"}` : `reach ${g.fmt(whole ? Math.ceil(med) : med)}`;
  }
  // Mate Finder always runs as Puzzle Rush in a trial (as in Today's Six): a Rated puzzle is a rating change, not a round
  const plays = k => (S().stats[k] || {}).plays || 0;
  // the mode a trial round is played in: yours now if you have 3 rounds in it, otherwise the one you've played most (v175)
  const modeFor = g => { if (g.id === "mate") return "rush"; if (!g.modes) return null; const m = modeOf(g), k = x => plays(statKey(g.id, x)); return k(m) >= 3 ? m : g.modes.map(x => x.k).reduce((a, b) => k(b) > k(a) ? b : a, m); };
  const keyFor = g => statKey(g.id, modeFor(g));
  const goTrial = (id, el) => { const m = modeFor(gameById(id)); if (m) { S().modes = S().modes || {}; S().modes[id] = m; } go(id, el); };
  // drawn when the page opens, so the stair can name the first round; used once
  let drawn = null;
  const drawOrder = () => drawn || (drawn = CATS.map(c => {
      const gs = GAMES.filter(g => g.cat === c.k && g.id !== "coach");
      const known = gs.filter(g => plays(keyFor(g)) >= 3), some = gs.filter(g => plays(keyFor(g)));
      const pool = known.length ? known : some.length ? some : gs; return pool[Math.floor(Math.random() * pool.length)].id;
    }).sort(() => Math.random() - .5));
  function startRun() {
    const order = drawOrder(); drawn = null;
    TR().run = { order, i: 0, res: [], at: Date.now() }; Store.commit();
    goTrial(order[0], document.querySelector(".trc .start") || document.body);
  }
  const won = () => { const t = TR(); if (!(t.g1 && t.g1.done)) t.g1 = { done: Date.now() }; };
  // an attempt left alone for 6 hours is over
  const stale = r => Date.now() - (r.last || r.at || 0) > 216e5;
  function endRun(cleared) {
    const t = TR(), r = t.run; if (!r) return;
    t.last = { at: Date.now(), n: r.res.filter(x => x.pass).length, cleared };
    if (cleared) won();
    delete t.run; Store.commit();
  }
  const rec0 = record;
  record = function (key, score, dir) {
    if (TR().run && !TR().run.wait && stale(TR().run)) endRun(false);
    const r = TR().run, id = String(key).split(".")[0], rank = (gameById(id) || {}).rank || (x => x); // rank: N-Back at 0% doesn't clear a round (v178)
    const mine = r && !r.wait && r.order[r.i] === id && (id !== "mate" || key === "mate.rush") && Hd.dataset.scr === "game";
    const med = mine ? median(((S().stats[key] || {}).hist || []).map(h => rank(h[1]))) : null;
    const out = rec0.apply(this, arguments);
    if (mine) {
      const pass = med == null || (dir === "lo" ? rank(score) <= med : rank(score) >= med);
      r.res.push({ id, pass }); r.wait = 1; r.last = Date.now();
      if (pass && r.i === r.order.length - 1 && r.res.every(x => x.pass)) won(); // the win counts from this moment, even if the app closes now
      Store.commit();
      setTimeout(roundSheet, 1500);
    }
    return out;
  };
  function roundSheet() {
    const r = TR().run; if (!r || !r.wait || document.querySelector(".tsheet")) return;
    const pass = !!(r.res[r.res.length - 1] || {}).pass;
    const g = gameById(r.order[r.i]), last = r.i === r.order.length - 1, s = document.createElement("div"); s.className = "tsheet";
    const next = !last && gameById(r.order[r.i + 1]);
    s.innerHTML = `<div class="in" role="dialog" aria-label="Trial round"><span class="eb">Trial 01 · round ${r.i + 1} of ${r.order.length}</span>
      <h3>${pass ? (last ? "All six cleared" : "Round cleared") : "Below your median"}</h3>
      <p>${pass ? (last ? "Every round landed at or above your usual level." : `${g.name} landed at or above your usual level. Next up is ${next.name}.`) : `${g.name} came in under your median for that game, so this attempt ends here. You can start a new one from Trials.`}</p>
      ${trialPath(r.order.map((id, k) => ({ icon: gameIco(id, "gico"), name: catOf(gameById(id).cat).name, cls: k < r.res.length ? (r.res[k].pass ? "ok" : "no") : pass && k === r.res.length ? "now" : "" })))}
      <div class="btns">${pass && !last ? `<button class="q">Quit trial</button><button class="pri nx">Next round</button>` : `<button class="pri tr">${pass ? "See your reward" : "Back to Trials"}</button>`}</div></div>`;
    document.body.appendChild(s); snd(pass ? "good" : "bad");
    s.onclick = e => {
      // another copy of the app may have replaced the saved data while this card was up
      const now = TR().run; if (now && now !== r && now.at === r.at) TR().run = r;
      if (e.target.closest(".nx")) { s.remove(); r.i++; delete r.wait; r.last = Date.now(); Store.commit(); goTrial(r.order[r.i], e.target); }
      else if (e.target.closest(".q")) { s.remove(); endRun(false); location.hash = "trials"; }
      else if (e.target.closest(".tr")) { s.remove(); endRun(pass); location.hash = "trials"; if (pass) { snd("win"); setTimeout(comingSoon, 350); } }
    };
  }
  // leaving the trial game for anything other than Trials ends the attempt
  addEventListener("hashchange", () => {
    const r = TR().run; if (!r) return; const h = location.hash.slice(1);
    if (r.wait) { roundSheet(); return; } // left before the round card came up: show it now
    if (h === r.order[r.i] || document.querySelector(".tsheet")) return;
    endRun(false);
  });
  function strip() {
    const r = TR().run; if (!r || Hd.dataset.scr !== "game" || !App.current || App.current.id !== r.order[r.i]) return;
    const app = document.getElementById("app"); if (!app || app.querySelector(".tstrip")) return;
    // no changing difficulty mid-trial: it restarted the round, and a mode you'd never played passed with any score (v175)
    app.querySelectorAll(".modes").forEach(x => x.remove());
    const d = document.createElement("div"), aim = toReach(App.current); d.className = "tstrip";
    d.innerHTML = `${WREATH}<span>${aim ? `Round ${r.i + 1} of ${r.order.length} · <b>${aim}</b>` : `Trial 01 · round <b>${r.i + 1}</b> of ${r.order.length}`}</span><span class="pips">${r.order.map((id, k) => `<i class="${k < r.res.length ? (r.res[k].pass ? "ok" : "no") : k === r.i ? "now" : ""}"></i>`).join("")}</span>`;
    app.prepend(d);
  }

  /* ---- Trials page ---- */
  function renderTrials() {
    const P = prog(), t = TR(), open = isOpen(P), done = t.g1 && t.g1.done;
    const gap = done ? 0 : ((1 - (open ? 1 : P.p)) * 26).toFixed(1);
    const art = `<div class="gap${+gap === 0 ? " closed" : ""}" style="--gap:${reduced ? gap : 0}"><img class="l" src="${IMG.l}" alt=""><img class="r" src="${IMG.r}" alt="The hands from The Creation of Adam${+gap === 0 ? ", touching" : ", apart"}"><span class="gm"></span></div>`;
    const bar = (l, v, m) => `<li><span>${l}</span><b>${Math.min(v, m)}<em> of ${m}</em></b><i style="--f:${Math.min(1, v / m)}"></i></li>`;
    // blank until the trial is cleared; before it opens a skill's rim fills on the way to its first rounds
    // open: the six skills in the order drawn for the next attempt, the first round's game by name
    const steps = open && !done ? drawOrder().map(id => P.skills.find(k => k.c.k === gameById(id).cat)) : P.skills;
    const g1 = open && !done && gameById(drawn[0]), aim = g1 && toReach(g1, keyFor(g1)); // what its first round asks for
    const six = trialPath(steps.map((k, i) => ({ icon: catIco(k.c.k), name: k.c.name, ...(done ? { cls: "ok" } : open ? i ? {} : { cls: "first", obj: drawn[0], name: `<i>First round${aim ? `<span class="aim">: ${aim}</span>` : ""}</i>${gameById(drawn[0]).name}` } : k.lvl >= GOAL.lvl ? { cls: "ok" } : { f: k.r / (GOAL.per * GOAL.lvl) }) })), templeSvg());
    const wins = done && trialRounds(done), step = !open && !done && gapStep(P.skills, P.total, GOAL);
    const body = done ? `<p class="tsay">Cleared ${fmtDate(done)}. Six skills in a row, every round at your usual score or better.</p>
        ${wins ? `<ul class="wins">${wins.map(w => `<li>${gameIco(w.g.id, "gico")}<b>${tileFmt(w.g, w.v)}</b><span>${w.g.name}</span></li>`).join("")}</ul>` : six}
        ${lastTry(t)}<button class="start again">Take it again</button>`
      : open ? `<p class="tsay">One round per skill. <br>Miss your usual and it ends.</p>
        ${six}
        ${lastTry(t)}<button class="start pri">Start the trial<small>${steps.length} rounds, back to back</small></button>`
      : `<p class="tsay"><b class="far">${pct(P.p)}</b>The gap closes as you train. At 100% the trial opens.</p>
        <ul class="need">${bar("Days played", P.st, GOAL.days)}${bar("Rounds", P.total, GOAL.rounds)}<li><span>Skills with ${GOAL.per * GOAL.lvl} rounds</span><b>${P.done}<em> of 6</em></b></li></ul>${six}
        ${step.note ? `<p class="tsay last">${step.note}</p>` : ""}${step.id ? `<button class="start step" data-id="${step.id}">${step.label}</button>` : ""}`;
    const card = `<article class="grc trc ${done ? "done" : open ? "open" : "sealed"}">${art}<div class="tin"><h3>Greatness</h3>${body}</div>
        <button class="pv${wins ? "" : " tn"}">${themePicture("greek")}<span>Reward${done ? ", unlocked" : ""}<b>Greek theme</b></span><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></article>`;
    $("#app").innerHTML = App.header() + `<div class="gbar lhd"><h2>Trials</h2><span class="hfact">Trial 01${done ? " cleared" : open ? ", open" : ""}</span>${gearKey()}</div><section class="trp">${card}
      <div class="trghost">${LOCK}<b>Trial 02</b><span>Coming later</span></div></section>`;
    applyTheme(); try { enter(); } catch (e) {}
    const gp = $("#app .trc .gap"); if (gp && !reduced) requestAnimationFrame(() => requestAnimationFrame(() => gp.style.setProperty("--gap", gap)));
    $("#app").onclick = e => {
      if (navClick(e)) return;
      if (e.target.closest(".pv,.tprize")) comingSoon();
      else if (e.target.closest(".step")) { const b = e.target.closest(".step"); if (b.dataset.id === "mate") { S().modes = S().modes || {}; S().modes.mate = "rush"; } go(b.dataset.id, b); }
      else if (e.target.closest(".start")) startRun();
    };
  }

  /* ---- routing + tab bar ---- */
  const route0 = App.route;
  App.route = function () {
    if (location.hash !== "#trials") return route0.apply(this, arguments);
    this.skip = null; this.clean(); this.current = null; this.backTo = "";
    Hd.classList.remove("help", "sheet-open"); Hd.dataset.scr = "trials";
    renderTrials(); window.scrollTo(0, 0); Chrome.paint();
  };
  const paint0 = Chrome.paint;
  Chrome.paint = function () {
    paint0.apply(this, arguments);
    if (!this.els) return;
    const scr = Hd.dataset.scr;
    const tb = (h, ico, label, on) => `<button data-tab="${h}" class="${on ? "on" : ""}" aria-label="${label}"${on ? ' aria-current="page"' : ""}>${ico}${label}</button>`;
    this.els.tab.innerHTML = tb("games", LICO.grid, "Games", scr === "games") + tb("trials", WREATH, "Trials", scr === "trials")
      + `<button class="startk homek${scr === "home" ? " on" : ""}" data-tab="" aria-label="Today"${scr === "home" ? ' aria-current="page"' : ""}><b>${HOME}</b></button>`
      + tb("progress", LICO.chart, "Progress", scr === "prog") + `<button data-settings="1" aria-label="Settings">${LICO.gear}Settings</button>`;
    const pr = this.els.side.querySelector('[data-tab="progress"]');
    if (pr && !this.els.side.querySelector('[data-tab="trials"]')) pr.insertAdjacentHTML("afterend", `<button class="it${scr === "trials" ? " on" : ""}" data-tab="trials">${WREATH}Trials</button>`);
  };
  new MutationObserver(strip).observe(document.getElementById("app"), { childList: true });
  if (location.hash === "#trials") App.route(); else Chrome.paint();
  // an attempt that was open when the app closed: end it if it is old, show its round card again, or put its strip back
  { const r = TR().run; if (r) { if (stale(r) || !r.order) endRun(!!r.wait && r.res.length === r.order.length && r.res.every(x => x.pass)); else if (r.wait) roundSheet(); else strip(); } }
})();
