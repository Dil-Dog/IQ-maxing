/* ABOUT THIS FILE
   One skill's page: its games as big rows. The whole row is one key that starts the game: its drawing, its name, how it is going and the best score.
   A game that clearly moved also shows its line of rounds with the usual range and the dates (round-trace.js).
   Every other one has its last ten rounds small, on its usual range (one line under the rows says so), and the two numbers that say so: "Now 15, usually 17".
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
const PLAY_ARW = `<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;
// said where a lower score is the better one
const lowBetter = g => PROG_DIR(g) !== "lo" ? "" : g.id === "pairs" ? "Fewer is better" : "Faster is better";
// "now 15, usually 17": the middle of the last five rounds and of the ones before them, the two numbers the verdict compares
function nowUsual(g, v) {
  const lv = g.id === "nback" && Math.floor(v.now) !== Math.floor(v.before), a = rtNum(g, v.now, lv); if (a === rtNum(g, v.before, lv)) return `At your usual, ${a}`;
  return `Now ${rtNum(g, v.now, lv)}, usually ${rtNum(g, v.before, lv)}`;
}
function skillRow(g) {
  const f = rowFacts(g), r = gameReport(g), s = r.rating || !f.st ? r.s : r.all.find(x => x.hist === f.st.hist) || r.s; // a game with a rating shows the rating, not one mode's rounds
  const v = !s || r.rating ? null : vdOf(g, s), moved = v && (v.v === "up" || v.v === "down"), low = lowBetter(g);
  const say = !s ? "Not played yet" : moved ? `<em class="sure${v.v === "up" ? "" : " dn"}">${laneWord(v)}</em>` : r.rating && r.gain ? `<em${r.gain > 0 ? "" : ' class="dn"'}>${trArw(r.gain > 0)}${Math.abs(r.gain)} in 30 days</em>` : v && v.v === "level" ? nowUsual(g, v) : v && v.need ? `${plural(v.need, "round")} to a trend` : roundsTxt(f.plays);
  const lv = moved && g.id === "nback" && Math.floor(v.now) !== Math.floor(v.before);
  const more = moved || r.rating ? `<span class="sktr">${moveTrace(g, s, { now: s.rating ? "<i>now</i>" : `<i>last five</i> ${rtNum(g, v.now, lv)}`, usual: moved ? "usually " + rtNum(g, v.before, lv) : "", dates: true })}${low ? `<small class="lowb">${low}</small>` : ""}</span>` : s ? lastTen(g, s) : "";
  return `<button class="skrow${s ? "" : " empty"}${moved || r.rating ? " moved" : more ? " traced" : ""}" data-g="${g.id}"><span class="grow big">${rowArt(g.id)}<span class="gn"><b>${g.name}${PLAY_ARW}</b><small>${say}</small></span>${f.val ? `<span class="gv${g.name.length + f.val.length > 14 ? " long" : ""}"><b>${f.val}</b><small>${f.cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</span>${more}</button>`;
}
function skillPage(k) {
  const c = catOf(k) || CATS[0], gs = GAMES.filter(g => g.cat === c.k), n = skillWeek(c.k), rows = gs.map(skillRow).join("");
  return `<div class="gbar lhd"><button type="button" class="back" data-tab="games" aria-label="All games">←</button><h2>${c.name}</h2>${gearKey()}</div>${skillKeys("data-skill", c.k)}
    <p class="sksub">${c.sub}<span>${n ? roundsTxt(n) : "No rounds"} this week</span></p><div class="rows sk n${gs.length}">${rows}</div>${/class="ten"/.test(rows) ? `<p class="skkey"><i aria-hidden="true"></i>Small lines: your last ten rounds. Gray: your usual range</p>` : ""}`;
}
