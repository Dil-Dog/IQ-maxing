/* ABOUT THIS FILE
   Online: joining the leaderboard with a name. Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  /* ---- joining ---- */
  async function join(name) {
    let m = me();
    // the new id and key are kept until the server answers, so a retry after a lost reply is still the same player (v178)
    const K_NEW = "iqmax.joining", mine = m || ls.get(K_NEW) || { id: rnd(20), key: rnd(32) }, { id, key } = mine;
    if (!m) ls.set(K_NEW, { id, key });
    const r = await call("/join", { id, key, name });
    const first = !m;
    m = { id, key, name: r.name, code: r.code, t: m ? m.t : Date.now() };
    ls.set(K_ME, m); try { localStorage.removeItem(K_NEW); } catch (e) {}
    if (first) { // your existing personal bests count from day one
      Object.entries(S().stats || {}).forEach(([k, st]) => { if (st && st.best != null && isFinite(st.best)) enqueue({ p: "/score", b: { game: k, score: st.best, lo: isLo(k), meta: { backfill: 1, plays: st.plays } } }); });
    }
    flush(); profileSoon(); dayFill();
    return m;
  }

