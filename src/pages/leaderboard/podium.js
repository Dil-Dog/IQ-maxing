/* ABOUT THIS FILE
   The podium on the Leaderboard: the first three players on three steps, first in the middle, and the one line above it that says
   where you stand. Today's Six and every single game use it. A part of leaderboard.js, which lists it.
     podium(three, on)  three = [{ rank, name, me, val, unit }], best first; on = the name whose scores lie open in the base (Today's Six only)
     lead(h, sub)       the line above
*/
  // players who tie stand on steps of the same height; a step nobody has reached yet stays low and empty
  function podium(three, on) {
    const step = (p, i) => !p ? `<li class="pst0 pc${i}" style="--i:${i}"><span class="pdb"><b>${i + 1}</b></span></li>`
      : `<li class="ph${p.rank} pc${i}${p.me ? " me" : ""}" data-rk="${p.rank}" style="--i:${i}">${`<${on == null ? "div" : `button type="button" aria-pressed="${p.name === on}" data-step="${esc(p.name)}"`} class="pds" aria-label="${ord(p.rank)}, ${esc(p.name)}${p.me ? ", you" : ""}, ${esc(p.val)}${p.unit ? " " + esc(p.unit) : ""}">
        <span class="pdn">${p.me ? "You" : esc(p.name)}</span><span class="pdv">${esc(p.val)}${p.unit ? `<small>${esc(p.unit)}</small>` : ""}</span><span class="pdb"><b class="rk">${p.rank}</b></span></${on == null ? "div" : "button"}>`}</li>`;
    return `<ol class="pod${on == null ? "" : " base"}">${[0, 1, 2].map(i => step(three[i], i)).join("")}</ol>`;
  }
  const lead = (h, sub) => `<div class="lblead"><h3>${h}</h3><p>${sub}</p></div>`;
  // "2nd, 0.5 behind Alex": your place in today's six and how far the next player is, both from the numbers on the page
  function dayLead(list) {
    const one = x => x.toFixed(1), i = list.findIndex(p => p.me && p.done), up = list.filter(p => p.done);
    if (i < 0) { const top = up.filter(p => p.rank === 1).map(p => esc(p.name)); return `${top.length > 2 ? `${top.length} players lead` : top.join(" and ") + (top.length > 1 ? " lead" : " leads")} today`; }
    const p = list[i], tied = up.filter(x => x !== p && x.rank === p.rank), place = ord(p.rank);
    if (up.length === 1) return "You're the first today";
    if (tied.length) return tied.length > 1 ? `${place}, tied with ${tied.length} others` : `${place}, tied with ${esc(tied[0].name)}`;
    if (p.rank === 1) return `1st, ${one(up[1].apS - p.apS)} ahead of ${esc(up[1].name)}`;
    const next = up.filter(x => x.rank < p.rank).pop();
    return `${place}, ${one(p.apS - next.apS)} behind ${esc(next.name)}`;
  }
