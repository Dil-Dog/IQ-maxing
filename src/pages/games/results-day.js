/* ABOUT THIS FILE
   Results of the round that finished today's six (Lab only): the planet, filled with the accent, on its ring of six moons, then SIX OF SIX, and today's
   six on one dark display: each game's solid thing (rowArt(), as on Today) on a lit shelf, its score under it; all six at one size, the one just finished in the accent's light; a green arrow marks each that was above your usual range. A part of results-page.js, which lists it.
*/
// each thing without the air round it (left, top, width, height in its picture), so it stands on the shelf and not over it
const SHELF_CUT = { mate: "20 7 217 191", coach: "1 31 231 170", trail: "8 8 284 198", crowns: "1 30 266 182", sudoku: "18 19 248 185", matrix: "10 24 256 186", series: "38 8 176 181", anagram: "18 10 239 153", nback: "42 -12 180 195",
  sequence: "6 12 256 196", span: "0 40 270 167", pairs: "36 22 216 169", math: "22 11 248 194", stroop: "68 11 148 177", schulte: "7 -18 286 219", verbal: "4 14 254 171", rotate: "58 -16 161 198", fold: "40 -30 225 235", coding: "-3 22 294 173" };
function sixPage(g, picks, num, say, best) {
  const n = daysPlayed(), up = beatUsual(picks);
  const cell = (p, i) => { const r = todayRound(p), v = r ? tileFmt(p, r.v) : "", me = p.id === g.id, won = beatsUsual(p), t = me ? num : v, back = p.id === "nback" && /^\d/.test(t), n = back ? t.replace(/-back$/, "") : t; // "3" with a small "back"
    return `<li class="${me ? "me" : ""}" style="--i:${i}"><span class="rdi">${rowArt(p.id, SHELF_CUT[p.id])}</span><span class="rdv"><b${me && !back ? ' id="scoreN"' : ""} style="--n:${n.length}">${n}</b>${back ? "<i>back</i>" : ""}${won ? UP_MARK : ""}</span><small>${p.name}${won ? `<span class="rsig">, above your usual</span>` : ""}${me ? `<span class="rsig">, ${say[0].toLowerCase() + say.slice(1)}</span>` : ""}</small></li>`; };
  return `<div class="panel result rpage hasnext islast sixday"><div class="rspl" aria-hidden="true">${bestDots()}<div class="rg"></div></div>
    <h3 class="rsh">Six of six</h3><p class="rsd"><b>Day ${n}</b>${best ? `<span>${UP_MARK}New best in ${g.name}</span>` : up ? `<span>${UP_MARK}${plural(up, "game")} above usual</span>` : ""}</p>
    <ul class="rday">${picks.map(cell).join("")}</ul>
    <div class="olb" data-olb></div>
    <button type="button" class="rnext rsix" id="rsix" aria-label="Six of six done today. Back to Today"><span class="rtd">Back to Today</span></button>
    <div class="rkeys"><button class="btn" id="again">Play again</button><button class="btn" id="home">All games</button></div></div>`;
}
