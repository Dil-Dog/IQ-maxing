/* ABOUT THIS FILE
   One skill's page: its games as big rows. The whole row is one key that starts the game: its drawing, name and best score, and under them how it is going.
   A game that clearly moved shows its line of rounds with the usual range in numbers and the dates (round-trace.js). A steady one says so in one line,
   with a small rail: the thick stretch is your usual range, the accent mark is now, better is to the right.
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
const PLAY_ARW = `<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;
// said where a lower score is the better one
const lowBetter = g => PROG_DIR(g) !== "lo" ? "" : g.id === "pairs" ? "Fewer is better" : "Faster is better";
function steadyLine(g, s, f, v) {
  const band = vdBand(g, s), low = lowBetter(g);
  if (!band) return `<span class="skst"><span>${v && v.v === "wait" ? `${plural(v.need, "more round")} to see a trend` : roundsTxt(f.plays)}</span></span>`;
  const now = vdUsual(g, s), pos = lanePlace(g, now, band);
  return `<span class="skst"><span><b>${laneWord(g, { v: "level" }, pos)}</b>, now ${rtNum(g, now)}, usually ${rtBand(g, band).replace("–", " to ")}</span><span class="skrc"><i class="skrl" aria-hidden="true"><i style="left:${pos.toFixed(1)}%"></i></i>${low ? `<small>${low}</small>` : ""}</span></span>`;
}
function skillRow(g) {
  const f = rowFacts(g), r = gameReport(g), s = r.rating || !f.st ? r.s : r.all.find(x => x.hist === f.st.hist) || r.s; // a game with a rating shows the rating, not one mode's rounds
  const v = !s || r.rating ? null : vdOf(g, s), moved = v && (v.v === "up" || v.v === "down"), low = lowBetter(g), band = moved && vdBand(g, s);
  const say = !s ? "Not played yet" : moved ? `<em${v.v === "up" ? "" : ' class="dn"'}>${trArw(v.v === "up")}${v.v === "up" ? "Clearly up" : "Down"}</em>` : r.rating && r.gain ? `<em${r.gain > 0 ? "" : ' class="dn"'}>${trArw(r.gain > 0)}${Math.abs(r.gain)} in 30 days</em>` : roundsTxt(f.plays);
  const lvl = g.id === "nback" && band ? rtNum(g, band[0], true).split(" ")[0] + " " : "";
  const more = !s ? "" : moved || r.rating ? `<span class="sktr">${moveTrace(g, s, { now: `<i>now</i>${s.rating ? "" : " " + rtNum(g, v.now)}`, usual: band ? "usual " + rtBand(g, band).replace(lvl, "") : "", dates: true })}${low ? `<small class="lowb">${low}</small>` : ""}</span>` : steadyLine(g, s, f, v);
  return `<button class="skrow${s ? "" : " empty"}${moved || r.rating ? " moved" : ""}" data-g="${g.id}"><span class="grow big">${rowArt(g.id)}<span class="gn"><b>${g.name}${PLAY_ARW}</b><small>${say}</small></span>${f.val ? `<span class="gv"><b>${f.val}</b><small>${f.cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</span>${more}</button>`;
}
function skillPage(k) {
  const c = catOf(k) || CATS[0], gs = GAMES.filter(g => g.cat === c.k), n = skillWeek(c.k);
  return `<div class="gbar lhd"><button type="button" class="back" data-tab="games" aria-label="All games">←</button><h2>${c.name}</h2>${gearKey()}</div>${skillKeys("data-skill", c.k)}
    <p class="sksub">${c.sub}<span>${n ? roundsTxt(n) : "No rounds"} this week</span></p><div class="rows sk n${gs.length}">${gs.map(skillRow).join("")}</div>`;
}
