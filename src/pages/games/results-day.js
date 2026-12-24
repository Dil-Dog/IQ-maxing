/* ABOUT THIS FILE
   Results of the round that finished today's six (Lab only): the planet, filled with the accent, on its ring of six moons, then SIX OF SIX, and today's
   six on one dark display: each game's solid thing (rowArt(), as on Today) on a lit shelf, its score under it; the day's best round (bestToday()) stands there larger, and a green arrow marks each that was above your usual range. A part of results-page.js, which lists it.
*/
function sixPage(g, picks, num, say, best) {
  const n = daysPlayed(), up = beatUsual(picks), top = bestToday(picks);
  const cell = (p, i) => { const r = todayRound(p), v = r ? tileFmt(p, r.v) : "", me = p.id === g.id, won = beatsUsual(p), t = me ? num : v, back = p.id === "nback" && /^\d/.test(t), n = back ? t.replace(/-back$/, "") : t; // "3" with a small "back"
    return `<li class="${me ? "me" : ""}${top && top.id === p.id ? " rdtop" : ""}" style="--i:${i}"><span class="rdi">${rowArt(p.id)}</span><span class="rdv"><b${me && !back ? ' id="scoreN"' : ""} style="--n:${n.length}">${n}</b>${back ? "<i>back</i>" : ""}${won ? UP_MARK : ""}</span><small>${p.name}${won ? `<span class="rsig">, above your usual</span>` : ""}${me ? `<span class="rsig">, ${say[0].toLowerCase() + say.slice(1)}</span>` : ""}</small></li>`; };
  return `<div class="panel result rpage hasnext islast sixday"><div class="rspl" aria-hidden="true">${bestDots()}<div class="rg"></div></div>
    <h3 class="rsh">Six of six</h3><p class="rsd"><b>Day ${n}</b>${best ? `<span>${UP_MARK}New best in ${g.name}</span>` : up ? `<span>${UP_MARK}${plural(up, "game")} above usual</span>` : ""}</p>
    <ul class="rday">${picks.map(cell).join("")}</ul>
    <div class="olb" data-olb></div>
    <button type="button" class="rnext rsix" id="rsix" aria-label="Six of six done today. Back to Today"><span class="rtd">Back to Today</span></button>
    <div class="rkeys"><button class="btn" id="again">Play again</button><button class="btn" id="home">All games</button></div></div>`;
}
