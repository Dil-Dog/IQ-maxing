/* ABOUT THIS FILE
   The rail under a game on a skill's page: the game's own scale, with its real ends in figures. On the left the lowest score of your last rounds (the slowest, where less is better),
   on the right your best, a tick where the rail stops. Your usual range lies on it as a band, your last five rounds as five upright marks, the middle one tall (fiveMarks() in pages/progress/rails.js).
   A part of skill-page.js. The look: themes/lab/screens/score-rail.css.
     scoreRail(g, s, band, cls)   s = one kind of round (from progSeries), band = vdBand()
*/
function scoreRail(g, s, band, cls) {
  const h = vdRounds(s).slice(-VD_RECENT - VD_USUAL).map(e => e[1]), lo = PROG_DIR(g) === "lo", val = v => g.rank && new Set([...h, s.best].map(Math.floor)).size > 1 ? g.rank(v) : v;
  const worst = h.reduce((a, b) => (lo ? val(b) > val(a) : val(b) < val(a)) ? b : a), a = val(worst), b = val(s.best), X = v => a === b ? 50 : Math.max(0, Math.min(100, (val(v) - a) / (b - a) * 100));
  let l = Math.min(X(band[0]), X(band[1])), r = Math.max(X(band[0]), X(band[1])); if (r - l < 6) { l = Math.max(0, Math.min(94, (l + r) / 2 - 3)); r = l + 6; } // a range of one score still shows
  const say = v => { const t = String(s.fmt(v)).replace(/ [a-z]+$/, "").replace(/\/\d+$/, ""); return g.id === "nback" ? t.split(" · ").join(" ") : t; };
  // a scale of a few whole scores (Digit Span's 4, 5, 6, 7) has a notch for each
  const n = Math.abs(b - a), notch = !g.rank && Number.isInteger(n) && n > 1 && n < 13 ? Array.from({ length: n - 1 }, (_, i) => `<i class="srn" style="left:${((i + 1) / n * 100).toFixed(2)}%"></i>`).join("") : "";
  return `<span class="skrail ${cls}" aria-hidden="true"><span class="srl">${notch}<i class="us" style="left:${l.toFixed(2)}%;width:${(r - l).toFixed(2)}%"></i><i class="sre"></i><i class="sre srb"></i>${fiveMarks(lastFive(g, s).map(X), 2.2)}</span><span class="srw"><em>${say(worst)}</em><em>${bestWord(g).toLowerCase()} <b>${say(s.best)}</b></em></span></span>`;
}
