/* ABOUT THIS FILE
   Chess Coach lobby: pick a bot and settings. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LOBBY ================= */
    function lobby() {
      if (C.cur && C.cur.ranked) C.set.mode = "ranked";
      if (C.rating && C.set.mode === "ranked") return lobbyR();
      if (C.rating && C.set.mode === "lessons") return lobbyL();
      lobbyP();
    }
    function lobbyP() {
      meta();
      if (!C.rating) {
        stage.innerHTML = `<div class="cc cc-lobby cc-first"><div class="ccard coachcard">${coachAv}<div><span class="eyebrow">Coach</span><p>Welcome. To pick the right opponents, how much chess have you played?</p></div></div>
          <div class="cclevels">${[[600, "New to chess", "I know how the pieces move."], [900, "Casual", "I play now and then."], [1200, "Regular", "I know some openings and tactics."], [1500, "Club player", "I play rated games often."]].map(([r, a, b]) => `<button class="cclvl" data-lvl="${r}"><b>${a}</b><span>${b}</span><em>Start at <strong>${r}</strong></em></button>`).join("")}</div></div>`;
        stage.onclick = e => { const b = e.target.closest("[data-lvl]"); if (!b) return; C.rating = +b.dataset.lvl; C.rated = 0; Store.commit(); lobby(); };
        return;
      }
      const f = focus(), set = C.set, cur = C.cur;
      const recId = (() => { let best = CC_BOTS[0]; for (const b of CC_BOTS) if (Math.abs(b.r - myElo()) < Math.abs(best.r - myElo())) best = b; return best.id; })();
      const bot = ccBot(set.bot);
      const gamesH = C.games.slice(0, 10).map((g, i) => { const b = ccBot(g.bot); const res = g.res === "win" ? "W" : g.res === "loss" ? "L" : "D"; return `<button class="ccgame" data-rev="${i}"><span class="res ${g.res}">${res}</span><span class="who"><b>vs ${esc(b.name)} (${g.botR})${g.rk ? `<i class="rkt">Ranked</i>` : ""}</b><em>${new Date(g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })} · ${g.color === "w" ? "White" : "Black"} · ${Math.ceil(g.moves.split(" ").filter(Boolean).length / 2)} moves</em></span><span class="acc">${g.rk && g.after != null ? `<b class="${g.after >= g.before ? "up" : "dn"}">${g.after >= g.before ? "+" : "−"}${Math.abs(g.after - g.before)}</b>${g.acc != null ? `<em>${Math.round(g.acc)} accuracy</em>` : `<em>Review <svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></em>`}` : g.acc != null ? `<b>${Math.round(g.acc)}</b><em>accuracy</em>` : `<em>Review <svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></em>`}</span></button>`; }).join("");
      const drills = C.drills.length;
      const shortMsg = cur ? `You have a game in progress against ${esc(ccBot(cur.bot).name)}.`
        : f ? `Focus: <b>${f.n.toLowerCase()}</b>.${f.ex} ${tipFor(f.k)}`
        : "";
      // the opponent: a big face, name and rating (Dylan picked design D, "Portrait sheet", 2026-12-02)
      const hero = b => { const r = b.id === "mirror" ? myElo() : b.r; return `${avatar(b, "xl")}<div class="cshero-t"><span class="cslbl">Your opponent</span><b class="csname">${esc(b.name)}</b><span class="csbig">${r} <small>rating</small></span><p>${esc(b.tag)}</p></div>`; };
      const chip = b => { const r = b.id === "mirror" ? myElo() : b.r; return `<button class="cspick" data-bot="${b.id}" aria-pressed="${set.bot === b.id}" aria-label="${esc(b.name)}, ${r}">${avatar(b, "md")}<span><b>${esc(b.name)}</b><em>${r}</em></span></button>`; };
      const rec = b => { const g = C.games.filter(x => !x.rk && x.bot === b.id), w = g.filter(x => x.res === "win").length, l = g.filter(x => x.res === "loss").length; return g.length ? `You ${w}-${g.length - w - l}-${l} against ${esc(b.name)}` : ""; };
      const cells = () => [["color", "Play as"], ["clock", "Clock"], ["watch", "Coach"]].map(([k, l]) => csCellK(k, l)).join("");
      stage.innerHTML = `<div class="cc cc-lobby ccs pin">${modeSw()}
        ${cur || f ? `<div class="csnote"><span class="cslbl">Coach</span><p>${shortMsg}</p>${cur ? `<div class="row ccl"><button class="btn pri" data-a="resume">Resume game</button><button class="btn" data-a="abandon">Resign it</button></div>` : ""}</div>` : ""}
        <div class="cshero" id="lbhero">${hero(bot)}</div>
        <div class="cspicks" role="group" aria-label="Opponents">${chip(CC_MIRROR)}${CC_BOTS.map(chip).join("")}</div>
        <div class="csstrip" id="csstrip">${cells()}</div>
        ${csKey("play", `Play ${esc(bot.name)}`, rec(bot), "lbgo")}
        ${drills ? `<button class="csrow" data-a="drills"><span>Practice my mistakes</span><span class="v">${drills}${CS_CHEV}</span></button>` : ""}
        ${gamesH ? `<span class="cslbl cssec">Your games · ${(() => { const rw = (C.rk && C.rk.wdl) || [0, 0, 0], w = i => C.wdl[i] + (rw[i] || 0); return `${w(0)}W ${w(1)}D ${w(2)}L`; })()}</span><div class="ccgames">${gamesH}</div>` : ""}
      </div>`;
      stage.onclick = e => {
        const md = e.target.closest("[data-mode]"); if (md) { rkMode(md.dataset.mode); return; }
        const b = e.target.closest("[data-bot]");
        if (b) { set.bot = b.dataset.bot; Store.saveLocal(); const nb = ccBot(set.bot); $$(".cspick", stage).forEach(x => x.setAttribute("aria-pressed", String(x === b))); $("#lbhero", stage).innerHTML = hero(nb); FX.a($("#lbhero", stage), [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)" }); delete $("#lbgo", stage).dataset.sure; $("#lbgo", stage).innerHTML = `Play ${esc(nb.name)}${rec(nb) ? `<small>${rec(nb)}</small>` : ""}`; SFX.p("mate.select"); return; }
        const cy = e.target.closest("[data-cyc]");
        if (cy) { csCycle(cy.dataset.cyc); $("#csstrip", stage).innerHTML = cells(); SFX.p("mate.select"); return; }
        const rv = e.target.closest("[data-rev]"); if (rv) { review(C.games[+rv.dataset.rev]); return; }
        const a = e.target.closest("[data-a]")?.dataset.a;
        if (a === "play" && dropAsk($("#lbgo", stage))) newGame();
        if (a === "resume") play(C.cur);
        if (a === "abandon" && csSure(e.target.closest("[data-a]"), "Resign?")) { const g = C.cur; play(g, true); }
        if (a === "drills") drill();
      };
    }

