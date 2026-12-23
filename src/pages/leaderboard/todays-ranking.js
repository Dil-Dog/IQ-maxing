/* ABOUT THIS FILE
   Leaderboard > Today's Six: who is ahead over today's six games. A part of leaderboard.js, which lists it.
     paintToday()  fetches today's scores and draws one row per player: place, name, average finish.
   Your own six scores are always open under your name; tap another player to fold theirs out.
*/
  const shortNum = (k, v) => tileFmt(gameById(k.split(".")[0]), v); // short, but still clear without its unit: 13, 8/12, 3-back
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  // one game in a player's six: its icon with the place it took as a small tag (the percentile once 10 players have a score today), the score, the name
  const tdCell = (g, c) => `<span class="tdc${c ? "" : " no"}"><span class="tdt">${gameIco(g.id, "tdico")}${c ? `<em${c.place === 1 && c.n > 1 ? ' class="win"' : ""}>${c.n >= 10 ? c.pct + " pct" : ord(c.place)}</em>` : ""}</span><b>${c ? esc(shortNum(c.game, c.best)) : "–"}</b><span class="tdl">${esc(g.name)}</span></span>`;
  const tdSix = (picks, g) => `<div class="tdg">${picks.map((x, i) => tdCell(x, g[i])).join("")}</div>`;
  // under a name: games won today, and how many were played if not all six
  function tdSub(p) {
    const w = Object.values(p.g).filter(c => c.place === 1 && c.n > 1).length;
    return [w ? `Best in ${w} game${w === 1 ? "" : "s"}` : "", p.done < 6 ? p.done ? `${p.done} of 6 played` : "Not played yet" : w ? "" : "All six played"].filter(Boolean).join(", ");
  }
  const TDV = `<svg class="tdv" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function tdRow(p, picks) {
    const top = `<b class="rk">${p.rank}</b><span class="nm"><span>${esc(p.name)}${p.me ? " <em>you</em>" : ""}</span><small>${tdSub(p)}</small></span><span class="av"><b aria-label="average finish ${p.apS}">${p.apS}</b></span>${p.me ? "" : TDV}`;
    if (p.me) return `<li class="tdplate me"><button type="button" class="tdp" data-pl="${esc(p.name)}">${top}</button>${tdSix(picks, p.g)}</li>`;
    return `<li class="tdline"><button type="button" class="tdp" data-open aria-expanded="false">${top}</button><div class="tdx"><div>${tdSix(picks, p.g)}${p.fr ? `<button type="button" class="tdpf" data-pl="${esc(p.name)}">Compare all games</button>` : ""}</div></div></li>`;
  }
  async function paintToday(box, col) {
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
      if (!list.length) { box.innerHTML = `<p class="lbmsg">${t0 === "fr" ? "None of your friends has played today's six yet." : "Nobody has played today's six yet. Be the first."}</p><div class="tdempty">${tdSix(picks, {})}</div>`; return; }
      col.innerHTML = `<b>Average finish</b>lower is better`;
      box.innerHTML = `<ol class="tdrows">${list.map(p => tdRow(p, picks)).join("")}</ol>
        <p class="lbmsg">1.0 is first in all six. A game not played counts as last.</p>`;
    } catch (e) { if (box.isConnected) box.innerHTML = `<p class="lbmsg">Can't reach the leaderboard right now.</p>`; }
  }
