/* ABOUT THIS FILE
   Chess Coach Ranked: lobby, results and rating changes. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= RANKED (v77) ================= */
    function rkState() { const R = C.rk || (C.rk = {}); if (R.elo == null) R.elo = Math.round(C.rating || 800); R.n = R.n || 0; R.wdl = R.wdl || [0, 0, 0]; R.hist = R.hist || []; R.recent = R.recent || []; return R; }
    function modeSw() { const m = C.set.mode === "ranked" || C.set.mode === "lessons" ? C.set.mode : "practice"; return `<div class="cstabs" role="group" aria-label="Mode"><button data-mode="practice" aria-pressed="${m === "practice"}">Practice</button><button data-mode="ranked" aria-pressed="${m === "ranked"}">Ranked</button><button data-mode="lessons" aria-pressed="${m === "lessons"}">Lessons</button></div>`; }
    function rkMode(m) { if (C.cur && C.cur.ranked && m !== "ranked") { const p = $(".csnote p", stage); if (p) p.textContent = "Finish or resign your ranked game first. Then Practice and Lessons open again."; return; } C.set.mode = m; Store.saveLocal(); SFX.p("mate.select"); lobby(); }
    let rkView = "main";
    function rkSpark(h) {
      const pts = h.slice(0, 40).reverse().map(x => x.after); if (pts.length < 2) return "";
      const lo = Math.min(...pts), hi = Math.max(...pts), sp = Math.max(20, hi - lo), W = 120, H = 32;
      const d = pts.map((v, i) => `${i ? "L" : "M"}${(i * W / (pts.length - 1)).toFixed(1)} ${(H - 3 - (v - lo) / sp * (H - 6)).toFixed(1)}`).join(" ");
      return `<svg class="rkspark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${d}"/></svg>`;
    }
    function rkPts(R, b) { const rd = ccGlRd(R); return [1, .5, 0].map(s => Math.round(Math.max(100, ccGlUpd(R.elo, rd, b.r, s).r) - R.elo)); }
    function rkRow(R, b, on) { return `<button class="rkopp" data-rk="${b.id}" aria-pressed="${on}">${avatar(b, "lg")}<b>${esc(b.name)}</b><em>${b.r}</em></button>`; }
    // the picked opponent's file: style, pace, what a win or loss is worth, then your settings
    function rkSpec(R, b) {
      const [w, , l] = rkPts(R, b), row = (k, v) => `<div class="csrow"><span>${k}</span><span class="v">${v}</span></div>`;
      return row("Style", esc(b.styleName)) + row("Win · loss", `+${w} · ${String(l).replace("-", "−")}`);
    }
    function lobbyR() {
      const R = rkState(); meta(); const cur = C.cur && C.cur.ranked ? C.cur : null;
      if (!R.opp || R.opp.length !== 3 || R.opp.some(id => !ccRkBot(id))) { R.opp = ccRkMatch(R.elo, R.recent); Store.saveLocal(); }
      if (!R.sel || !R.opp.includes(R.sel)) R.sel = R.opp[1];
      const left = ccGlLeft(ccGlRd(R));
      const head = `<div class="rkhead"><span class="csbig">${Math.round(R.elo)}</span><span class="cslbl">${left ? `Provisional · about ${left} more game${left === 1 ? "" : "s"}` : `${R.wdl[0]}W ${R.wdl[1]}D ${R.wdl[2]}L`}</span>${rkSpark(R.hist)}</div>`;
      let body = "";
      if (rkView === "ladder") {
        const L = CC_RK_HEAD.map((x, i) => ccRkBot("rkh" + i)); let mine = false;
        const rows = L.slice().reverse().map(b => { let s = ""; if (!mine && R.elo >= b.r) { mine = true; s += `<div class="rklad me"><span class="r">${Math.round(R.elo)}</span><b>You</b></div>`; } return s + `<div class="rklad">${avatar(b, "sm")}<span class="r">${b.r}</span><span class="nm"><b>${esc(b.name)}</b><em>${esc(b.styleName)}${C.set.rkpace === "fast" ? "" : ` · ${ccTempo(b).label}`} · ${esc(b.tag)}</em></span></div>`; }).join("") + (mine ? "" : `<div class="rklad me"><span class="r">${Math.round(R.elo)}</span><b>You</b></div>`);
        body = `<div class="rklist"><span class="cslbl">Ladder · ${CC_RK_HEAD.length} named bots, ${CC_RK_N.toLocaleString()} more in the pool</span>${rows}</div><p class="rknote">Bot ratings were set with about 5,000 bot-vs-bot games, to within about 50 points from 400 up. Below 400 they are looser.</p><button class="btn" data-rv="main">Back</button>`;
      } else if (rkView === "hist") {
        const rows = R.hist.map(h => { const b = ccBot(h.bot), d = h.after - h.before, has = C.games.some(g => g.id === h.id); return `<button class="ccgame" ${has ? `data-rkrev="${h.id}"` : "disabled"}><span class="res ${h.res}">${h.res === "win" ? "W" : h.res === "loss" ? "L" : "D"}</span><span class="who"><b>vs ${esc(b ? b.name : "?")} (${h.botR})</b><em>${new Date(h.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })} · ${esc(h.why)}</em></span><span class="acc"><b class="${d >= 0 ? "up" : "dn"}">${d >= 0 ? "+" : "−"}${Math.abs(d)}</b><em>${has ? "Review <svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg>" : h.after}</em></span></button>`; }).join("");
        body = `<div class="ccgames">${rows || `<p class="rknote">No ranked games yet.</p>`}</div><button class="btn" data-rv="main">Back</button>`;
      } else if (cur) {
        const b = ccBot(cur.bot);
        body = `<div class="csnote"><span class="cslbl">Ranked game in progress</span><p>You're playing ${esc(b.name)} (${cur.botR}). Your clock keeps running while you're away.</p><div class="row ccl"><button class="btn pri" data-a="resume">Resume game</button><button class="btn" data-a="abandon">Resign it</button></div></div>`;
      } else {
        const sel = ccBot(R.sel), set = C.set;
        body = `<div class="rkph"><span class="cslbl">Near your rating</span><button class="rkre" data-a="reroll">New opponents</button></div>
          <div class="rkpick" role="group" aria-label="Opponents">${R.opp.map(id => rkRow(R, ccBot(id), id === R.sel)).join("")}</div>
          <div class="csrows"><div id="rkspec" class="csrows0">${rkSpec(R, sel)}</div>${csRowK("color", "Play as")}${csRowK("rkpace", "Bot pace")}</div>
          ${csKey("rkplay", `Play ${esc(sel.name)}`, "Ranked · 10 min · no help", "rkgo")}
          <div class="csrows"><button class="csrow" data-rv="ladder"><span>Ladder</span><span class="v">${CC_RK_HEAD.length} named bots${CS_CHEV}</span></button><button class="csrow" data-rv="hist"><span>History</span><span class="v">${R.n}${CS_CHEV}</span></button></div>`;
      }
      stage.innerHTML = `<div class="cc cc-lobby ccs rk${rkView === "main" && !cur ? " pin" : ""}">${modeSw()}${head}${body}</div>`;
      stage.onclick = e => {
        const md = e.target.closest("[data-mode]"); if (md) { rkView = "main"; rkMode(md.dataset.mode); return; }
        const rv = e.target.closest("[data-rv]"); if (rv) { rkView = rv.dataset.rv; SFX.p("mate.select"); lobbyR(); window.scrollTo(0, 0); return; }
        const rr = e.target.closest("[data-rkrev]"); if (rr) { const g = C.games.find(x => x.id === +rr.dataset.rkrev); if (g) review(g); return; }
        const o = e.target.closest("[data-rk]");
        if (o) { R.sel = o.dataset.rk; Store.saveLocal(); const nb = ccBot(R.sel); $$(".rkopp", stage).forEach(x => x.setAttribute("aria-pressed", String(x === o))); $("#rkspec", stage).innerHTML = rkSpec(R, nb); delete $("#rkgo", stage).dataset.sure; $("#rkgo", stage).innerHTML = `Play ${esc(nb.name)}<small>Ranked · 10 min · no help</small>`; SFX.p("mate.select"); return; }
        const cy = e.target.closest("[data-cyc]"); if (cy) { csCycle(cy.dataset.cyc); SFX.p("mate.select"); lobbyR(); return; }
        const a = e.target.closest("[data-a]")?.dataset.a;
        if (a === "reroll") { R.opp = ccRkMatch(R.elo, R.recent.concat(R.opp)); R.sel = R.opp[1]; Store.saveLocal(); SFX.p("mate.select"); lobbyR(); }
        if (a === "rkplay" && dropAsk($("#rkgo", stage))) newGameR(R.sel);
        if (a === "resume") play(C.cur);
        if (a === "abandon" && csSure(e.target.closest("[data-a]"), "Resign?")) play(C.cur, true);
      };
    }
    function newGameR(id) {
      const b = ccBot(id); if (!b) return;
      const set = C.set, color = set.color === "r" ? (Math.random() < 0.5 ? "w" : "b") : set.color;
      curGone(); C.cur = { id: Date.now(), ranked: true, pace: set.rkpace === "fast" ? "fast" : "human", bot: b.id, botR: b.r, color, moves: [], clock: { w: 600000, b: 600000, inc: 0, k: "10" }, watch: false, adj: 0, hints: 0, takebacks: 0, saves: 0, t: Date.now(), ts: Date.now() };
      Store.commit(); play(C.cur);
    }
    function finishR(G0, bot, game, res, why, you) {
      const R = rkState(), sc = res === "win" ? 1 : res === "draw" ? 0.5 : 0, old = R.elo;
      const gl = ccGlUpd(R.elo, ccGlRd(R), G0.botR, sc); R.elo = Math.max(100, gl.r); R.rd = gl.rd; R.lt = Date.now(); R.n++;
      R.wdl[res === "win" ? 0 : res === "draw" ? 1 : 2]++;
      R.recent = [bot.id].concat(R.recent.filter(x => x !== bot.id)).slice(0, 10); R.opp = null;
      const rec = { id: G0.id, t: Date.now(), rk: true, bot: bot.id, botR: G0.botR, color: you, res, why, moves: game.history({ verbose: true }).map(ccUci).join(" "), before: Math.round(old), after: Math.round(R.elo), hints: 0, takebacks: 0, saves: 0 };
      R.hist.unshift({ id: rec.id, t: rec.t, bot: bot.id, botR: G0.botR, res, why, before: rec.before, after: rec.after }); if (R.hist.length > 200) R.hist.length = 200;
      C.games.unshift(rec); if (C.games.length > 30) C.games.length = 30; if (window.Online) Online.chess(rec, G0);
      curGone(); record("coach", myElo(), "hi"); meta();
      return rec;
    }
    function overR(rec, bot, why, title) {
      const d = rec.after - rec.before, R = rkState();
      return `<div class="ccover"><div class="panel result">${ccEndKings(rec.res, rec.color)}<span class="eyebrow">Ranked · ${esc(why)}</span><div class="ccbig">${title}</div><div class="ccdelta"><span>Ranked Elo</span><b>${rec.after}</b><em class="${d >= 0 ? "up" : "dn"}">${d >= 0 ? "+" : "−"}${Math.abs(d)}</em></div>${ccGlLeft(R.rd) ? `<p class="rknote">Provisional: while the app is still learning your level, each game moves your rating more. The swings shrink as you play.</p>` : ""}<p>The coach watched the whole game. Go through it now.</p><div class="row"><button class="btn pri" data-o="review">Review game</button><button class="btn" data-o="next">Next opponent</button></div></div></div>`;
    }

