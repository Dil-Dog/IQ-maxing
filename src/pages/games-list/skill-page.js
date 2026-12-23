/* ABOUT THIS FILE
   One skill's page: its games as big rows, each with the best score and a small chart of its rounds (round-trace.js).
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
function skillRow(g) {
  const f = rowFacts(g), r = gameReport(g), t = r.rating || !f.st ? r : { ...r, s: { ...f.st } }; // a game with a rating shows the rating, not one mode's rounds
  const say = r.v === "up" ? ` <em>clearly up</em>` : r.v === "down" ? ` <em class="dn">down</em>` : ""; // the same verdict as on Progress
  return `<button class="grow big" data-g="${g.id}"><span class="gi">${gameIco(g.id)}</span><span class="gn"><b>${g.name}</b><small>${roundsTxt(f.plays)}${say}</small></span>${f.val ? `<span class="gv"><b>${f.val}</b><small>${f.st && rtHasBest(f.st, r) ? `<i class="ring" aria-hidden="true"></i>` : ""}${f.cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}${roundTrace(g, t)}</button>`;
}
function skillPage(k) {
  const c = catOf(k) || CATS[0], gs = GAMES.filter(g => g.cat === c.k), n = skillWeek(c.k);
  return `<div class="gbar lhd"><span class="hmark">${catIco(c.k)}</span><h2>${c.name}</h2>${gearKey()}</div>${skillKeys("data-skill", c.k)}
    <p class="sksub">${c.sub}<span>${n ? roundsTxt(n) : "No rounds"} this week</span></p>${gs.some(g => rowFacts(g).plays) ? rtKey : ""}<div class="rows sk n${gs.length}">${gs.map(skillRow).join("")}</div>`;
}
