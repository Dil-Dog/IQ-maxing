/* ABOUT THIS FILE
   One skill's page: its games as big rows. The whole row is one key that starts the game: its drawing, its name, a plain verdict, and one measure in every row, the middle of
   your last five rounds, the same number Progress shows. (Before there is a usual range the big number is the best.)
   Every row shows the rounds behind that number, the last five in the accent, over a band, your usual range, better always up (round-trace.js). The first game, the one that clearly moved,
   else the one played most, has a larger drawing of them with more words beside it.
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
// the best score under a name; the word says it where a lower score is the better one
const bestWord = g => PROG_DIR(g) !== "lo" ? "Best" : g.id === "pairs" ? "Fewest" : "Fastest";
// one true thing about a game that is at its usual: how far that is from your best, with the better way said in words. "" for N-Back, whose score is two numbers
const SK_NUM = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
function skillFact(g, s, now) {
  if (g.id === "nback" || s.best == null) return ""; // an old save can have rounds and no best
  const d = Math.round(Math.abs(vdShown(g, now) - vdShown(g, s.best)) * 10) / 10, unit = bigScore(s, now)[1]; if (!d) return "Level with your best";
  if (PROG_DIR(g) === "lo") return g.id === "pairs" ? `Best is ${plural(d, "move")} fewer` : `Best is ${d < 60 ? d + " sec" : g.fmt(d)} faster`;
  return `${SK_NUM[d] || d}${/^[a-z]{1,6}s$/.test(unit) && unit !== "squares" ? " " + (d === 1 ? unit.slice(0, -1) : unit) : ""} from your best`;
}
function skillRow(g, lead) {
  const f = rowFacts(g), r = gameReport(g), s = r.rating || !f.st ? r.s : r.all.find(x => x.hist === f.st.hist) || r.s; // a game with a rating shows the rating, not one mode's rounds
  const v = !s || r.rating ? null : vdOf(g, s), known = v && v.v !== "wait", moved = known && v.v !== "level";
  // N-Back: the accuracy counts while both middles are on one level, else the whole score
  const lv = known && g.id === "nback" && Math.floor(v.now) !== Math.floor(v.before), one = known && g.id === "nback" && !lv, level = known && g.id === "nback" ? g.fmt(v.now).split(" · ")[0] : "";
  const bs = known && s.best != null && s.fmt(s.best), top = bs ? `${bestWord(g)} ${one && bs.startsWith(level) ? bs.split(" · ")[1] : bs.replace(/ [a-z]+$/, "").replace(" · ", ", ")}` : "";
  const full = lead && s && s.hist.length > 2, [num, cap] = known ? [one ? rtNum(g, v.now) : level || bigScore(s, v.now)[0], one ? level : top ? top.toLowerCase() : f.cap] : [f.val, f.cap];
  const sec = full && /^\d+\.\ds$/.test(num), val = sec ? num.slice(0, -1) : num; // "25.0" over "seconds", so a long name keeps its room
  const band = known && vdBand(g, s), side = band ? laneSide(g, v.now, band) : 0, word = known && laneWord(v, side);
  const say = !s ? "Not played yet" : moved ? `<em class="sure${v.v === "up" ? "" : " dn"}">${word}</em>` : r.rating && r.gain ? `<em${r.gain > 0 ? "" : ' class="dn"'}>${trArw(r.gain > 0)}${Math.abs(r.gain)} in 30 days</em>` : known ? `<span class="skw">${!side && skillFact(g, s, v.now) || word}</span>` : v && v.need ? `${plural(v.need, "round")} to a trend` : roundsTxt(f.plays);
  const more = full ? `<span class="sktr">${moveTrace(g, s, { now: s.rating ? "now" : "last five", usual: known ? "usual " + rtNum(g, v.before, lv) : "", dates: true, best: top })}</span>`
    : s && s.hist.length > 2 ? `<span class="sktr small" aria-hidden="true">${moveTrace(g, s, { low: 1, usual: known ? "usual " + rtNum(g, v.before, lv) : "" })}</span>` : "";
  return `<button class="skrow${s ? "" : " empty"}${full ? " moved" : more ? " traced" : ""}" data-g="${g.id}"><span class="grow big">${rowArt(g.id)}<span class="gn"><b>${g.name}</b><small>${say}${top && !full && !more ? `<span class="skb">${top}</span>` : ""}</small></span>${val ? `<span class="gv${g.name.length + val.length > 13 ? " long" : ""}"><b>${val}</b><small>${full && known ? level && one ? level : sec ? "seconds" : bigScore(s, v.now)[1] : cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</span>${more}</button>`;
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
