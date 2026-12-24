/* ABOUT THIS FILE
   One skill's page: its games as big rows. The whole row is one key that starts the game: its drawing, its name, a plain verdict, and one measure in every row, the middle of
   your last five rounds, the same number Progress shows. (Before there is a usual range the big number is the best.)
   Every row shows the rounds behind that number as one line, the last five thick, between your best and your usual: two numbers at the line's height, named "best" and "usual" in the first row only (round-trace.js). The first game, the one that clearly moved,
   else the one played most, has a larger drawing of them with more words beside it.
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
// how far the middle of your last five rounds is from your best: "1 from your best". The line shows where you are against your usual, so the words add the one thing it doesn't count
function bestAway(g, s, now) {
  if (s.best == null || g.id === "nback") return "";
  const [a, b] = [now, s.best].map(v => vdShown(g, v)), d = Math.round(Math.abs(a - b) * 10) / 10; if (d && betterScore(s.key || g.id, a, b, PROG_DIR(g))) return "";
  return !d ? "Level with your best" : `${PROG_DIR(g) === "lo" && g.id !== "pairs" ? d < 60 ? d + "s" : g.fmt(d) : d} from your best`;
}
function skillRow(g, lead) {
  const f = rowFacts(g), r = gameReport(g), s = r.rating || !f.st ? r.s : r.all.find(x => x.hist === f.st.hist) || r.s; // a game with a rating shows the rating, not one mode's rounds
  const v = !s || r.rating ? null : vdOf(g, s), known = v && v.v !== "wait", moved = known && v.v !== "level";
  // N-Back: the accuracy counts while both middles are on one level, else the whole score
  const lv = known && g.id === "nback" && Math.floor(v.now) !== Math.floor(v.before), one = known && g.id === "nback" && !lv, level = known && g.id === "nback" ? g.fmt(v.now).split(" · ")[0] : "";
  const bs = known && s.best != null && s.fmt(s.best), top = bs ? `best ${one && bs.startsWith(level) ? bs.split(" · ")[1] : bs.replace(/ [a-z]+$/, "").replace(/\/\d+$/, "").replace(" · ", ", ")}` : "";
  const full = lead && s && s.hist.length > 2, [num, cap] = known ? [one ? rtNum(g, v.now) : level || bigScore(s, v.now)[0], one ? level : bigScore(s, v.now)[1]] : [f.val, f.cap];
  const sec = (full || known) && /^\d+\.\ds$/.test(num), val = sec ? num.slice(0, -1) : num; // "25.0" over "seconds", so a long name keeps its room
  const band = known && vdBand(g, s), side = band ? laneSide(g, v.now, band) : 0, word = known && laneWord(v, side);
  const say = !s ? "Not played yet" : moved ? `<em class="sure${v.v === "up" ? "" : " dn"}">${word}</em>` : r.rating && r.gain ? `<em${r.gain > 0 ? "" : ' class="dn"'}>${trArw(r.gain > 0)}${Math.abs(r.gain)} in 30 days</em>` : known ? `<span class="skw">${side && word !== "Usual" ? word : bestAway(g, s, v.now) || "Usual"}</span>` : v && v.need ? `${plural(v.need, "round")} to a trend` : roundsTxt(f.plays);
  const marks = known ? { usual: "usual " + rtNum(g, v.before, lv), top: top ? vdShown(g, s.best) : null, best: top, plain: 1 } : { plain: 1 };
  const more = full ? `<span class="sktr">${moveTrace(g, s, { ...marks, dates: true })}</span>`
    : s && s.hist.length > 2 ? `<span class="sktr small" aria-hidden="true">${moveTrace(g, s, { ...marks, low: 1, usual: known ? rtNum(g, v.before, lv) : "", best: top.replace(/^best /, "") })}</span>` : "";
  return `<button class="skrow${s ? "" : " empty"}${full ? " moved" : more ? " traced" : ""}" data-g="${g.id}"><span class="grow big">${rowArt(g.id)}<span class="gn"><b>${g.name}</b><small>${say}</small></span>${val ? `<span class="gv${g.name.length + val.length > 13 ? " long" : ""}"><b>${val}</b><small>${sec ? "seconds" : cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</span>${more}</button>`;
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
