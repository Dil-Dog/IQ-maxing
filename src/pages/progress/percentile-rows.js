/* ABOUT THIS FILE
   Progress, percentiles as dot rows. The dot is the middle of the last five rounds, the ring is the best round,
   both named above the first row that shows them and placed against the published norm (components/percentiles/). Tapping a row opens its curve; the method
   and the sources stay folded under the list. Highest first; a long list shows its first four, with the button for the rest at its end.
   A part of progress-lab.js.
*/
const PCT_SHOWN = 4;
function normRow([key, n]) {
  const g = gameById(key.split(".")[0]), md = g.modes && g.modes.find(x => x.k === key.split(".")[1]), st = S().stats[key];
  const name = g.name + (md || n.cur ? `<span>${md ? md.label : "Rating"}</span>` : ""), rate = n.cur ? n.cur() : null, played = st && st.hist.length;
  if (n.cur ? !rate : !played) return { key, nil: `<li class="nrow nil"><b>${name}</b><em>${n.cur ? g.id === "coach" ? "No ranked game yet" : "No rating yet" : "Not played yet"}</em></li>` };
  const few = !n.cur && st.hist.filter(e => !e[2]).length < VD_RECENT, x = n.cur ? Math.round(rate) : few ? null : vdUsual(g, { hist: st.hist });
  const p = x == null ? null : normPct(n, x), best = n.cur ? null : normPct(n, st.best);
  return { key, p, best, html: `<li class="nrow"><button aria-expanded="false" data-norm="${key}" aria-label="${g.name}${md ? " " + md.label : ""}: ${p == null ? "" : ordinal(p) + " percentile, last five rounds. "}${best == null ? "" : ordinal(best) + " percentile, best round"}"><b>${name}${few ? `<small>${plural(VD_RECENT - st.hist.filter(e => !e[2]).length, "more round")}</small>` : ""}</b><span class="trk" aria-hidden="true">${best == null || best === p ? "" : `<i class="ring" style="left:${best}%"></i>`}${p == null ? "" : `<i class="pt5${best === p ? " peak" : ""}" style="left:${p}%"></i>`}</span><em>${p == null ? "" : p}</em></button><div class="ncv" hidden></div></li>` };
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
  // the two marks are named once, over the first row; close together their names lean apart, on one spot they share one
  const one = all.findIndex(r => r.p != null), tag = (x, t, lean = "") => `<small class="pn${lean}" style="left:${x}%">${t}</small>`;
  const names = r => r.best == null ? tag(r.p, "now") : r.best === r.p ? tag(r.p, "now, best") : (near => tag(r.p, "now", near ? (r.p < r.best ? " lt" : " rt") : "") + tag(r.best, "best", near ? (r.p < r.best ? " rt" : " lt") : ""))(Math.abs(r.best - r.p) < 22);
  const list = all.map((r, i) => { const h = i === one ? r.html.replace('class="nrow', 'class="named nrow').replace('aria-hidden="true">', '$&' + names(r)) : r.html || r.nil; return cut && i >= PCT_SHOWN ? h.replace('class="nrow', 'class="hid nrow') : h; }).join("") + (cut ? `<li class="nall"><button>Show ${all.length - PCT_SHOWN} more<svg viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></li>` : "");
  // the method text, norms list and sources are the ones the app already wrote
  const t = document.createElement("div"); t.innerHTML = normsSection().replace("drawn below", "drawn when you tap a test");
  const about = [...t.querySelector("#norms").children].filter(x => !x.matches(".ph,.ncurves")).map(x => x.outerHTML).join("");
  return `<section class="pcts" id="norms"><h3>Percentiles</h3><p class="cap">Out of 100 adults (Lichess players for chess). 50 is the middle. <b>Now</b> is your last five rounds.</p>
    <ul${cut ? ' class="cut"' : ""}>${list}</ul>
    <button class="nmore" aria-expanded="false">How percentiles work, and sources</button><div class="nbody" hidden>${about}</div></section>`;
}
