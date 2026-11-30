/* ABOUT THIS FILE
   Chess Coach: the game entry and shared setup for its screens.
*/
G({
  id: "coach", name: "Chess Coach", cat: "logic", dir: "hi",
  blurb: "Practice against coached bots, or play ranked 10-minute games against 1,000+ bots rated 100 to 3000. The coach reviews every game.",
  how: "Pick a bot and play. The coach can warn you before a big mistake and give hints. After the game, Review labels every move, shows the better ones and explains why. Mirror matches your rating. Ranked games have no undo, hints or warnings, and move your ranked Elo.",
  fmt: s => String(Math.round(s)), statLabel: "Rating",
  mount(stage, ctx) {
    if (typeof Chess === "undefined") { stage.innerHTML = `<div class="panel"><p>The chess rules didn't load. Check your connection and reopen the page.</p></div>`; return; }
    const D = S(); const C = D.coach || (D.coach = {});
    C.games = C.games || []; C.drills = C.drills || []; C.set = Object.assign({ color: "w", clock: "off", watch: true, bot: "mirror" }, C.set || {});
    C.wdl = C.wdl || [0, 0, 0];
    const tok = {}; window.__ccTok = tok; const live = () => window.__ccTok === tok && stage.isConnected;
    Eng.init();
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const meta = () => C.rating && C.set.mode === "ranked" && C.rk ? ctx.meta(`<span class="chip">Ranked <b>${Math.round(C.rk.elo)}</b></span><span class="chip">Games <b>${C.rk.n || 0}</b></span>`) : ctx.meta(C.rating ? `<span class="chip">Rating <b>${Math.round(C.rating)}</b></span><span class="chip">Games <b>${C.wdl[0] + C.wdl[1] + C.wdl[2]}</b></span>` : "");
    const avatar = (b, cls = "") => {
      const r = b.id === "mirror" ? (C.rating || 800) : b.r, f = Math.min(1, (r - 200) / 2200), L = 2 * Math.PI * 21;
      return `<span class="ccav ${cls}" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" class="trk"/><circle cx="24" cy="24" r="21" class="arc" stroke-dasharray="${(f * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 24 24)"/></svg><b>${b.id === "mirror" ? "≈" : b.name[0]}</b></span>`;
    };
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

