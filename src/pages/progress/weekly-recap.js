/* ABOUT THIS FILE
   The weekly recap line on Progress.
*/
/* ===== v65: weekly recap line on Progress ===== */
function weekRecap(total) {
  if (!total) return "";
  const now = Date.now(), wk = now - 7 * 864e5, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  let first = Infinity, inWeek = 0;
  const rows = CATS.map(c => {
    const ch = [];
    GAMES.filter(g => g.cat === c.k).forEach(g => progSeries(g).forEach(s => {
      s.hist.forEach(([t]) => { if (t < first) first = t; if (t >= wk) inWeek++; });
      if (s.legacy || s.rating) return;
      const pre = s.hist.filter(h => h[0] < wk).slice(-5).map(h => h[1]), cur = s.hist.filter(h => h[0] >= wk).map(h => h[1]);
      if (!pre.length || !cur.length) return;
      const a = avg(pre), b = avg(cur); if (!a) return;
      const p = (b - a) / Math.abs(a) * 100; ch.push(PROG_DIR(g) === "lo" ? -p : p);
    }));
    return ch.length ? { c, p: Math.round(avg(ch)) } : null;
  }).filter(Boolean).sort((x, y) => y.p - x.p);
  let t;
  if (first > wk) t = `Your weekly recap starts ${PROG_DAY.format(new Date(first + 7 * 864e5))}, a week after your first round.`;
  else if (!inWeek) t = "No rounds in the last 7 days. Play one to see which skill moved.";
  else if (!rows.length) t = "Nothing to compare yet. Replay a game you played before this week to see which skill moved.";
  else if (rows[0].p > 0) t = `This week <b>${rows[0].c.name}</b> went up most, ${rows[0].p}% better than your rounds before it.`;
  else t = `No skill went up this week. <b>${rows[0].c.name}</b> held up best, ${rows[0].p === 0 ? "level with" : -rows[0].p + "% below"} your rounds before it.`;
  return `<p class="wrecap">${t}</p>`;
}

