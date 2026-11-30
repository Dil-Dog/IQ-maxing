/* ABOUT THIS FILE
   Chess Coach lobby: pick a bot and settings. Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LOBBY ================= */
    function lobby() {
      if (C.cur && C.cur.ranked) C.set.mode = "ranked";
      if (C.rating && C.set.mode === "ranked") return lobbyR();
      lobbyP();
    }
    function lobbyP() {
      meta();
      if (!C.rating) {
        stage.innerHTML = `<div class="cc cc-lobby"><div class="ccard coachcard">${coachAv}<div><span class="eyebrow">Coach</span><p>Welcome. To pick the right opponents, how much chess have you played?</p></div></div>
          <div class="cclevels">${[[600, "New to chess", "I know how the pieces move."], [900, "Casual", "I play now and then."], [1200, "Regular", "I know some openings and tactics."], [1500, "Club player", "I play rated games often."]].map(([r, a, b]) => `<button class="cclvl" data-lvl="${r}"><b>${a}</b><span>${b}</span><em>Start at ${r}</em></button>`).join("")}</div></div>`;
        stage.onclick = e => { const b = e.target.closest("[data-lvl]"); if (!b) return; C.rating = +b.dataset.lvl; C.rated = 0; Store.commit(); lobby(); };
        return;
      }
      const f = focus(), set = C.set, cur = C.cur;
      const recId = (() => { let best = CC_BOTS[0]; for (const b of CC_BOTS) if (Math.abs(b.r - C.rating) < Math.abs(best.r - C.rating)) best = b; return best.id; })();
      const msg = cur ? `You have a game in progress against ${esc(ccBot(cur.bot).name)}. Pick up where you left off?`
        : f ? `Your focus right now is <b>${f.n.toLowerCase()}</b>. It came up ${f.n} times in your recent games.${f.ex} ${tipFor(f.k)}`
        : C.games.length ? `Nice to see you again. ${tipFor("calc")}` : `Pick an opponent. I'll watch your games, warn you before big mistakes if you want, and review every game with you afterwards.`;
      const botCard = b => { const r = b.id === "mirror" ? Math.round(C.rating) : b.r; return `<button class="ccbot${set.bot === b.id ? " on" : ""}" data-bot="${b.id}" aria-pressed="${set.bot === b.id}">${avatar(b)}<span class="nm"><b>${b.name}</b><em>${b.id === "mirror" ? "≈ " : ""}${r}</em></span><span class="tg">${b.tag}</span>${b.id === recId ? `<span class="rec">Good match</span>` : ""}</button>`; };
      const seg = (k, opts) => `<div class="ccseg" role="group" data-seg="${k}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(set[k]) === String(v)}">${l}</button>`).join("")}</div>`;
      const bot = ccBot(set.bot);
      const gamesH = C.games.slice(0, 10).map((g, i) => { const b = ccBot(g.bot); const res = g.res === "win" ? "W" : g.res === "loss" ? "L" : "D"; return `<button class="ccgame" data-rev="${i}"><span class="res ${g.res}">${res}</span><span class="who"><b>vs ${esc(b.name)} (${g.botR})${g.rk ? `<i class="rkt">Ranked</i>` : ""}</b><em>${new Date(g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })} · ${g.color === "w" ? "White" : "Black"} · ${Math.ceil(g.moves.split(" ").filter(Boolean).length / 2)} moves</em></span><span class="acc">${g.rk && g.after != null ? `<b class="${g.after >= g.before ? "up" : "dn"}">${g.after >= g.before ? "+" : "−"}${Math.abs(g.after - g.before)}</b>${g.acc != null ? `<em>${Math.round(g.acc)} accuracy</em>` : `<em>Review <svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></em>`}` : g.acc != null ? `<b>${Math.round(g.acc)}</b><em>accuracy</em>` : `<em>Review <svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></em>`}</span></button>`; }).join("");
      const drills = C.drills.length;
      const gr = C.rated || C.games.length;
      const shortMsg = cur ? `You have a game in progress against ${esc(ccBot(cur.bot).name)}.`
        : f ? `Focus: <b>${f.n.toLowerCase()}</b>.${f.ex} ${tipFor(f.k)}`
        : C.games.length ? `Nice to see you again. ${tipFor("calc")}` : `Pick an opponent. I'll warn you before big mistakes and review every game with you.`;
      const hero = b => { const r = b.id === "mirror" ? Math.round(C.rating) : b.r; return `${avatar(b)}<div><div class="nm"><b>${b.name}</b><em>${b.id === "mirror" ? "≈ " : ""}${r}</em>${b.id === recId ? `<span class="rec">Good match</span>` : ""}</div><p>${b.tag}</p></div>`; };
      const chip = b => { const r = b.id === "mirror" ? Math.round(C.rating) : b.r; return `<button class="lbchip" data-bot="${b.id}" aria-pressed="${set.bot === b.id}" aria-label="${b.name}, ${r}">${avatar(b, "sm")}<em>${r}</em>${b.id === recId ? `<i class="dot" aria-hidden="true"></i>` : ""}</button>`; };
      const opt = (k, lab, opts) => `<div class="lbrow"><span class="eyebrow">${lab}</span>${seg(k, opts)}</div>`;
      stage.innerHTML = `<div class="cc cc-lobby lb2">${modeSw()}
        <div class="ccard coachcard lbcoach">${coachAv}<div><span class="eyebrow">Coach · <b class="lbr">${Math.round(C.rating)}</b> · ${C.wdl[0]}W ${C.wdl[1]}D ${C.wdl[2]}L</span><p>${shortMsg}</p>${cur ? `<div class="row ccl"><button class="btn pri" data-a="resume">Resume game</button><button class="btn" data-a="abandon">Resign it</button></div>` : ""}</div></div>
        <div class="ccard lbopp"><span class="eyebrow">Opponent</span>
          <div class="lbhero" id="lbhero">${hero(bot)}</div>
          <div class="lbpick" role="group" aria-label="Opponents">${chip(CC_MIRROR)}${CC_BOTS.map(chip).join("")}</div>
        </div>
        <div class="ccard lbopts">
          ${opt("color", "Play as", [["w", "White"], ["r", "Random"], ["b", "Black"]])}
          ${opt("clock", "Clock", CC_CLOCKS.map(c => [c.k, c.k === "off" ? "None" : c.label]))}
          ${opt("watch", "Coach", [[true, "Watching"], [false, "Off"]])}
        </div>
        <button class="btnC ccgo" data-a="play"><span id="lbgo">Play ${esc(bot.name)}</span><i>→</i></button>
        ${drills ? `<button class="btn lbdrill" data-a="drills">Practice my mistakes · ${drills}</button>` : ""}
        ${gamesH ? `<span class="eyebrow ccsec">Your games</span><div class="ccgames">${gamesH}</div>` : ""}
      </div>`;
      stage.onclick = e => {
        const md = e.target.closest("[data-mode]"); if (md) { rkMode(md.dataset.mode); return; }
        const b = e.target.closest("[data-bot]");
        if (b) { set.bot = b.dataset.bot; Store.saveLocal(); const nb = ccBot(set.bot); $$(".lbchip", stage).forEach(x => x.setAttribute("aria-pressed", String(x === b))); $("#lbhero", stage).innerHTML = hero(nb); $("#lbgo", stage).textContent = `Play ${nb.name}`; SFX.p("mate.select"); return; }
        const sg = e.target.closest("[data-seg] [data-v]");
        if (sg) { const k = sg.parentNode.dataset.seg; let v = sg.dataset.v; if (k === "watch") v = v === "true"; set[k] = v; Store.saveLocal(); $$("[data-v]", sg.parentNode).forEach(x => x.setAttribute("aria-pressed", String(x === sg))); return; }
        const rv = e.target.closest("[data-rev]"); if (rv) { review(C.games[+rv.dataset.rev]); return; }
        const a = e.target.closest("[data-a]")?.dataset.a;
        if (a === "play") newGame();
        if (a === "resume") play(C.cur);
        if (a === "abandon") { const g = C.cur; play(g, true); }
        if (a === "drills") drill();
      };
    }

