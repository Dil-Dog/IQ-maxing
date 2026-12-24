/* ABOUT THIS FILE
   Leaderboard > Today's Six: who is ahead over today's six games. A part of leaderboard.js, which lists it.
     paintToday()  fetches today's scores, puts the first three on the podium (podium.js) and everyone else in rows under it.
   The panel under the podium holds one player's six scores: yours, or the player whose step you tap. A row folds its own six out.
*/
  const shortNum = (k, v) => tileFmt(gameById(k.split(".")[0]), v); // short, but still clear without its unit: 13, 8/12, 3-back
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  // one game in a player's six: its icon with the place it took as a small tag (the percentile once 10 players have a score today), the score, the name
  const tdCell = (g, c) => `<span class="tdc${c ? "" : " no"}"><span class="tdt">${gameIco(g.id, "tdico")}${c ? `<em${c.place === 1 && c.n > 1 ? ' class="win"' : ""}>${c.n >= 10 ? c.pct + " pct" : ord(c.place)}</em>` : ""}</span><b>${c ? esc(shortNum(c.game, c.best)) : "–"}</b><span class="tdl">${esc(g.name)}</span></span>`;
  const tdSix = (picks, g) => `<div class="tdg">${picks.map((x, i) => tdCell(x, g[i])).join("")}</div>`;
  // the same six in one short row, for the panel under the podium: the game's small drawing, the place taken there, large, and the score that took it
  const tdRowSix = (picks, g) => `<ol class="tds">${picks.map((x, i) => { const c = g[i]; return `<li data-of="${x.id}"${c ? "" : ' class="no"'}>${rowArt(x.id)}<span class="sr">${esc(x.name)}</span><b${c && c.place === 1 && c.n > 1 ? ' class="win"' : ""}>${c ? c.n >= 10 ? `${c.pct}<small>pct</small>` : ord(c.place).replace(/\D+/, "<small>$&</small>") : "–"}</b><em>${c ? esc(shortNum(c.game, c.best)) : ""}</em></li>`; }).join("")}</ol>`;
  // under a name: how many of the six were played, and what that means for the average
  const tdSub = p => p.done === 6 ? "All six played" : p.done ? `${6 - p.done} not played count${p.done === 5 ? "s" : ""} last` : "Not played yet";
  const TDV = `<svg class="tdv" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function tdRow(p, picks) {
    return `<li class="tdline${p.me ? " me" : ""}"><button type="button" class="tdp" data-open aria-expanded="false"><b class="rk">${p.done ? p.rank : "–"}</b><span class="lbdc pwn" aria-hidden="true">${pawn(first(p.name), p.me)}</span><span class="nm"><span>${esc(p.name)}${p.me ? " <em>you</em>" : ""}</span><small>${tdSub(p)}</small></span><span class="av">${p.done ? `<b aria-label="average place ${p.apS}">${p.apS}</b>` : ""}</span>${TDV}</button><div class="tdx"><div>${tdSix(picks, p.g)}${p.fr ? `<button type="button" class="tdpf" data-pl="${esc(p.name)}">Compare all games</button>` : ""}</div></div></li>`;
  }
  // the panel under the podium: whose six these are, how many are played, and the six
  const tdBase = (p, picks) => `<div class="tdplate${p.me ? " me" : ""}"><div class="tdhd"><b>${p.me ? "Your six" : esc(p.name) + "'s six"}</b>${p.me || p.fr ? `<button type="button" data-pl="${esc(p.name)}">${p.me ? p.done === 6 ? "All six played" : `${p.done} of 6 played` : "Compare all games"}<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : `<span>${tdSub(p)}</span>`}</div>${tdRowSix(picks, p.g)}</div>`;
  async function paintToday(box) {
    const m = me(), t0 = B.tab, picks = dailyPicks(), day = todayKey();
    if (t0 === "fr" && !m) { box.innerHTML = `<p class="lbmsg">Join first, then add friends with their code.</p>`; return; }
    box.innerHTML = `<p class="lbmsg">Loading…</p>`;
    try {
      const d = await call(`/day?day=${day}&ids=${picks.map(g => g.id).join(",")}${m ? "&me=" + m.id : ""}${t0 === "fr" ? "&friends=1" : ""}`);
      if (!box.isConnected || B.view !== "today" || B.tab !== t0) return;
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
      if (t0 === "fr" && m) { // friends with no scores today still get a row
        try { const f = await call("/me?me=" + m.id); if (!box.isConnected || B.view !== "today" || B.tab !== t0) return;
          [{ name: f.name, me: true }].concat(f.friends.map(x => ({ name: x.name, fr: true }))).forEach(x => { if (!P[x.name]) P[x.name] = { name: x.name, me: !!x.me, fr: !!x.fr, g: {} }; });
        } catch (e) {}
      }
      const list = Object.values(P), N = list.length;
      list.forEach(p => { p.done = Object.keys(p.g).length; p.ap = picks.reduce((a, g, i) => a + (p.g[i] ? p.g[i].place : N), 0) / picks.length; p.apS = p.ap.toFixed(1); });
      list.sort((a, b) => a.ap - b.ap || b.done - a.done || a.name.localeCompare(b.name));
      let rk = 0; list.forEach((p, i) => { if (!i || p.apS !== list[i - 1].apS) rk = i + 1; p.rank = rk; });
      if (!list.length) { box.innerHTML = lead(t0 === "fr" ? "None of your friends has played yet" : "Nobody has played yet", "The first of today's six you finish puts you on the top step.") + podium([]); return; }
      const three = list.filter(p => p.done).slice(0, 3), rest = list.filter(p => !three.includes(p)), mine = list.find(p => p.me && p.done);
      let on = mine || three[0];
      if (!on) { box.innerHTML = lead("Nobody has played yet", "Your friends' scores show up here once they play today's six.") + `<ol class="tdrows">${rest.map(p => tdRow(p, picks)).join("")}</ol>`; return; }
      box.innerHTML = lead(dayLead(list), "Average finish over the six games" + (dayGap(list) && ", " + dayGap(list)))
        + `<div class="podbox"></div>${nextStep(list, picks)}${rest.length ? `<ol class="tdrows">${rest.map(p => tdRow(p, picks)).join("")}</ol>` : ""}`;
      RowArt.scan();
      const pb = box.querySelector(".podbox"), draw = () => { pb.innerHTML = podium(three.map(p => ({ rank: p.rank, name: p.name, me: p.me, val: p.apS, unit: "", avg: true })), on.name) + tdBase(on, picks); RowArt.scan(); toCatch(); };
      // in your own six the game of the key below (next-step.js) is lit
      const toCatch = () => { const key = box.querySelector(".lbstep"); if (key && on.me) pb.querySelector(`[data-of="${key.dataset.play}"]`)?.classList.add("catch"); };
      draw();
      // tap a step: its player's six go into the panel; the steps themselves stay where they are
      pb.onclick = e => { const s = e.target.closest("[data-step]"); if (!s || s.dataset.step === on.name) return; on = three.find(p => p.name === s.dataset.step);
        pb.querySelectorAll("[data-step]").forEach(x => x.setAttribute("aria-pressed", x === s)); pb.querySelector(".tdplate").outerHTML = tdBase(on, picks); RowArt.scan(); toCatch(); SFX.p("ui.pick"); };
    } catch (e) { if (box.isConnected) box.innerHTML = `<p class="lbmsg">Can't reach the leaderboard right now.</p>`; }
  }
