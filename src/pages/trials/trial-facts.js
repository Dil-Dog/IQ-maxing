/* ABOUT THIS FILE
   Two facts the Trials page shows: the next round that closes the gap (gapStep) and the six rounds that cleared the trial (trialRounds).
   A part of trials.js, which lists it.
*/
/* what to play now to get closer: today's six first, then the skill with the fewest rounds.
   { id, label, note }; no id when only another day played can help */
function gapStep(skills, total, goal) {
  const di = dayInfo();
  if (di.doneN < di.picks.length) return { id: di.next.id, label: di.doneN ? "Play " + di.next.name : "Play today's six" };
  const low = skills.slice().sort((a, b) => a.r - b.r)[0], need = goal.per * goal.lvl - low.r;
  if (need <= 0 && total >= goal.rounds) return { note: "Today counts. Come back tomorrow for another day." };
  const rounds = g => Object.entries(S().stats).reduce((a, [k, s]) => a + (dayKeyOk(g.id, k) ? s.plays : 0), 0);
  const gs = GAMES.filter(g => g.cat === low.c.k && g.id !== "coach"), g = gs.find(x => !playedToday(x.id) && rounds(x)) || gs.find(x => !playedToday(x.id)) || gs[0];
  return { id: g.id, label: "Play " + g.name, note: need > 0 ? `${low.c.name} needs ${need} more round${need === 1 ? "" : "s"}.` : "" };
}
/* the six rounds that cleared the trial: any other game ends an attempt, so they are the last six saved up to that moment.
   null when the saved rounds can't show it (older rounds are merged into averages) */
function trialRounds(done) {
  const all = [];
  Object.entries(S().stats).forEach(([key, s]) => { const g = gameById(key.split(".")[0]); if (g) s.hist.forEach(h => { if (!h[2] && h[0] <= done + 2000) all.push({ g, v: h[1], t: h[0] }); }); });
  const six = all.sort((a, b) => a.t - b.t).slice(-6);
  return six.length === 6 && new Set(six.map(x => x.g.cat)).size === 6 && done - six[5].t < 60000 ? six : null;
}
