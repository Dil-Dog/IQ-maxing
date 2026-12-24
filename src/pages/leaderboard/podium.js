/* ABOUT THIS FILE
   The podium on the Leaderboard: the first three players on three steps, first in the middle, and the one line above it that says
   where you stand. Today's Six and every single game use it. A part of leaderboard.js, which lists it. The steps are drawn by podium-art.js.
     podium(three, on)  three = [{ rank, name, me, val, unit, avg }], best first; avg = val is an average place, said under the name so you see how close the race is; on = the name whose scores lie open under it (Today's Six only)
     lead(h, sub)       the line above
     podiumGap()        the bracket between the first and you
*/
@include pages/leaderboard/podium-art.js
@include pages/leaderboard/pawn-art.js
  // each player stands on their step as a pawn with their first letter
  const first = name => esc((Array.from(name)[0] || "?").toUpperCase());
  const PD_H = { 1: 90, 2: 63, 3: 41 }; // players who tie stand on steps of the same height; a step nobody has reached yet stays low
  function podium(three, on) {
    const bare = !three.length, art = podiumArt([0, 1, 2].map(i => { const p = three[i]; return { h: bare ? PD_H[i + 1] : p ? PD_H[Math.min(3, p.rank)] : 24, n: p ? p.rank : i + 1, me: p && p.me, low: !p && !bare, bare }; }));
    const li = (p, i) => { const a = art.at[i]; return `<li class="ph${p.rank} pc${i}${p.me ? " me" : ""}" data-rk="${p.rank}" style="--i:${i};left:${a.x}%;bottom:${a.y}%;--fx:${a.fx};--fy:${a.fy};--ph:${a.h};--m:matrix(${a.m},0,0)">${`<${on == null ? "div" : `button type="button" aria-pressed="${p.name === on}" data-step="${esc(p.name)}"`} class="pds" aria-label="${ord(p.rank)}, ${esc(p.name)}${p.me ? ", you" : ""}, ${p.avg ? "average place " : ""}${esc(p.val)}${p.unit ? " " + esc(p.unit) : ""}">
        <span class="pdn">${p.me ? "You" : esc(p.name)}</span><span class="pdv">${esc(p.val)}${p.unit ? `<small>${esc(p.unit)}</small>` : ""}</span><span class="pdc pwn" aria-hidden="true">${pawn(first(p.name), p.me)}</span><span class="pdb"><b class="rk">${p.rank}</b></span></${on == null ? "div" : "button"}>`}</li>`; };
    return `<div class="pod${bare ? " bare" : ""}${three.some(p => p.avg) ? " pdavg" : ""}${three.some(p => p.unit) ? " units" : ""}">${art.svg}<ol>${three.map(li).join("")}${podiumGap(three, art.at)}</ol></div>`;
  }
  // average places only (Lab): a thin bracket from a player's name up to the first one's, with how far apart their averages are: yours, or the second's when you lead
  function podiumGap(three, at) {
    const p = three.find(x => x.me && x.rank > 1) || three[1]; if (heroFlat || !p || !p.avg || p.rank < 2) return "";
    const gap = (p.val - three[0].val).toFixed(1); if (!(gap > 0)) return "";
    const a = at[0], b = at[three.indexOf(p)], name = three[0].me ? "You" : three[0].name, half = Math.min(60, name.length * 4.6) + 8; // half the first name's width, so the line ends beside it
    return `<li class="pdgap${b.x > a.x ? " r" : ""}${half > 44 ? " long" : ""}" aria-hidden="true" style="left:calc(${Math.min(a.x, b.x)}% + ${b.x > a.x ? half : 0}px);width:calc(${Math.abs(a.x - b.x).toFixed(1)}% - ${half}px);bottom:calc(${b.y}% + 119px);height:calc(${(a.y - b.y).toFixed(1)}% - 13px)"><b>${gap}</b></li>`;
  }
  const lead = (h, sub) => `<div class="lblead"><h3>${h}</h3>${sub ? `<p>${sub}</p>` : ""}</div>`;
  // what the numbers under the names are, in the same words as for a single game
  const DAY_MEAN = "Average place, lower is better.";
  // your place in today's six, from the numbers on the page. Below the podium also how far the next player is
  function dayLead(list) {
    const one = x => x.toFixed(1), i = list.findIndex(p => p.me && p.done), up = list.filter(p => p.done);
    if (i < 0) { const top = up.filter(p => p.rank === 1).map(p => esc(p.name)); return `${top.length > 2 ? `${top.length} players lead` : top.join(" and ") + (top.length > 1 ? " lead" : " leads")} today`; }
    const p = list[i], tied = up.filter(x => x !== p && x.rank === p.rank), place = ord(p.rank);
    if (up.length === 1) return "You're the first today";
    if (tied.length) return tied.length > 1 ? `${place}, tied with ${tied.length} others` : `${place}, tied with ${esc(tied[0].name)}`;
    if (up.indexOf(p) < 3) return `You're ${place} today`;
    const next = up.filter(x => x.rank < p.rank).pop();
    return `${place}, ${one(p.apS - next.apS)} behind ${esc(next.name)}`;
  }
  // another look or dark mode while the page is open: the podium is drawn again in its own stone
  new MutationObserver(() => { if (document.querySelector("#lbboard .pod")) paintList(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin", "data-theme"] });
