/* ABOUT THIS FILE
   Online: profile summaries (only friends can open them). Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  /* ---- v96: profile summary (only friends can open it) ---- */
  function profileData() {
    const d = S(), stats = {};
    Object.entries(d.stats || {}).forEach(([k, st]) => { if (st && st.plays) stats[k] = { plays: st.plays, best: st.best, hist: (st.hist || []).slice(-30) }; });
    const days = (d.days || []).slice().sort();
    return { v: 1, stats, days: days.length, last: days[days.length - 1] || null, first: days[0] || null, streak: (() => { try { return streak(); } catch (e) { return 0; } })() };
  }
  let profT = null;
  function profileSoon() { if (!me()) return; clearTimeout(profT); profT = setTimeout(() => { signed("/profile", { data: profileData() }).catch(() => {}); }, 4000); }
  function dayFill() {
    const m = me(), t = todayKey(); if (!m || ls.get("iqmax.dayfill") === t) return;
    ls.set("iqmax.dayfill", t);
    try {
      dailyPicks().forEach(g => Object.entries(S().stats || {}).forEach(([k, st]) => {
        if (!dayKeyOk(g.id, k)) return;
        const hs = (st.hist || []).filter(h => todayKey(new Date(h[0])) === t).map(h => h[1]); if (!hs.length) return;
        const best = hs.reduce((a, b) => betterScore(k, b, a) ? b : a);
        enqueue({ p: "/score", b: { game: k, score: best, lo: isLo(k), day: t, meta: { dayfill: 1 } } });
      }));
    } catch (e) {}
    flush();
  }

