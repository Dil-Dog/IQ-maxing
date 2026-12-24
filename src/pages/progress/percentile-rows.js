/* ABOUT THIS FILE
   Progress, percentiles: every row is the hill of all adults (a bell curve in the stone of the page), standing on a ruler with 25, 50 and 75 on it (the numbers under the first one). The bright part of the hill is the share of adults you are ahead of;
   it ends at the solid mark, the middle of your last five rounds. The ring on the slope is your best round. A form of its own: the rails above it (rails.js) compare you with yourself. Placed against the published norm (components/percentiles/). Tapping a row opens its curve; the method
   and the sources stay folded under the list. Highest first; a long list shows its first four, with the button for the rest at its end.
   A part of progress-lab.js.
*/
const PCT_SHOWN = 4;
// the hill: how far along it a percentile stands (in %), and how high the hill is there (0 to 1). It shows 2.5 standard deviations to each side
const hillX = p => { let a = -2.5, b = 2.5; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; normCdf(m) * 100 < p ? a = m : b = m; } return (a + 2.5) * 20; };
const hillY = x => .04 + .96 * Math.exp(-(((x / 20 - 2.5) ** 2) / 2));
const HILL = `polygon(0 100%,${Array.from({ length: 41 }, (_, i) => `${i * 2.5}% ${((1 - hillY(i * 2.5)) * 100).toFixed(1)}%`).join()},100% 100%)`;
const hillOf = (p, best) => { const x = hillX(p ?? 0), y = v => `left:${hillX(v).toFixed(1)}%;--y:${hillY(hillX(v)).toFixed(3)}`;
  return `<span class="hil" aria-hidden="true"><i class="hla"></i>${p == null ? "" : `<i class="hlb" style="clip-path:inset(0 ${(100 - x).toFixed(1)}% 0 0)"><i class="hla"></i></i>`}${[25, 50, 75].map(t => `<i class="hlt" style="left:${hillX(t).toFixed(1)}%"></i>`).join("")}${best == null ? "" : `<i class="hlr${best === p ? " on" : ""}" style="${y(best)}"></i>`}${p == null ? "" : `<i class="hln" style="${y(p)}"></i>`}</span>`; };
function normRow([key, n]) {
  const g = gameById(key.split(".")[0]), md = g.modes && g.modes.find(x => x.k === key.split(".")[1]), st = S().stats[key];
  const name = g.name + (md || n.cur ? `<span>${md ? md.label : "Rating"}</span>` : ""), rate = n.cur ? n.cur() : null, played = st && st.hist.length;
  if (n.cur ? !rate : !played) return { key, nil: `<li class="nrow nil"><b>${name}</b><em>${n.cur ? g.id === "coach" ? "No ranked game yet" : "No rating yet" : "Not played yet"}</em></li>` };
  const few = !n.cur && st.hist.filter(e => !e[2]).length < VD_RECENT, x = n.cur ? Math.round(rate) : few ? null : vdUsual(g, { hist: st.hist });
  const p = x == null ? null : normPct(n, x), best = n.cur ? null : normPct(n, st.best);
  return { key, p, best, html: `<li class="nrow"><button aria-expanded="false" data-norm="${key}" aria-label="${g.name}${md ? " " + md.label : ""}: ${p == null ? "" : ordinal(p) + " percentile, last five rounds. "}${best == null ? "" : ordinal(best) + " percentile, best round"}"><b>${name}${few ? `<small>${plural(VD_RECENT - st.hist.filter(e => !e[2]).length, "more round")}</small>` : ""}</b>${hillOf(p, best)}<em>${p == null ? "" : p}</em></button><div class="ncv" hidden></div></li>` };
}
function normCurve(btn) {
  const n = NORMS[btn.dataset.norm], g = gameById(btn.dataset.norm.split(".")[0]), st = S().stats[btn.dataset.norm], box = btn.nextElementSibling, on = box.hidden;
  box.hidden = !on; btn.setAttribute("aria-expanded", on); SFX.p(on ? "ui.more" : "ui.less");
  if (!on || box.innerHTML) return;
  const few = !n.cur && st.hist.length < VD_RECENT, x = n.cur ? Math.round(n.cur()) : few ? st.best : vdUsual(g, { hist: st.hist });
  box.innerHTML = bellSvg(n, x, n.cur ? "NOW" : few ? "BEST" : "NOW") + `<p>Average adult: ${n.mean}${n.unit ? " " + n.unit : ""}, on the ${n.test}. ${n.note}</p>`;
}
function percentilesHtml() {
  const rows = Object.entries(NORMS).map(normRow); if (!rows.some(r => r.html)) return "";
  const all = rows.filter(r => r.html).sort((a, b) => (b.p ?? -1) - (a.p ?? -1)).concat(rows.filter(r => r.nil)), cut = all.length > PCT_SHOWN + 2;
  // the two marks; the numbers of the ruler stand under the first hill's own ticks
  const heads = `<li class="nhd" aria-hidden="true"><span class="nky"><span><i class="hln"></i>now</span><span><i class="hlr"></i>best</span></span></li>`;
  const nums = `<span class="hnm">${[25, 50, 75].map(t => `<b style="left:${hillX(t).toFixed(1)}%">${t}</b>`).join("")}</span></span><em>`;
  const list = all.map((r, i) => { const h = i ? r.html || r.nil : r.html.replace('class="nrow', 'class="nrow first').replace("</span><em>", nums); return cut && i >= PCT_SHOWN ? h.replace('class="nrow', 'class="hid nrow') : h; }).join("") + (cut ? `<li class="nall"><button>Show ${all.length - PCT_SHOWN} more<svg viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></li>` : "");
  // the method text, norms list and sources are the ones the app already wrote
  const t = document.createElement("div"); t.innerHTML = normsSection().replace("drawn below", "drawn when you tap a test");
  const about = [...t.querySelector("#norms").children].filter(x => !x.matches(".ph,.ncurves")).map(x => x.outerHTML).join("");
  return `<section class="pcts" id="norms"><h3>Percentiles</h3><p class="cap">Your place among 100 adults (Lichess players for chess), from your last five rounds. Bright: the ones you are ahead of.</p>
    <ul${cut ? ' class="cut"' : ""} style="--hill:${HILL};--rock:url(${ROCK})">${heads}${list}</ul>
    <button class="nmore" aria-expanded="false">How percentiles work, and sources</button><div class="nbody" hidden>${about}</div></section>`;
}
