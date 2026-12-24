/* ABOUT THIS FILE
   Chess Coach: saved coach data, small helpers and habit tips shared by every Chess Coach screen. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    if (typeof Chess === "undefined") { stage.innerHTML = `<div class="panel"><p>The chess rules didn't load. Check your connection and reopen the page.</p></div>`; return; }
    const D = S(); const C = D.coach || (D.coach = {});
    C.games = C.games || []; C.drills = C.drills || []; C.set = Object.assign({ color: "w", clock: "off", watch: true, bot: "mirror" }, C.set || {});
    C.wdl = C.wdl || [0, 0, 0];
    const tok = {}; window.__ccTok = tok; const live = () => window.__ccTok === tok && stage.isConnected;
    Eng.init();
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    // Practice is unrated (v132, Dylan: takebacks and coach help are allowed there), so only Ranked shows an Elo
    const myElo = () => Math.round(rkState().elo);
    // the tabs already say where you are, so the bar above the game keeps no chips (design D, 2026-12-02)
    const meta = () => ctx.meta("");
    const avatar = (b, cls = "") => {
      const r = b.id === "mirror" ? (C.rating ? myElo() : 800) : b.r, f = Math.min(1, (r - 200) / 2200), L = 2 * Math.PI * 21;
      return `<span class="ccav ${cls}" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" class="trk"/><circle cx="24" cy="24" r="21" class="arc" stroke-dasharray="${(f * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 24 24)"/></svg>${ccBotFace(b, cls === "xl")}</span>`;
    };
    // the lobby's settings strip, play key and row arrow (design D, 2026-12-02): tap a setting to step to its next value
    const CS_OPTS = { color: [["w", "White"], ["r", "Random"], ["b", "Black"]], clock: CC_CLOCKS.map(c => [c.k, c.k === "off" ? "None" : c.label]), watch: [[true, "On"], [false, "Off"]], rkpace: [["human", "Human"], ["fast", "Fast"]] };
    const CS_SWAP = `<svg class="csswap" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9.5l5-5 5 5M7 14.5l5 5 5-5"/></svg>`; // two small arrows: tapping steps to the next value
    const csVal = k => k === "rkpace" ? (C.set.rkpace === "fast" ? "fast" : "human") : C.set[k];
    const csCell = (k, label, v) => `<button class="cscell" data-cyc="${k}" aria-label="${label}: ${v}. Tap to change"><em>${label}</em><span>${v}${CS_SWAP}</span></button>`;
    const csCellK = (k, label) => csCell(k, label, (CS_OPTS[k].find(o => String(o[0]) === String(csVal(k))) || CS_OPTS[k][0])[1]);
    const csRowK = (k, label) => `<button class="csrow" data-cyc="${k}"><span>${label}</span><span class="v">${(CS_OPTS[k].find(o => String(o[0]) === String(csVal(k))) || CS_OPTS[k][0])[1]}${CS_SWAP}</span></button>`;
    const csCycle = k => { const o = CS_OPTS[k], i = o.findIndex(x => String(x[0]) === String(csVal(k))); C.set[k] = o[(i + 1) % o.length][0]; Store.saveLocal(); };
    const CS_CHEV = `<svg class="cschev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
    const csKey = (a, label, sub, id) => `<button class="cskey" data-a="${a}"><span${id ? ` id="${id}"` : ""}>${label}${sub ? `<small>${sub}</small>` : ""}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></i></button>`;
    // a key that needs a second tap, for steps that can't be undone: the first tap shows the question, 4 s later it goes back
    let sureN = 0; // each question has its own number, so an old timer can't undo a newer question
    const csSure = (el, ask) => {
      if (el.dataset.sure) return true;
      const was = el.innerHTML, n = el.dataset.sure = String(++sureN); el.innerHTML = ask; SFX.p("mate.select");
      ctx.t(() => { if (el.isConnected && el.dataset.sure === n) { delete el.dataset.sure; el.innerHTML = was; } }, 4000); return false;
    };
    // starting a new game drops a practice game that isn't finished: ask first (v178)
    const dropAsk = el => !C.cur || C.cur.ranked || csSure(el, `Drop your game with ${esc(ccBot(C.cur.bot).name)}?<small>Tap again to start a new one</small>`);
    // remember a game that is over or dropped, so another device's older copy can't bring it back (merge.js)
    const curGone = () => { if (C.cur) C.gone = [C.cur.id].concat(C.gone || []).slice(0, 100); C.cur = null; };
    const coachAv = `<span class="ccoach-av" aria-hidden="true">${CC_FACE}</span>`;
    const clsMark = ccMark;
    // ---------- focus / habits ----------
    function focus() {
      const tally = {}; C.games.slice(0, 8).forEach(g => Object.entries(g.tags || {}).forEach(([k, v]) => tally[k] = (tally[k] || 0) + v));
      const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
      if (!(top && top[1] >= 2)) return null;
      const eg = C.games.slice(0, 8).find(g => g.ex && g.ex[top[0]]), e = eg && eg.ex[top[0]];
      return { k: top[0], n: top[1], ...CC_FOCUS[top[0]], ex: e ? ` In your game against ${esc(ccBot(eg.bot).name)}, ${e.mv}: ${e.t.replace(/^It /, "it ").replace(/^This /, "this ")}` : "" };
    }
    const tipFor = k => { const f = CC_FOCUS[k] || CC_FOCUS.calc; return f.tips[(C.games.length + new Date().getDate()) % f.tips.length]; };

