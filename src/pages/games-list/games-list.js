/* ABOUT THIS FILE
   The Games list and its rows (with progress sparklines).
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
function rowSpark(g, st) {
  const hist = st && st.hist && st.hist.length ? st.hist : null;
  if (!hist) return `<svg class="spark sp0" viewBox="0 0 84 26" aria-hidden="true"><path d="M3 23 H81" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="3 4" fill="none"/></svg>`;
  return spark(hist.length === 1 ? [hist[0], hist[0]] : hist, g.dir, "var(--red)", true);
}
function gameRow(g) {
  const m = modeOf(g), st = rowStat(g, S().stats[statKey(g.id, m)]);
  const plays = Object.entries(S().stats).filter(([k]) => k === g.id || k.startsWith(g.id + ".")).reduce((a, [, v]) => a + v.plays, 0);
  const best = g.id === "mate" ? `Rating ${Math.round(S().chess.rating)}` : g.id === "coach" && S().coach && S().coach.rating ? `Rating ${Math.round(S().coach.rating)}` : st && st.best != null ? `${g.statLabel} ${g.fmt(st.best)}` : "Not played yet";
  return `<button class="grow" data-g="${g.id}"><span class="gi">${gameIco(g.id)}</span><span class="gn"><b>${g.name}</b><small>${best}${plays ? ` · ${plays} played` : ""}</small></span>${rowSpark(g, st)}<i class="ga" aria-hidden="true"><svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></i></button>`;
}
const skillWeek = k => weekPlays(id => (gameById(id) || {}).cat === k);
function gamesView(view) {
  const k = view.startsWith("skill-") ? view.slice(6) : null;
  if (!k) return `<section class="gtitle"><span class="eyebrow">${GAMES.length} games · ${CATS.length} skills</span><h2>All games</h2></section>
    <div class="sktiles">${CATS.map((c, i) => { const n = skillWeek(c.k); return `<button class="skt" data-skill="${c.k}" style="--i:${i}"><span class="ski">${ICON[c.k]}</span><b>${c.name}</b><span>${GAMES.filter(g => g.cat === c.k).length} games</span><em>${n ? `${n} this week` : "0 this week"}</em></button>`; }).join("")}</div>
    ${CATS.map((c, ci) => `<section class="cat" id="cat-${c.k}"><div class="cathead" style="--ci:${ci}"><span class="n">0${ci + 1}</span>${catIco(c.k)}<h3>${c.name}</h3><button class="more" data-skill="${c.k}">Open</button></div><div class="rows">${GAMES.filter(g => g.cat === c.k).map(gameRow).join("")}</div></section>`).join("")}`;
  const c = catOf(k), ci = CATS.indexOf(c), n = skillWeek(k), gs = GAMES.filter(g => g.cat === k);
  return `<section class="skhead"><button class="back" data-tab="games" aria-label="All games">←</button><span class="ski">${ICON[k]}</span><div><span class="eyebrow">Skill 0${ci + 1} · ${gs.length} games</span><h2>${c.name}</h2><p>${c.sub}</p></div></section>
    <div class="chips2 skchips">${CATS.map(x => `<button data-skill="${x.k}" class="${x.k === k ? "on" : ""}">${catIco(x.k)}${x.name}</button>`).join("")}</div>
    <div class="rows">${gs.map(gameRow).join("")}</div>`;
}

