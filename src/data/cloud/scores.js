/* ABOUT THIS FILE
   Sending scores to the leaderboard. This file continues the code from the file listed just before it in src/app.html.
*/
  /* ---- scores ---- */
  const pend = {};
  function post(key, score, meta) {
    const body = { game: key, score, lo: isLo(key), meta, day: todayKey() };
    if (!me()) return null;
    const p = signed("/score", body).catch(e => { if (!e.status || e.status >= 500) enqueue({ p: "/score", b: body }); throw e; });
    pend[key] = p; p.catch(() => {});
    flush();
    return p;
  }
  const origRecord = record;
  record = function (key, score, dir) {
    const r = origRecord.apply(this, arguments);
    try { if (typeof score === "number" && isFinite(score)) post(key, score); } catch (e) {}
    try { profileSoon(); } catch (e) {}
    return r;
  };

