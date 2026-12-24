/* ABOUT THIS FILE
   The podium on the Leaderboard: the first three players on three steps, first in the middle, and the one line above it that says
   where you stand. Today's Six and every single game use it. A part of leaderboard.js, which lists it. The steps are drawn by podium-art.js.
     podium(three, on)  three = [{ rank, name, me, val, unit, avg }], best first; avg = val is an average place, said only to screen readers here, the line above the podium names it once; on = the name whose scores lie open under it (Today's Six only)
     lead(h, sub)       the line above
     dayGap(list)       the race: "Alex is ahead in 4 of your 6 games", and under it DAY_MEAN; "" when there is no such pair
     DAY_MEAN           what those numbers are, when dayGap has nothing to say
*/
@include pages/leaderboard/podium-art.js
@include pages/leaderboard/pawn-art.js
  // each player stands on their step as a pawn with their first letter
  const first = name => esc((Array.from(name)[0] || "?").toUpperCase());
  const PD_H = n => (heroFlat ? [90, 63, 41] : [104, 60, 38])[Math.min(3, n) - 1]; // players who tie stand on steps of the same height; a step nobody has reached yet stays low
  function podium(three, on) {
    const bare = !three.length, art = podiumArt([0, 1, 2].map(i => { const p = three[i]; return { h: bare ? PD_H(i + 1) : p ? PD_H(p.rank) : 24, n: p ? p.rank : i + 1, me: p && p.me, low: !p && !bare, bare }; }));
    const li = (p, i) => { const a = art.at[i]; return `<li class="ph${p.rank} pc${i}${p.me ? " me" : ""}" data-rk="${p.rank}" style="--i:${i};left:${a.x}%;bottom:${a.y}%;--fx:${a.fx};--fy:${a.fy};--ph:${a.h};--m:matrix(${a.m},0,0)">${`<${on == null ? "div" : `button type="button" aria-pressed="${p.name === on}" data-step="${esc(p.name)}"`} class="pds" aria-label="${ord(p.rank)}, ${esc(p.name)}${p.me ? ", you" : ""}, ${p.avg ? "average place " : ""}${esc(p.val)}${p.unit ? " " + esc(p.unit) : ""}">
        <span class="pdn">${p.me ? "You" : esc(p.name)}</span><span class="pdv">${esc(p.val)}${p.unit ? `<small>${esc(p.unit)}</small>` : ""}</span><span class="pdc pwn" aria-hidden="true">${pawn(first(p.name), p.me)}</span><span class="pdb"><b class="rk">${p.rank}</b></span></${on == null ? "div" : "button"}>`}</li>`; };
    return `<div class="pod${bare ? " bare" : ""}${three.some(p => p.avg) ? " pdavg" : ""}${three.some(p => p.unit) ? " units" : ""}">${art.svg}<ol>${three.map(li).join("")}</ol></div>`;
  }
  const lead = (h, sub) => `<div class="lblead"><h3>${h}</h3>${sub ? `<p>${sub}</p>` : ""}</div>`;
  const DAY_MEAN = "<span>Average place, lower is better</span>";
  // the lines under the headline while you stand on the podium: in how many of the six the next player up is ahead of you (or you of the one behind you, when you lead), then what the numbers are.
  // The average can be won with fewer games, through the other players; then the two averages say it
  function dayGap(list) {
    const up = list.filter(p => p.done), i = up.findIndex(p => p.me), p = up[i]; if (i < 0 || i > 2 || up.length < 2 || up.some(x => x !== p && x.rank === p.rank)) return "";
    const o = up[i ? i - 1 : 1], [a, b] = i ? [o, p] : [p, o], won = (x, y) => Object.keys(x.g).filter(k => !y.g[k] || x.g[k].place < y.g[k].place).length, w = won(a, b);
    return (w > won(b, a) ? `${i ? esc(o.name) + " is ahead" : `You're ahead of ${esc(o.name)}`} in <b>${w} of ${i ? "your " : ""}6</b> games` : `${esc(o.name)} averages <b>${o.apS}</b>, you <b>${p.apS}</b>`) + DAY_MEAN;
  }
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
