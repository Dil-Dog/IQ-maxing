/* ABOUT THIS FILE
   Online: saving chess games. Part of online.js: it shares that file's variables, so online.js lists it instead of app.html.
*/
  /* ---- chess games, kept for future player-style bots ---- */
  function chess(rec, G0) {
    try {
      const moves = String(rec.moves || "").split(" ").filter(Boolean);
      if (!moves.length) return;
      const mt = (G0 && G0.mt) || [], t0 = (G0 && G0.t) || rec.t, times = mt.slice(0, moves.length).map((t, i) => Math.max(0, t - (i ? mt[i - 1] : t0)));
      const body = {
        mode: rec.rk ? "ranked" : "coach", opponent: rec.bot, color: rec.color,
        result: rec.res === "draw" ? "1/2-1/2" : (rec.res === "win") === (rec.color === "w") ? "1-0" : "0-1",
        rating: rec.before, oppRating: rec.botR, moves, times: times.length === moves.length ? times : null,
        meta: { why: rec.why, after: rec.after, hints: rec.hints || 0, takebacks: rec.takebacks || 0, clock: G0 && G0.clock ? G0.clock.k : null, pace: G0 && G0.pace || null, gid: rec.id },
      };
      enqueue({ p: "/chess", b: body }); flush();
    } catch (e) {}
  }

