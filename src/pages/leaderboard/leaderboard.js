/* ABOUT THIS FILE
   The Leaderboard tab: the page, one game's ranking, friends and their profiles. Its parts: podium.js (the first three), todays-ranking.js (Today's Six) and next-step.js (what to play to move up).
   Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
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
    return `<section class="mine"><h3>Your scores today<span>${n} of ${got.length} played</span></h3><div class="mineg">${got.map(([g, b]) => `<button type="button" class="mc${b ? "" : " no"}" data-play="${g.id}">${gameIco(g.id, "mico")}${b ? `<b>${esc(shortNum(b[0], b[1]))}</b>` : `<i>Play</i>`}<span>${esc(g.name)}</span></button>`).join("")}</div></section>`;
  }
  function offHtml() {
    if (window.IQM_HOME) return mineHtml() + `<div class="lbnote"><h3>Can't reach the ranks</h3><p>Check your connection, then try again. Your scores go up when you're back online.</p><button type="button" class="lbbtn pri" data-lb="retry">Try again</button></div>`;
    return mineHtml() + `<div class="lbnote"><h3>See where you rank</h3><p>Ranks are in the Home Screen app. Open its page in Safari, tap Share, then Add to Home Screen.</p><a class="lbbtn pri" href="${HOME_URL}" target="_blank" rel="noopener">Get the app</a></div>`;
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
    const who = `<label class="lbwho"><select aria-label="Who is on the board"><option value="all"${B.tab === "all" ? " selected" : ""}>Everyone</option><option value="fr"${B.tab === "fr" ? " selected" : ""}>Friends</option></select>${UPDN}</label>`;
    const sel = B.view === "today" ? "" : `<label class="lbsel">${keyIco()}<select aria-label="Game">${played.length ? `<optgroup label="You've played">${played.map(opt).join("")}</optgroup><optgroup label="Not played yet">${rest.map(opt).join("")}</optgroup>` : rest.map(opt).join("")}</select>${TDV}</label>`;
    return `<div class="lbboard" id="lbboard"><div class="lbtop">${views}${who}</div>${sel}<div class="lblist" aria-live="polite"><p class="lbmsg">Loading…</p></div></div>`;
  }
  const UPDN = `<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M2.500 6 6 2.500 9.500 6M2.500 10 6 13.500 9.500 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const keyIco = () => gameIco(B.key.split(".")[0], "gico");
  function friendsHtml() {
    const m = me(); if (!m) return "";
    return `<div class="lbc" id="lbfr"><h3>Friends</h3><div class="lbchips"></div>
      <form class="lbform" data-lbf="friend"><input name="c" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Friend's code" aria-label="Friend's code"><button class="lbbtn">Add</button></form><small class="lbm" aria-live="polite"></small>
      <div class="lbme" id="lbyou"><span>You play as <b>${esc(m.name)}</b></span><span class="lbcode"><span>Your code</span><code>${esc(m.code)}</code></span><button type="button" class="lbbtn" data-lb="share">${navigator.share ? "Share" : "Copy"}</button><small class="lbm" aria-live="polite">${esc(B.msg)}</small></div></div>`;
  }
@include pages/leaderboard/podium.js
@include pages/leaderboard/todays-ranking.js
@include pages/leaderboard/next-step.js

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
      if (!b.top.length) { box.innerHTML = lead(t0 === "fr" ? "No friends here yet" : "Nobody here yet", "Finish a round of this game and the top step is yours.") + podium([]); return; }
      const g = gameById(k0.split(".")[0]), top = b.top.slice(0, 3), rest = b.top.slice(3); if (b.me && !b.top.some(r => r.me)) rest.push(Object.assign({ gap: 1 }, b.me));
      // a score in two sizes: "3-back" over "79%", "46" over "pts"
      const cut = v => { const t = fmt(k0, v), m = t.match(/^(.*\d\S*)(?: · | )(\S.*)$/); return m ? { val: m[1], unit: m[2] } : { val: t, unit: "" }; };
      const you = b.me || b.top.find(r => r.me), many = b.players > 1;
      // the line above says how far the next player is
      const mine = top.find(r => r.me), up = mine && top.filter(r => r.rank < mine.rank).pop(), d = up && gapOf(g, up.best, mine.best);
      box.innerHTML = lead(you ? many ? `${ord(you.rank)} of ${b.players} players` : "You're the first here" : `${esc(top[0].name)} leads`,
          (d ? `${d} to catch ${esc(up.name)}. ` : you && many && b.pct != null ? `You're ahead of ${b.pct}%. ` : "") + (k0 === "mate" || g.statLabel === "Rating" ? "The numbers are ratings." : g.statLabel + ", all time."))
        + podium(top.map(r => ({ rank: r.rank, name: r.name, me: r.me, ...cut(r.best) })), null)
        + (rest.length ? `<ol class="lbrows">${rest.map(r => `<li class="${r.me ? "me" : ""}${r.gap ? " gap" : ""}"><span class="rk">${r.rank}</span><span class="lbdc${heroFlat ? "" : " pwn"}" aria-hidden="true">${pawn(first(r.name), r.me)}</span><span class="nm">${esc(r.name)}${r.me ? " <em>you</em>" : ""}</span><span class="bs">${esc(fmt(k0, r.best))}</span></li>`).join("")}</ol>` : "");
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
    const sel = app.querySelector("#lbboard .lbsel select"), who = app.querySelector("#lbboard .lbwho select"); if (who) who.onchange = () => { B.tab = who.value; paintList(); }; if (sel) sel.onchange = () => { B.key = sel.value; sel.parentNode.querySelector(".gico").outerHTML = keyIco(); paintList(); };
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
    const mp = e.target.closest(".mine [data-play],.lbstep"); if (mp) { if (mp.dataset.play === "mate") { S().modes = S().modes || {}; S().modes.mate = "rush"; } go(mp.dataset.play, mp); return; }
    const v = e.target.closest("#lbboard [data-v]"); if (v) { if (B.view !== v.dataset.v) { B.view = v.dataset.v; renderBoards(); } return; }
    const fp = e.target.closest("#lbfr [data-fp]"); if (fp) { openProfile(fp.dataset.fp); return; }
    const pl = e.target.closest("#lbboard [data-pl]"); if (pl) { openProfile(pl.dataset.pl); return; }
    const op = e.target.closest("#lbboard [data-open]"); if (op) { // another player's six scores fold out under their name
      const on = op.getAttribute("aria-expanded") !== "true"; op.setAttribute("aria-expanded", on);
      op.closest("li").classList.toggle("open", on); return;
    }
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

