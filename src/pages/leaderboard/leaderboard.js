/* ABOUT THIS FILE
   The Leaderboard tab. Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  /* ---- v95: the Leaderboard tab (#boards) ---- */
  const PODIUM = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 20.5h19M9 20.5V10h6v10.5M3.5 20.5V14H9M15 20.5V12.5h5.5v8"/><path d="M12 3.2l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 5.3l2-.3z" fill="currentColor" stroke-width="1"/></svg>`;
  const HOME_URL = "https://dil-dog.github.io/IQ-maxing/";
  const B = { key: null, tab: "all", view: "today", msg: "", busy: false };
  function keysAll() {
    const st = S().stats || {}, played = Object.keys(st).filter(k => liveKey(k, st[k]));
    const rest = GAMES.map(g => g.id === "mate" && modeOf(g) === "rated" ? "mate" : statKey(g.id, modeOf(g))).filter(k => !played.includes(k));
    const by = (a, b) => label(a).localeCompare(label(b));
    return { played: played.sort(by), rest: rest.sort(by) };
  }
  const here = () => document.documentElement.dataset.scr === "boards";

  // no server here: show today's six with your own scores from this phone, then how to reach the boards
  function mineHtml() {
    const t = todayKey(), dir = g => g.dir || "hi";
    const best = g => Object.entries(S().stats || {}).filter(([k]) => dayKeyOk(g.id, k)).flatMap(([k, s]) => (s.hist || []).filter(h => !h[2] && todayKey(new Date(h[0])) === t).map(h => [k, h[1]]))
      .reduce((a, x) => !a || betterScore(x[0], x[1], a[1], dir(g)) ? x : a, null);
    const got = dailyPicks().map(g => [g, best(g)]), n = got.filter(x => x[1]).length;
    return `<section class="mine"><h3>Your scores today<span>${n} of ${got.length} played</span></h3><div class="mineg">${got.map(([g, b]) => `<button type="button" class="mc${b ? "" : " no"}" data-play="${g.id}">${gameIco(g.id, "mico")}<b>${b ? esc(justNum(b[0], b[1])) : "Play"}</b><span>${esc(g.name)}</span></button>`).join("")}</div></section>`;
  }
  function offHtml() {
    if (window.IQM_HOME) return mineHtml() + `<div class="lbnote"><h3>Can't reach the ranks</h3><p>Check your connection, then try again. Your scores go up when you're back online.</p><button type="button" class="lbbtn pri" data-lb="retry">Try again</button></div>`;
    return mineHtml() + `<div class="lbnote"><h3>See where you rank</h3><p>The leaderboard is in the Home Screen app. Open it in Safari and add it to your Home Screen to play against friends.</p><a class="lbbtn pri" href="${HOME_URL}" target="_blank" rel="noopener">Open the app</a></div>`;
  }
  function joinHtml() {
    return me() ? "" : `<div class="lbjoin" id="lbyou"><h3>Pick a name to join</h3>
      <form class="lbform" data-lbf="join"><input name="n" maxlength="20" autocomplete="nickname" autocapitalize="words" placeholder="Your name" aria-label="Your name"><button class="lbbtn pri">Join</button></form><small class="lbm" aria-live="polite">${esc(B.msg)}</small><p class="lbfine">No email or account. Your best scores so far go up too.</p></div>`;
  }
  function boardHtml() {
    const { played, rest } = keysAll();
    if (!B.key || !(played.includes(B.key) || rest.includes(B.key))) B.key = played[0] || rest[0];
    const opt = k => `<option value="${esc(k)}"${k === B.key ? " selected" : ""}>${esc(label(k))}</option>`;
    const views = `<div class="lbseg lbview" role="group" aria-label="View"><button type="button" data-v="today" aria-pressed="${B.view === "today"}">Today's Six</button><button type="button" data-v="game" aria-pressed="${B.view === "game"}">Every game</button></div>`;
    const who = `<div class="lbwho" role="group" aria-label="Board"><button type="button" data-t="all" aria-pressed="${B.tab === "all"}">Everyone</button><button type="button" data-t="fr" aria-pressed="${B.tab === "fr"}">Friends</button></div>`;
    const sel = B.view === "today" ? "" : `<label class="lbsel"><select aria-label="Game">${played.length ? `<optgroup label="You've played">${played.map(opt).join("")}</optgroup><optgroup label="Not played yet">${rest.map(opt).join("")}</optgroup>` : rest.map(opt).join("")}</select></label>`;
    return `<div class="lbboard" id="lbboard">${views}${who}${sel}<div class="lblist" aria-live="polite"><p class="lbmsg">Loading…</p></div></div>`;
  }
  function friendsHtml() {
    const m = me(); if (!m) return "";
    return `<div class="lbc" id="lbfr"><h3>Friends</h3><div class="lbchips"></div>
      <form class="lbform" data-lbf="friend"><input name="c" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Friend's code" aria-label="Friend's code"><button class="lbbtn">Add</button></form><small class="lbm" aria-live="polite"></small>
      <div class="lbme" id="lbyou"><span>You play as <b>${esc(m.name)}</b></span><span class="lbcode"><span>Your code</span><code>${esc(m.code)}</code></span><button type="button" class="lbbtn" data-lb="share">${navigator.share ? "Share" : "Copy"}</button><small class="lbm" aria-live="polite">${esc(B.msg)}</small></div></div>`;
  }
  const justNum = (k, v) => { const s = String(fmt(k, v)), m = s.match(/-?\d[\d.,:]*/); return m ? m[0] : s; }; // just the number: units sit in the profile
  const short = g => g.name.replace(/^The /, "");
  async function paintToday(box) {
    const m = me(), t0 = B.tab, picks = dailyPicks(), day = todayKey();
    if (t0 === "fr" && !m) { box.innerHTML = `<p class="lbmsg">Join first, then add friends with their code.</p>`; return; }
    box.innerHTML = `<p class="lbmsg">Loading…</p>`;
    try {
      const d = await call(`/day?day=${day}&ids=${picks.map(g => g.id).join(",")}${m ? "&me=" + m.id : ""}${t0 === "fr" ? "&friends=1" : ""}`);
      if (!box.isConnected || B.view !== "today" || B.tab !== t0) return;
      // S3 score plates (Dylan 2026-11-28): real score big, place under it (among-player percentile once a game key has 10+ players today);
      // ranked by average place over the six, a skipped game counts as last place (number of players on this board)
      const byKey = Object.create(null); d.rows.forEach(r => (byKey[r.game] = byKey[r.game] || []).push(r));
      Object.values(byKey).forEach(rs => rs.forEach(r => {
        const n = rs.length, better = rs.filter(o => betterScore(r.game, o.best, r.best, r.lo ? "lo" : "hi")).length;
        const worse = rs.filter(o => betterScore(r.game, r.best, o.best, r.lo ? "lo" : "hi")).length, tie = n - 1 - better - worse;
        r.n = n; r.place = better + 1;
        r.pct = n > 1 ? Math.round(100 * (worse + tie / 2) / (n - 1)) : 100;
      }));
      const P = Object.create(null); // no built-in names: a player can be called "constructor"
      d.rows.forEach(r => {
        const gi = picks.findIndex(g => dayKeyOk(g.id, r.game)); if (gi < 0) return; // not one of today's six (a rated Mate Finder puzzle)
        const p = P[r.name] || (P[r.name] = { name: r.name, me: r.me, fr: r.fr, g: {} });
        const c = p.g[gi]; if (!c || r.place < c.place || (r.place === c.place && r.n > c.n)) p.g[gi] = r;
      });
      if (t0 === "fr" && m) { // friends with no scores today still get a plate (all dashes)
        try { const f = await call("/me?me=" + m.id); if (!box.isConnected || B.view !== "today" || B.tab !== t0) return;
          [{ name: f.name, me: true }].concat(f.friends.map(x => ({ name: x.name, fr: true }))).forEach(x => { if (!P[x.name]) P[x.name] = { name: x.name, me: !!x.me, fr: !!x.fr, g: {} }; });
        } catch (e) {}
      }
      const list = Object.values(P), N = list.length;
      list.forEach(p => { p.done = Object.keys(p.g).length; p.ap = picks.reduce((a, g, i) => a + (p.g[i] ? p.g[i].place : N), 0) / picks.length; p.apS = p.ap.toFixed(1); });
      list.sort((a, b) => a.ap - b.ap || b.done - a.done || a.name.localeCompare(b.name));
      let rk = 0; list.forEach((p, i) => { if (!i || p.apS !== list[i - 1].apS) rk = i + 1; p.rank = rk; });
      const ico = g => (typeof gameIco === "function" ? gameIco(g.id, "tdico") : "") || `<span class="tdab">${esc(short(g)).slice(0, 4)}</span>`;
      const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
      const cell = (g, c) => c ? `<span class="tdc" title="${esc(g.name)}">${ico(g)}<b${c.place === 1 && c.n > 1 ? ' class="win"' : ""}>${esc(justNum(c.game, c.best))}</b><em>${c.n >= 10 ? c.pct + " pct" : ord(c.place)}</em></span>`
        : `<span class="tdc no" title="${esc(g.name)}: not played">${ico(g)}<b>–</b><em>&nbsp;</em></span>`;
      const head = `<div class="tdg tdhead" aria-hidden="true">${picks.map(g => `<span>${ico(g)}<b>${esc(short(g))}</b></span>`).join("")}</div>`; // the six games once, above their columns
      if (!list.length) { box.innerHTML = `${head}<div class="tdline tdempty"><div class="tdg">${picks.map(g => cell(g, null)).join("")}</div></div><p class="lbmsg">${t0 === "fr" ? "None of your friends has played today's six yet." : "Nobody has played today's six yet. Be the first."}</p>`; return; }
      box.innerHTML = `${head}<ol class="tdrows">${list.map((p, i) => `<li class="${p.me ? "tdplate me" : "tdline"}"><button type="button" class="tdp" data-pl="${esc(p.name)}" data-ok="${p.me || p.fr ? 1 : 0}"><b class="rk">${p.rank}</b><span class="nm">${esc(p.name)}${p.me ? " <em>you</em>" : ""}</span><span class="av">${i ? "" : "average place "}<b aria-label="average place ${p.apS}">${p.apS}</b></span></button>
        <div class="tdg">${picks.map((g, i) => cell(g, p.g[i])).join("")}</div></li>`).join("")}</ol>
        <p class="lbmsg">${N > 1 ? "Bold is the best score today. " : ""}Not played counts as last.</p><small class="lbm tdmsg" aria-live="polite"></small>`;
    } catch (e) { if (box.isConnected) box.innerHTML = `<p class="lbmsg">Can't reach the leaderboard right now.</p>`; }
  }

  /* friend profile sheet */
  let sheet = null;
  const closeSheet = () => { if (sheet) { sheet.remove(); sheet = null; } };
  async function openProfile(name) {
    closeSheet();
    sheet = document.createElement("div"); sheet.className = "olsheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", name + "'s profile");
    sheet.innerHTML = `<div class="olp"><div class="olh"><div><span class="eyebrow">Profile</span><b class="pfn">${esc(name)}</b></div><button type="button" class="olx" data-olx aria-label="Close">×</button></div><div class="pfb"><p class="olmsg">Loading…</p></div></div>`;
    document.body.appendChild(sheet);
    sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest("[data-olx]")) closeSheet(); });
    const box = sheet.querySelector(".pfb");
    try {
      const r = await signed("/player", { name });
      if (!box.isConnected) return;
      const D = r.data;
      if (!D) { box.innerHTML = `<p class="olmsg">${esc(r.name)} hasn't synced a profile yet. It fills in after their next round.</p>`; return; }
      const fd = t => t ? new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "–";
      // v99 (Dylan 2026-11-28): a friend's whole progress side by side with yours
      const self = me() && r.name.toLowerCase() === me().name.toLowerCase();
      const Y = self ? null : profileData(), them = r.name;
      const pct = (k, v) => { try { const N = NORMS[k]; return N && !N.raw && !N.cur && v != null ? normPct(N, v) : null; } catch (e) { return null; } };
      const num0 = v => +v || 0; // a profile comes from someone else's app: only real numbers go on the page
      const rounds = X => Object.values(X.stats || {}).reduce((a, s) => a + num0(s && s.plays), 0);
      const live = X => Object.keys(X.stats || {}).filter(k => liveKey(k, X.stats[k]));
      const keys = [...new Set(live(D).concat(Y ? live(Y) : []))].sort((a, b) => label(a).localeCompare(label(b)));
      const win = (k, a, b) => a == null ? (b == null ? 0 : -1) : b == null ? 1 : a === b ? 0 : betterScore(k, a, b) ? 1 : -1;
      const cell = (k, s, w) => s && s.plays && liveKey(k, s) ? `<span class="cv${w > 0 ? " w" : ""}"><b>${esc(fmt(k, s.best))}</b><i>${pct(k, s.best) != null ? pct(k, s.best) + " pct · " : ""}${num0(s.plays)}×</i></span>` : `<span class="cv no"><b>–</b><i>not played</i></span>`;
      if (!Y) {
        box.innerHTML = `<p class="olmsg">This is how your profile looks to friends.</p><ol class="cmp">${keys.map(k => { const a = D.stats[k]; return `<li><span class="cg">${esc(label(k))}</span>${cell(k, a, 0)}</li>`; }).join("")}</ol>`;
        return;
      }
      let lead = 0, trail = 0;
      const rows = keys.map(k => { const a = Y.stats[k], b = D.stats[k], w = win(k, a && a.plays ? a.best : null, b && b.plays ? b.best : null); if (w > 0) lead++; if (w < 0) trail++;
        return `<li><span class="cg">${esc(label(k))}</span>${cell(k, a, w)}${cell(k, b, -w)}</li>`; }).join("");
      const sr = (l, a, b) => `<li><span class="cg">${l}</span><span class="cv${a > b ? " w" : ""}"><b>${a}</b></span><span class="cv${b > a ? " w" : ""}"><b>${b}</b></span></li>`;
      box.innerHTML = `<div class="cmphd"><span></span><span>You</span><span>${esc(them)}</span></div>
        <ol class="cmp cmps">${sr("Days played", num0(Y.days), num0(D.days))}${sr("Rounds", rounds(Y), rounds(D))}</ol>
        <p class="cmpsum"><b>${lead}</b> game${lead === 1 ? "" : "s"} you lead · <b>${trail}</b> ${esc(them)} leads</p>
        <ol class="cmp">${rows}</ol>
        <p class="olmsg">Best score in each game, all time. ${esc(them)} last played ${D.last ? fd(D.last + "T12:00") : "–"}.</p>`;
    } catch (e) {
      if (box.isConnected) box.innerHTML = `<p class="olmsg">${e.status === 403 ? `Profiles are friends only. Add ${esc(name)} with their friend code to see theirs.` : "Can't load this profile right now."}</p>`;
    }
  }

  async function paintList() {
    const box = document.querySelector("#lbboard .lblist"); if (!box) return;
    if (B.view === "today") return paintToday(box);
    const m = me(), k0 = B.key, t0 = B.tab;
    if (t0 === "fr" && !m) { box.innerHTML = `<p class="lbmsg">Join first, then add friends with their code.</p>`; return; }
    box.innerHTML = `<p class="lbmsg">Loading…</p>`;
    try {
      const b = await call(`/board?game=${encodeURIComponent(k0)}${m ? "&me=" + m.id : ""}${t0 === "fr" ? "&friends=1" : ""}`);
      if (!box.isConnected || B.key !== k0 || B.tab !== t0) return;
      if (!b.top.length) { box.innerHTML = `<p class="lbmsg">${t0 === "fr" ? "No friends on this board yet." : "Nobody has played this one online yet. Be the first."}</p>`; return; }
      const rows = b.top.slice(); if (b.me && !rows.some(r => r.me)) rows.push(Object.assign({ gap: 1 }, b.me));
      box.innerHTML = `<ol class="lbrows">${rows.map(r => `<li class="${r.me ? "me" : ""}${r.gap ? " gap" : ""}"><span class="rk">${r.rank}</span><span class="nm">${esc(r.name)}${r.me ? " <em>you</em>" : ""}</span><span class="bs">${esc(fmt(k0, r.best))}</span></li>`).join("")}</ol>
        <p class="lbmsg">${b.players} player${b.players === 1 ? "" : "s"}.${b.pct != null && b.players > 1 ? ` You're ahead of <b>${b.pct}%</b>.` : ""}</p>`;
    } catch (e) { if (box.isConnected) box.innerHTML = `<p class="lbmsg">Can't reach the leaderboard right now.</p>`; }
  }
  async function paintFriends() {
    const box = document.querySelector("#lbfr .lbchips"), m = me(); if (!box || !m) return;
    try {
      const r = await call("/me?me=" + m.id);
      if (r.name !== m.name || r.code !== m.code) ls.set(K_ME, Object.assign(m, { name: r.name, code: r.code }));
      if (!box.isConnected) return;
      box.innerHTML = r.friends.length ? r.friends.map(f => `<button type="button" class="lbchip lbchipb" data-fp="${esc(f.name)}" aria-label="See ${esc(f.name)}'s progress">${esc(f.name)}<i aria-hidden="true">›</i></button>`).join("") : `<p class="lbmsg">No friends yet.</p>`;
    } catch (e) {}
  }
  function renderBoards() {
    const app = $("#app");
    let body;
    if (up === false) body = offHtml();
    else if (up == null) body = `<div><p class="lbmsg">Connecting…</p></div>`;
    else body = joinHtml() + boardHtml() + friendsHtml();
    app.innerHTML = App.header() + `<div class="gbar lhd"><h2>Leaderboard</h2>${gearKey()}</div><section class="lbp">${body}</section>`;
    applyTheme(); try { enter(); } catch (e) {}
    if (up == null) { pingP.then(() => { if (here()) renderBoards(); }); return; }
    if (up === false) return;
    paintList(); paintFriends();
    const sel = app.querySelector("#lbboard select"); if (sel) sel.onchange = () => { B.key = sel.value; paintList(); };
    app.querySelectorAll("form[data-lbf]").forEach(f => f.onsubmit = async e => {
      e.preventDefault(); if (B.busy) return;
      const say = t => { const s = f.parentNode.querySelector(".lbm"); if (s) s.textContent = t; };
      B.busy = true;
      try {
        if (f.dataset.lbf === "join") {
          const n = f.n.value.trim(); if (n.length < 2) { say("Use at least 2 letters."); return; }
          f.n.blur(); say("Joining…"); await join(n); B.msg = ""; renderBoards();
        } else {
          const c = f.c.value.trim(); if (!c) return;
          say("Adding…"); const r = await signed("/friend", { code: c }); f.c.value = ""; f.c.blur(); say(r.name + " added. You're on each other's Friends board."); paintFriends(); if (B.tab === "fr") paintList();
        }
      } catch (err) {
        say(err.status === 409 ? "That name is taken. Try another." : err.status === 404 ? "No player has that code." : err.status ? String(err.message).replace(/^./, c => c.toUpperCase()) + "." : "Can't reach the leaderboard. Are you offline?");
      } finally { B.busy = false; }
    });
  }
  /* clicks on the page (set once; renderBoards replaces #app.onclick-less content) */
  document.addEventListener("click", async e => {
    if (!here()) return;
    const mp = e.target.closest(".mine [data-play]"); if (mp) { if (mp.dataset.play === "mate") { S().modes = S().modes || {}; S().modes.mate = "rush"; } go(mp.dataset.play, mp); return; }
    const v = e.target.closest("#lbboard [data-v]"); if (v) { if (B.view !== v.dataset.v) { B.view = v.dataset.v; renderBoards(); } return; }
    const fp = e.target.closest("#lbfr [data-fp]"); if (fp) { openProfile(fp.dataset.fp); return; }
    const pl = e.target.closest("#lbboard [data-pl]"); if (pl) {
      if (pl.dataset.ok === "1") openProfile(pl.dataset.pl);
      else { const s = document.querySelector("#lbboard .tdmsg"); if (s) s.textContent = `Profiles are friends only. Ask ${pl.dataset.pl} for their friend code.`; }
      return;
    }
    const t = e.target.closest("#lbboard [data-t]"); if (t) { B.tab = t.dataset.t; document.querySelectorAll("#lbboard [data-t]").forEach(b => b.setAttribute("aria-pressed", b === t)); paintList(); return; }
    const a = e.target.closest("[data-lb]"); if (!a) return;
    if (a.dataset.lb === "retry") { a.textContent = "Trying…"; up = null; pingP = ping(); await pingP; if (here()) renderBoards(); return; }
    if (a.dataset.lb === "share") {
      const s = document.querySelector("#lbyou .lbm"), say = x => { if (s) s.textContent = x; };
      // the phone's share sheet; without one (or if it fails) the code goes to the clipboard
      if (navigator.share) try { await navigator.share({ text: `Add me on IQ Maxing. My friend code is ${me().code}`, url: HOME_URL }); return; } catch (err) { if (err && err.name === "AbortError") return; }
      try { await navigator.clipboard.writeText(me().code); say("Copied. Send it to a friend."); } catch (err) { say("Couldn't copy. Hold the code to select it."); }
    }
  });
  function openBoard(key) { if (key) { B.key = key; B.view = "game"; } B.tab = "all"; if (location.hash === "#boards") App.route(); else location.hash = "boards"; }

