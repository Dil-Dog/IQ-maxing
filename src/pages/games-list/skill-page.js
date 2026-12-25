/* ABOUT THIS FILE
   One skill's page: its games as big rows. The whole row is one key that starts the game: its drawing, its name, a plain verdict, and one measure in every row, the middle of
   your last five rounds, the same number and unit as on Progress: "6 squares, last five"; N-Back has its level there ("3-back, last five"). (Before there is a usual range the big number is the best.)
   Every row shows those five rounds the same way, as five steps between your best and your usual: "best 7", "usual 6" (lastFive() in round-trace.js). The dark step is one round and the big number is five, so the dark one is called "latest" on the first game and wherever the two differ.
   Pairs says that fewer is better, because its steps are higher for fewer moves. A rating is a line, it has no usual. A game says something in words only when it clearly moved or stood still like that, so the rows stay low and four fit on the screen. The first game, the one that clearly moved,
   else the one played most, has a larger drawing of them with more words beside it.
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
function skillRow(g, lead) {
  const f = rowFacts(g), r = gameReport(g), s = r.rating || !f.st ? r.s : r.all.find(x => x.hist === f.st.hist) || r.s; // a game with a rating shows the rating, not one mode's rounds
  const v = !s || r.rating ? null : vdOf(g, s), known = v && v.v !== "wait", moved = known && v.v !== "level";
  // N-Back: the accuracy counts while both middles are on one level, else the whole score
  const lv = known && g.id === "nback" && Math.floor(v.now) !== Math.floor(v.before), one = known && g.id === "nback" && !lv, level = known && g.id === "nback" ? g.fmt(v.now).split(" · ")[0] : "";
  const bs = known && s.best != null && s.fmt(s.best), top = bs ? `best ${one && bs.startsWith(level) ? bs.split(" · ")[1] : bs.replace(/ [a-z]+$/, "").replace(/\/\d+$/, "").replace(" · ", ", ")}` : "";
  const full = lead && s && s.hist.length > 2, [num, cap] = known ? [one ? rtNum(g, v.now) : level || bigScore(s, v.now)[0], one ? level + ", last five" : "last five"] : [f.val, f.cap], unit = !known || one || lv ? "" : tileUnit(g, v.now);
  const sec = (full || known) && /^\d+\.\ds$/.test(num), val = sec ? num.slice(0, -1) : num; // "25.0" and a small "s", as on Progress
  const band = known && vdBand(g, s), word = moved && laneWord(v, laneSide(g, v.now, band));
  const say = !s ? "Not played yet" : moved ? `<em class="sure${v.v === "up" ? "" : " dn"}">${word}</em>` : r.rating && r.gain ? `<em${r.gain > 0 ? "" : ' class="dn"'}>${trArw(r.gain > 0)}${Math.abs(r.gain)} in 30 days</em>` : s && asFive(g, s) && fiveSame(s) ? `${rtNum(g, fiveOf(s)[0])}, five times running` : known ? g.id === "pairs" ? upIs(g) : "" : v && v.need ? `${plural(v.need, "round")} to a trend` : roundsTxt(f.plays);
  const marks = known ? { usual: "usual " + rtNum(g, v.before, lv), top: top ? vdShown(g, s.best) : null, best: top, plain: 1 } : { plain: 1 };
  const more = full ? `<span class="sktr">${asFive(g, s) ? lastFive(g, s, { ...marks, now: known && v.now, lead: known }) : moveTrace(g, s, { ...marks, dates: true })}</span>`
    : s && s.hist.length > 2 ? `<span class="sktr small" aria-hidden="true">${asFive(g, s) ? lastFive(g, s, { ...marks, now: known && v.now }) : moveTrace(g, s, { ...marks, low: 1 })}</span>` : "";
  return `<button class="skrow${s ? "" : " empty"}${full ? " moved" : more ? " traced" : ""}" data-g="${g.id}"><span class="grow big">${rowArt(g.id)}<span class="gn"><b>${g.name}</b>${say ? `<small>${say}</small>` : ""}</span>${val ? `<span class="gv${g.name.length + val.length > 13 || g.name.length + val.length + unit.length * .5 > (lead ? 13 : 14.5) ? " long" : ""}"><b>${val}${known && sec ? '<i class="s">s</i>' : unit ? `<i>${unit}</i>` : ""}</b><small>${sec && !known ? "seconds" : cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</span>${more}</button>`;
}
// the game told in full: the one Progress speaks of when it clearly moved, else the one with the most rounds
function skillLeadGame(gs) {
  const l = skillLead(gs.map(gameReport)); if (l && /up|down/.test(l.v)) return l.g;
  return gs.map(g => [rowFacts(g).plays, g]).sort((a, b) => b[0] - a[0])[0][1];
}
function skillPage(k) {
  const c = catOf(k) || CATS[0], gs = GAMES.filter(g => g.cat === c.k), n = skillWeek(c.k), lead = skillLeadGame(gs), rows = [lead, ...gs.filter(g => g !== lead)].map(g => skillRow(g, g === lead || gs.length < 3)).join("");
  return `<div class="gbar lhd"><button type="button" class="back" data-tab="games" aria-label="All games">←</button><h2>${c.name}</h2>${gearKey()}</div>${skillKeys("data-skill", c.k)}
    <p class="sksub">${c.sub}<span>${n ? roundsTxt(n) : "No rounds"} this week</span></p><div class="rows sk n${gs.length}">${rows}</div>`;
}
