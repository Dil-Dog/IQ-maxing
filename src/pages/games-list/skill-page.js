/* ABOUT THIS FILE
   One skill's page: its games as big rows. A row's upper half starts the game: its drawing, name, verdict and best score.
   Its lower half is the line of its rounds (round-trace.js); a tap there folds out the rest: rounds, usual range and last round.
   Listed by games-list.js.
*/
@include pages/games-list/round-trace.js
const PLAY_ARW = `<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;
function skillRow(g, i) {
  const f = rowFacts(g), r = gameReport(g), s = r.rating || !f.st ? r.s : r.all.find(x => x.hist === f.st.hist) || r.s; // a game with a rating shows the rating, not one mode's rounds
  const v = !s ? null : r.rating ? null : vdOf(g, s), say = v && v.v === "up" ? `<em>${trArw(true)}Clearly up</em>` : v && v.v === "down" ? `<em class="dn">${trArw(false)}Down</em>` : f.plays ? v && v.v === "wait" ? `${v.need} more to see a trend` : v ? roundsTxt(f.plays) : r.gain ? `${r.gain > 0 ? "+" : "−"}${Math.abs(r.gain)} in 30 days` : "" : "Not played yet";
  const head = `<button class="grow big" data-g="${g.id}">${rowArt(g.id)}<span class="gn"><b>${g.name}${PLAY_ARW}</b><small>${say}</small></span>${f.val ? `<span class="gv"><b>${f.val}</b><small>${f.cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</button>`;
  if (!s) return `<div class="skrow empty">${head}</div>`;
  const last = s.hist[s.hist.length - 1][1], band = vdBand(g, s), cell = (n, w) => `<span><small>${n}</small><b>${w}</b></span>`;
  return `<div class="skrow">${head}<button class="sktr" aria-expanded="false" aria-label="${g.name}: rounds, usual range and last round">${moveTrace(g, s, { now: `<i>now</i> ${rtNum(g, s.rating ? last : vdUsual(g, s))}`, usual: "usual" })}<svg class="chev" viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6"/></svg></button>
    <div class="skx" hidden>${v && v.v === "level" ? "" : cell("Rounds", f.plays)}${band ? cell("Usual before", rtBand(g, band)) : ""}${cell("Last round", rtNum(g, last, true))}</div></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".skrow .sktr"); if (!b) return;
  const x = b.nextElementSibling, on = x.hidden; x.hidden = !on; b.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less");
});
function skillPage(k) {
  const c = catOf(k) || CATS[0], gs = GAMES.filter(g => g.cat === c.k), n = skillWeek(c.k);
  return `<div class="gbar lhd"><button type="button" class="back" data-tab="games" aria-label="All games">←</button><h2>${c.name}</h2>${gearKey()}</div>${skillKeys("data-skill", c.k)}
    <p class="sksub">${c.sub}<span>${n ? roundsTxt(n) : "No rounds"} this week</span></p><div class="rows sk n${gs.length}">${gs.map(skillRow).join("")}</div>`;
}
