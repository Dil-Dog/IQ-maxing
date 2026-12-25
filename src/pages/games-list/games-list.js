/* ABOUT THIS FILE
   The Games list: a row of six skill keys, then one block per skill: the game you play most as a dark tile with its picture and best score
   (featTile), under it the skill's other games as white keys, two side by side, an odd last one across the page (gameRow), each with its drawing (row-art.js). A tap anywhere on either starts the game. A small accent mark says a game is in Today's Six and not played yet, a small green arrow that you are clearly better at it lately.
   A skill's own page is in skill-page.js.
*/
function applyLay() {
  const h = document.documentElement;
  h.classList.add("lay-d");
  h.classList.remove("help", "sheet-open", "mini");
}
/* ---------- organization: one-screen Today, skill tiles, slim rows ---------- */
function rowStat(g, st) {
  if (st && st.hist && st.hist.length) return st;
  const all = Object.entries(S().stats).filter(([k, v]) => (k === g.id || k.startsWith(g.id + ".")) && v && v.hist && v.hist.length);
  all.sort((a, b) => b[1].hist[b[1].hist.length - 1][0] - a[1].hist[a[1].hist.length - 1][0]);
  return all.length ? all[0][1] : st;
}
// what a row shows for a game: the best score as a bare number, what that number is, and rounds played
function rowFacts(g) {
  const st = rowStat(g, S().stats[statKey(g.id, modeOf(g))]);
  const plays = Object.entries(S().stats).filter(([k]) => k === g.id || k.startsWith(g.id + ".")).reduce((a, [, v]) => a + v.plays, 0);
  if (g.id === "mate" && plays) return { st, plays, val: String(Math.round(S().chess.rating)), cap: "Rating" };
  if (g.id === "coach" && plays && coachElo()) return { st, plays, val: String(Math.round(coachElo())), cap: "Rating" };
  if (!st || st.best == null) return { st: null, plays, val: "", cap: "" };
  // "12 moves" reads 12, "3-back · 79%" reads 3-back; a time or a score out of 12 stays whole
  const val = String(g.fmt(st.best)).split(" · ")[0].replace(/ [a-z]+$/, "");
  return { st, plays, val, cap: g.id === "sequence" ? "Longest run" : g.id === "nback" ? "Best " + g.fmt(st.best).split(" · ")[1] : g.statLabel };
}
const roundsTxt = n => n ? `${n} round${n === 1 ? "" : "s"}` : "Not played yet";
const gamesTxt = n => `${n} game${n === 1 ? "" : "s"}`;
// in Today's Six and still to play; the red dot is said in words too
const todayMark = g => dailyPicks().includes(g) && !playedToday(g.id) ? `<em class="tdm">Today</em>` : "";
// a green arrow beside the name of a game that is clearly up (verdicts.js); the others get none
const upMark = g => gameReport(g).v === "up" ? UP_MARK + `<span class="rsig">, clearly up</span>` : "";
// look: "half" (one of two side by side) or "wide" (across the page)
function gameRow(g, look) {
  const f = rowFacts(g);
  return `<button class="grow gl-${look}" data-g="${g.id}">${rowArt(g.id)}<span class="gn"><b>${g.name}${upMark(g)}</b>${todayMark(g) && `<small>${todayMark(g)}</small>`}</span>${f.val ? `<span class="gv"><b>${f.val}</b><small>${f.cap}</small></span>` : `<span class="gv new"><b>New</b></span>`}</button>`;
}
// the picture is the big drawing of the game (components/hero-art) if there is one, else its icon
// further down the list it comes after the page has opened (row-art.js)
const featArt = (id, later) => { if (later && HERO_SCENES[id]) return `<span class="fart" data-art="${id}"></span>`; const a = heroSpot(id).replace(/viewBox="[^"]+" preserveAspectRatio="\w+/, `viewBox="${(ROW_CUT[id] || [0, 0, 240, 200]).join(" ")}" preserveAspectRatio="xMidYMid`); return a ? `<span class="fart">${a}</span>` : `<span class="fart ico">${gameIco(id)}</span>`; };
function featTile(g, most, later) {
  const f = rowFacts(g);
  return `<button class="gfeat gf-${g.cat}${f.plays ? "" : " first"}" data-g="${g.id}">${featArt(g.id, later)}<b class="fn">${g.name}${upMark(g)}</b><small>${f.plays && most ? "Most played" : ""}${todayMark(g)}</small>${f.val ? `<span class="fv"><b>${f.val}</b><small>${f.cap}</small></span>` : `<span class="fv new"><b>New</b></span>`}</button>`;
}
// the game with the most rounds leads its skill; before any round it is the one in Today's Six
function skillBlock(gs, later) {
  const n = gs.map(g => rowFacts(g).plays), top = Math.max(...n), lead = top ? gs[n.indexOf(top)] : gs.find(g => dailyPicks().includes(g)) || gs[0], rest = gs.filter(g => g !== lead);
  return `<div class="rows">${featTile(lead, top > 0 && gs.length > 1, later)}${rest.map((g, i) => gameRow(g, i < rest.length - rest.length % 2 ? "half" : "wide")).join("")}</div>`;
}
const skillWeek = k => weekPlays(id => (gameById(id) || {}).cat === k);
// the six keys: on the Games list they jump down to that skill (data-cat), on a skill's page they switch skill (data-skill)
const skillKeys = (attr, on) => `<div class="sktiles">${CATS.map((c, i) => `<button class="skt${c.k === on ? " on" : ""}" ${attr}="${c.k}"${c.k === on ? ' aria-current="page"' : ""} style="--i:${i}">${catIco(c.k)}<b>${c.name}</b></button>`).join("")}</div>`;
function gamesView(view) {
  if (view.startsWith("skill-")) return skillPage(view.slice(6));
  return `<div class="gbar lhd"><h2>Games</h2>${gearKey()}</div>${skillKeys("data-cat")}
    ${CATS.map((c, ci) => { const gs = GAMES.filter(g => g.cat === c.k); return `<section class="cat" id="cat-${c.k}" style="--gn:${gs.length}"><button class="cathead" data-skill="${c.k}" style="--ci:${ci}"><h3>${c.name}</h3><span class="more">${gamesTxt(gs.length)}<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>${skillBlock(gs, ci > 0)}</section>`; }).join("")}`;
}
@include pages/games-list/row-art.js
@include pages/games-list/skill-page.js
