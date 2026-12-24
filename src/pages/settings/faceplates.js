/* ABOUT THIS FILE
   Faceplates Settings: regroups the sheet into plates: Sound, Look and Data.
   Look = light or dark, the accent dial (Lab only) and the three themes, each drawn as a small screen.
*/
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const THEMES = [{ k: "lab", n: "Lab" }, { k: "greek", n: "Greek", req: "Clear Trial 01" }, { k: "t2", n: "Trial 02", req: "Coming later", soon: true }];
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const won = () => { try { const t = S().trials; return !!(t && t.g1 && t.g1.done); } catch (e) { return false; } };
  const skin = () => document.documentElement.dataset.skin === "greek" ? "greek" : "lab";
  const open = t => t.k === "lab" || (t.k === "greek" && won());
  // a theme you can still earn shows its picture, with a small lock beside its name; one that is not made yet the bare shape of a screen
  const pv = (t, lk) => `<span class="pv${lk ? " locked" : ""}${t.soon ? " soon" : ""}" data-t="${t.k}">${themePicture(t.soon ? "soon" : t.k)}</span>`;
  const fade = fn => { if (document.startViewTransition && !RM.matches) { try { document.documentElement.classList.add("acfade"); const vt = document.startViewTransition(fn); vt.finished.finally(() => document.documentElement.classList.remove("acfade")); return; } catch (e) {} } fn(); };
  // put the theme on directly: Settings may have been closed by then
  const wear = k => { Greek.set(k); try { SFX.p("ui.pick"); } catch (e) {} Chrome.paint(); if (Chrome.sheetOpen()) Chrome.openSheet(); };
  const rowOf = (sh, sel) => { const x = sh.querySelector(sel); return x && x.closest(".srow"); };
  const frow = (label, ...els) => { const r = document.createElement("div"); r.className = "frow"; if (label != null) { const s = document.createElement("span"); s.className = "fl"; s.textContent = label; r.appendChild(s); } els.forEach(e => e && r.appendChild(e));
    // v170: a tap anywhere on a switch row flips its switch (the switch alone is a small target)
    if (r.querySelector(".hsw [role=switch]")) { r.classList.add("tapr"); r.addEventListener("click", e => { if (e.target.closest("button,a,input,select,textarea")) return; const b = r.querySelector(".hsw [role=switch]"); if (b && !b.closest(".locked")) b.click(); }); }
    return r; };
  // a small drawing before a name; Sound takes the slider's speaker, whose waves show how loud, and the coach's voice his helmet
  const stroke = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
  const mark = (row, art) => { if (row && art) { const i = document.createElement("span"); i.className = "setic"; if (art.nodeType) i.append(art); else i.innerHTML = art; row.prepend(i); } return row; };
  const plate = (cls, ...rows) => { const p = document.createElement("div"); p.className = "fplate " + (cls || ""); rows.forEach(r => r && p.appendChild(r)); return p; };
  const ptl = t => { const s = document.createElement("span"); s.className = "ptl"; s.textContent = t; return s; };

  // evening reminder: the switch, with its one-line note under the label
  const remRow = rem => { const r = frow("Reminder", rem.querySelector(".hsw")), n = rem.querySelector(".remn"); if (n) r.firstElementChild.appendChild(n); r.classList.add("remf"); return r; };
  // beside the dial: two real things of the app in the color the knob points at (hardware.js sets --dcol while it turns): the ring of your results, and Trail's board. Only a picture; the Lab theme picture below turns too. The look: color-tile.css
  const colorTile = () => `<span class="cset" aria-hidden="true"><svg class="cring" viewBox="0 0 72 72"><circle class="d" cx="36" cy="36" r="35"/><circle class="g" cx="36" cy="36" r="30"/><circle class="a" cx="36" cy="36" r="30" pathLength="100" transform="rotate(-90 36 36)"/><path class="k" d="M36 1.500V10.500"/><text x="36" y="44" text-anchor="middle">32</text></svg>${heroArt("trail")}</span>`;
  function build(sh) {
    const shp = sh.querySelector(".shp"); if (!shp || shp.classList.contains("fp")) return;
    const top = shp.scrollTop;
    const h3 = shp.querySelector("h3"), grab = shp.querySelector(".grab");
    const snd = rowOf(sh, "[data-snd-set]"), hap = rowOf(sh, "[data-hap-set]"), vce = rowOf(sh, "[data-voice-set]"), rem = sh.querySelector("#remrow"), app = rowOf(sh, "[data-theme-set]"), col = rowOf(sh, "[data-accent-set]"), skn = sh.querySelector("#skinrow");
    const prog = [...sh.querySelectorAll(".srow")].find(r => r.firstElementChild && /Progress/.test(r.firstElementChild.textContent));
    const bk = sh.querySelector("#bk"), ver = sh.querySelector("#ver");
    if (!snd || !app || !col || !skn) return;
    shp.classList.add("fp");
    // header with a Done key
    const hd = document.createElement("div"); hd.className = "fph"; hd.appendChild(h3);
    hd.insertAdjacentHTML("beforeend", `<button class="donek" data-close>Done</button>`);
    // Sound
    // the slider lies in the Sound row, between its name and its switch; a tap on it is no tap on the switch
    const vol = snd.querySelector("label.vol"), srow = mark(frow("Sound", snd.querySelector(".hsw")), vol && vol.querySelector(".vi"));
    if (vol) { srow.classList.add("vrow"); srow.querySelector(".fl").after(vol); vol.addEventListener("click", e => e.stopPropagation()); }
    const sound = plate("", srow,
      hap ? mark(frow("Haptics", hap.querySelector(".hsw")), stroke('<rect x="7.500" y="3.500" width="9" height="17" rx="2.200"/><path d="M11 17.500h2M4 8.500v7M1.500 10.500v3M20 8.500v7M22.500 10.500v3"/>')) : null,
      vce ? mark(frow("Coach voice", vce.querySelector(".hsw")), CC_FACE) : null, rem ? mark(remRow(rem), stroke('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4M12 5V3.500"/>')) : null);
    // Look
    const cur = skin(), dial = col.querySelector(".hdial");
    const crow = cur === "lab" && dial ? frow(null, dial) : null; if (crow) { crow.classList.add("crow"); crow.insertAdjacentHTML("beforeend", `<span class="cn">Color<b aria-live="polite">${dial.dataset.name}</b>${colorTile()}</span>`); }
    const tl = document.createElement("div"); tl.className = "tl"; tl.setAttribute("role", "radiogroup"); tl.setAttribute("aria-label", "Theme");
    tl.innerHTML = THEMES.map(t => { const ok = open(t), on = t.k === cur; return `<button class="tc" role="radio" data-k="${t.k}" aria-checked="${on}"${ok ? "" : ' aria-disabled="true"'}>${pv(t, !ok)}<b>${ok ? "" : LOCK}${t.n}</b><small>${on ? "In use" : ok ? "Ready" : t.req}</small></button>`; }).join("");
    const trow = frow("Theme", tl); trow.classList.add("trow");
    const look = plate("", frow("Appearance", app.querySelector(".hsw")), crow, trow);
    // Data
    const data = plate("dplate", bk, ver); if (ver) { const v = ver.querySelector(".verln b"); if (v && !/^v/.test(v.textContent)) v.textContent = "v" + v.textContent; }
    if (ver && prog) { const sm = prog.querySelector("small"), lab = ver.querySelector(":scope>span"); if (sm && lab) lab.textContent = sm.textContent.replace(/\.$/, ""); }
    shp.innerHTML = ""; if (grab) shp.appendChild(grab);
    shp.append(hd, ptl(rem ? "Sound, touch and alerts" : "Sound and touch"), sound, ptl("Look"), look, ptl("Data"), data);
    // keep the hidden original controls in the DOM (their handlers do the work)
    const keep = document.createElement("div"); keep.hidden = true; keep.append(snd, app, col, skn); if (hap) keep.appendChild(hap); if (vce) keep.appendChild(vce); if (rem) keep.appendChild(rem); if (prog) keep.appendChild(prog); shp.appendChild(keep);
    shp.scrollTop = top;
    // a theme: put it on, or for the locked Greek one go to Trials (its own handler does that)
    tl.querySelectorAll(".tc").forEach(b => b.onclick = () => {
      const k = b.dataset.k, t = THEMES.find(x => x.k === k); if (k === cur) return;
      if (open(t)) { fade(() => wear(k)); return; }
      if (t.soon) { if (b.animate && !RM.matches) b.animate([{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }], { duration: 260 }); return; }
      const btn = keep.querySelector(`[data-skin-set="${k}"]`); if (btn) btn.click();
    });
  }
  const o = Chrome.openSheet;
  Chrome.openSheet = function () { const r = o.apply(this, arguments); try { build(this.els.sheet); } catch (e) { console.error(e); } return r; };
})();

