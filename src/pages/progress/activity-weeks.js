/* ABOUT THIS FILE
   Progress, activity: the foot of the page. One small key a day, Monday to Sunday, under the days and rounds played in all. One scale for every day: a day off is a hole, and the more rounds,
   the lighter the key. This week is marked over its column; today is outlined.
   It starts at the first week played (never fewer than 10 weeks or more than 14), so there is no empty half.
   A part of progress-lab.js.
*/
function activityHtml(total) {
  const d = S(), per = Object.assign({}, actMap()); d.days.forEach(k => { if (!per[k]) per[k] = 1; });
  const today = new Date(); today.setHours(12, 0, 0, 0); // noon: some countries change their clocks at midnight
  const monday = new Date(today); monday.setDate(monday.getDate() - (today.getDay() + 6) % 7);
  const first = Object.keys(per).sort()[0], back = first ? Math.ceil(Math.max(0, dayDiff(first, todayKey(monday))) / 7) + 1 : 1, weeks = Math.max(10, Math.min(14, back));
  const day = (w, i) => { const t = new Date(monday); t.setDate(t.getDate() - (weeks - 1 - w) * 7 + i); return t; };
  let cells = "", months = "", lastM = -1, lab = -9;
  for (let w = 0; w < weeks; w++) {
    const m = day(w, 6).getMonth(), isNew = m !== lastM; lastM = m;
    if (isNew && w - lab >= 2 && w < weeks - 2) { months += `<span style="grid-column:${w + 1}">${day(w, 6).toLocaleDateString(undefined, { month: "short" })}</span>`; lab = w; }
    for (let i = 0; i < 7; i++) {
      const t = day(w, i), n = per[todayKey(t)] || 0;
      cells += `<i class="${w === weeks - 1 ? "wk " : ""}${w === weeks - 1 && t <= today && todayKey(t) === todayKey(today) ? "now " : ""}h${t > today ? "f" : n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 12 ? 3 : 4}" title="${PROG_DAY.format(t)}: ${plural(n, "round")}"></i>`;
    }
  }
  return `<section class="acts"><h3>Activity</h3><div class="actrow"><dl><div><dd>${daysPlayed()}</dd><dt>day${daysPlayed() === 1 ? "" : "s"} played</dt></div><div><dd>${total}</dd><dt>round${total === 1 ? "" : "s"}</dt></div></dl><div class="actg" style="--w:${weeks}"><div class="mo">${months}<b>This week</b></div><div class="wd" aria-hidden="true"><span>M</span><span>W</span><span>F</span></div><div class="hgrid">${cells}</div>
    <div class="hkey"><span>Less</span><i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>More</span></div></div></div></section>`;
}
