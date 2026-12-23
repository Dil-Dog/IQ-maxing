/* ABOUT THIS FILE
   The podium on the Leaderboard: the first three players on three steps, first in the middle, and the one line above it that says
   where you stand. Today's Six and every single game use it. A part of leaderboard.js, which lists it.
     podium(three, on, todo)  three = [{ rank, name, me, val, unit }], best first; on = the name whose scores lie open in the base (Today's Six only)
     lead(h, sub)       the line above
*/
  // players who tie stand on steps of the same height; a step nobody has reached yet stays low and empty
  // each player stands on their step as a disc with their first letter; `todo` is cut into your own step: "0.5 to catch Alex"
  const first = name => esc((Array.from(name)[0] || "?").toUpperCase());
  function podium(three, on, todo) {
    const step = (p, i) => !p ? `<li class="pst0 pc${i}" style="--i:${i}"><span class="pdb"><b>${i + 1}</b></span></li>`
      : `<li class="ph${p.rank} pc${i}${p.me ? " me" : ""}" data-rk="${p.rank}" style="--i:${i}">${`<${on == null ? "div" : `button type="button" aria-pressed="${p.name === on}" data-step="${esc(p.name)}"`} class="pds" aria-label="${ord(p.rank)}, ${esc(p.name)}${p.me ? ", you" : ""}, ${esc(p.val)}${p.unit ? " " + esc(p.unit) : ""}">
        <span class="pdn">${p.me ? "You" : esc(p.name)}</span><span class="pdv">${esc(p.val)}${p.unit ? `<small>${esc(p.unit)}</small>` : ""}</span><span class="pdc" aria-hidden="true">${first(p.name)}</span><span class="pdb"><b class="rk">${p.rank}</b>${p.me && todo ? `<em>${todo}</em>` : ""}</span></${on == null ? "div" : "button"}>`}</li>`;
    return `<ol class="pod${on == null ? "" : " base"}">${[0, 1, 2].map(i => step(three[i], i)).join("")}</ol>`;
  }
  const lead = (h, sub) => `<div class="lblead"><h3>${h}</h3>${sub ? `<p>${sub}</p>` : ""}</div>`;
  // "0.5 to catch Alex": the gap to the next player up, or how far ahead the first one is; "" for a tie or with nobody to compare
  function dayGap(list) {
    const p = list.find(x => x.me && x.done), up = list.filter(x => x.done), one = x => x.toFixed(1); if (!p || up.length < 2 || up.some(x => x !== p && x.rank === p.rank)) return "";
    const next = p.rank === 1 ? up[1] : up.filter(x => x.rank < p.rank).pop(), d = one(Math.abs(p.apS - next.apS)); return p.rank === 1 ? `${d} ahead of ${esc(next.name)}` : `${d} to catch ${esc(next.name)}`;
  }
  // where the next player up is ahead of you, as far as there is something to win back: "Alex is ahead in Series and N-Back."
  function dayWhere(list, picks) {
    const p = list.find(x => x.me && x.done), next = p && list.filter(x => x.done && x.rank < p.rank).pop(); if (!next) return "";
    const g = picks.filter((x, i) => p.g[i] && next.g[i] && next.g[i].place < p.g[i].place).map(x => x.name); if (!g.length) return "";
    return `${esc(next.name)} is ahead in ${g.length > 3 ? `${g.length} of the six` : g.length > 1 ? g.slice(0, -1).join(", ") + " and " + g[g.length - 1] : g[0]}.`;
  }
  // your place in today's six, from the numbers on the page. On the podium your step says how far the next player is, so here only below it in today's six and how far the next player is, both from the numbers on the page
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
