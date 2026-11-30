/* ABOUT THIS FILE
   The leaderboard line under each result. Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  /* ---- line under each result ---- */
  async function result(el, key) {
    if (!el || up === false) return;
    const m = me();
    if (!m) {
      el.innerHTML = `<button type="button" class="olline" data-olj>Compare with other players <b>Join</b></button>`;
      el.querySelector("[data-olj]").onclick = () => openBoard(key);
      return;
    }
    try {
      const b = await (pend[key] || call(`/board?game=${encodeURIComponent(key)}&me=${m.id}`));
      if (!el.isConnected || !b || !b.me) return;
      el.innerHTML = `<button type="button" class="olline">${b.players > 1 ? `<span><b>#${b.me.rank}</b> of ${b.players} players${b.pct != null ? ` · ahead of ${b.pct}%` : ""}</span>` : `<span>You're the first player on this board</span>`}<b>Board</b></button>`;
      el.querySelector("button").onclick = () => openBoard(key);
    } catch (e) {}
  }

