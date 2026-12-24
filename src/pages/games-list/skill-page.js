/* ABOUT THIS FILE
   One skill's page: its games as big rows. The whole row is one key that starts the game: its drawing, its name, and one measure in every row, the middle of your last five rounds,
   the same number Progress shows; the best stands small under the name. (Before there is a usual range the big number is the best.)
   A game that clearly moved also shows its line of rounds with the usual range and the dates (round-trace.js).
   Every other one has the same chart small. The accent mark in each is the row's big number; one line under the skill says what band and mark are.
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
const PLAY_ARW = `<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;
// the best score under a name; the word says it where a lower score is the better one
const bestWord = g => PROG_DIR(g) !== "lo" ? "Best" : g.id === "pairs" ? "Fewest" : "Fastest";
function skillRow(g) {
  const f = rowFacts(g), r = gameReport(g), s = r.rating || !f.st ? r.s : r.all.find(x => x.hist === f.st.hist) || r.s; // a game with a rating shows the rating, not one mode's rounds
  const v = !s || r.rating ? null : vdOf(g, s), known = v && v.v !== "wait", moved = known && v.v !== "level";
  // N-Back: the accuracy counts while both middles are on one level, else the whole score
  const lv = known && g.id === "nback" && Math.floor(v.now) !== Math.floor(v.before), one = known && g.id === "nback" && !lv, level = known && g.id === "nback" ? g.fmt(v.now).split(" · ")[0] : "";
  const [val, cap] = known ? [one ? rtNum(g, v.now) : level || bigScore(s, v.now)[0], (one ? level + ", " : "") + "last five"] : [f.val, f.cap];
  const bs = known && s.fmt(s.best), top = known ? `${bestWord(g)} ${one && bs.startsWith(level) ? bs.split(" · ")[1] : bs.replace(/ [a-z]+$/, "").replace(" · ", ", ")}` : "";
  const say = !s ? "Not played yet" : moved ? `<em class="sure${v.v === "up" ? "" : " dn"}">${laneWord(v)}</em>` : r.rating && r.gain ? `<em${r.gain > 0 ? "" : ' class="dn"'}>${trArw(r.gain > 0)}${Math.abs(r.gain)} in 30 days</em>` : known ? top : v && v.need ? `${plural(v.need, "round")} to a trend` : roundsTxt(f.plays);
  const more = moved || r.rating ? `<span class="sktr">${moveTrace(g, s, { now: s.rating ? "<i>now</i>" : "", usual: moved ? "usual " + rtNum(g, v.before, lv) : "", dates: true })}${moved ? `<small class="lowb">${top}</small>` : ""}</span>` : s ? smallTrace(g, s) : "";
  return `<button class="skrow${s ? "" : " empty"}${moved || r.rating ? " moved" : more ? " traced" : ""}" data-g="${g.id}"><span class="grow big">${rowArt(g.id)}<span class="gn"><b>${g.name}${PLAY_ARW}</b><small>${say}</small></span>${val ? `<span class="gv${g.name.length + val.length > 14 ? " long" : ""}"><b>${val}</b><small>${cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</span>${more}</button>`;
}
function skillPage(k) {
  const c = catOf(k) || CATS[0], gs = GAMES.filter(g => g.cat === c.k), n = skillWeek(c.k), rows = gs.map(skillRow).join("");
  return `<div class="gbar lhd"><button type="button" class="back" data-tab="games" aria-label="All games">←</button><h2>${c.name}</h2>${gearKey()}</div>${skillKeys("data-skill", c.k)}
    <p class="sksub">${c.sub}<span>${n ? roundsTxt(n) : "No rounds"} this week</span></p>${/class="ub/.test(rows) ? `<p class="skkey"><span><i aria-hidden="true"></i>your usual range</span><span><i class="five" aria-hidden="true"></i>last five rounds</span></p>` : ""}<div class="rows sk n${gs.length}">${rows}</div>`;
}
