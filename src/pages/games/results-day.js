/* ABOUT THIS FILE
   Results of the round that finished today's six (Lab only): the planet, filled with the accent, on its ring of six moons, then SIX OF SIX, and today's
   six scores on one dark display, a green arrow on the icon of each that was above your usual range. A part of results-page.js, which lists it.
*/
function sixPage(g, picks, num, say, best) {
  const n = daysPlayed(), up = beatUsual(picks);
  const cell = (p, i) => { const r = todayRound(p), v = r ? tileFmt(p, r.v) : "", me = p.id === g.id, won = beatsUsual(p);
    return `<li class="${me ? "me" : ""}" style="--i:${i}"><span class="rdi">${gameIco(p.id, "gico")}${won ? UP_MARK : ""}</span><b${me ? ' id="scoreN"' : ""} style="--n:${(me ? num : v).length}">${me ? num : v}</b><small>${p.name}${won ? `<span class="rsig">, above your usual</span>` : ""}</small></li>`; };
  return `<div class="panel result rpage hasnext islast sixday"><div class="rspl" aria-hidden="true">${bestDots()}<div class="rg"></div></div>
    <h3 class="rsh">Six of six</h3><p class="rsd"><b>Day ${n}</b>${up ? `<span>${UP_MARK}${plural(up, "game")} above usual</span>` : ""}</p>
    <ul class="rday">${picks.map(cell).join("")}</ul>
    <p class="rthis${best ? " nb" : ""}"><b>${g.name}:</b> ${say[0].toLowerCase() + say.slice(1)}</p><div class="olb" data-olb></div>
    <button type="button" class="rnext rsix" id="rsix" aria-label="Six of six done today. Back to Today"><span class="rtd">Back to Today</span></button>
    <div class="rkeys"><button class="btn" id="again">Play again</button><button class="btn" id="home">All games</button></div></div>`;
}
