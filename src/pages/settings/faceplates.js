/* ABOUT THIS FILE
   Faceplates Settings: regroups the sheet into plates.
*/
/* Faceplates Settings: regroup the sheet into Quick, Look and Data plates. Look = color dial (Lab only) beside a large Theme key;
   the theme list slides over the dial; leaving Lab slides the dial out and the Theme key widens. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const THEMES = [{ k: "lab", n: "Lab" }, { k: "greek", n: "Greek", req: "Clear Trial 01" }, { k: "t2", n: "Trial 02", req: "Clear Trial 02", soon: true }];
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const CHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
  const won = () => { try { const t = S().trials; return !!(t && t.g1 && t.g1.done); } catch (e) { return false; } };
  const skin = () => document.documentElement.dataset.skin === "greek" ? "greek" : "lab";
  const open = t => t.k === "lab" || (t.k === "greek" && won());
  const pv = (k, lk) => `<span class="pv${lk ? " locked" : ""}" data-t="${k}">${lk ? LOCK : "<i></i><i></i><i></i><i></i><b></b>"}</span>`;
  const mem = window.__fp = window.__fp || {};
  const fade = fn => { if (document.startViewTransition && !RM.matches) { try { document.documentElement.classList.add("acfade"); const vt = document.startViewTransition(fn); vt.finished.finally(() => document.documentElement.classList.remove("acfade")); return; } catch (e) {} } fn(); };
  // put the theme on directly: Settings may have been redrawn or closed while the dial was sliding
  const wear = k => { Greek.set(k); try { SFX.p("ui.pick"); } catch (e) {} Chrome.paint(); if (Chrome.sheetOpen()) Chrome.openSheet(); };
  const rowOf = (sh, sel) => { const x = sh.querySelector(sel); return x && x.closest(".srow"); };
  const frow = (label, ...els) => { const r = document.createElement("div"); r.className = "frow"; if (label != null) { const s = document.createElement("span"); s.className = "fl"; s.textContent = label; r.appendChild(s); } els.forEach(e => e && r.appendChild(e));
    // v170: a tap anywhere on a switch row flips its switch (the switch alone is a small target)
    if (r.querySelector(".hsw [role=switch]")) { r.classList.add("tapr"); r.addEventListener("click", e => { if (e.target.closest("button,a,input,select,textarea")) return; const b = r.querySelector(".hsw [role=switch]"); if (b && !b.closest(".locked")) b.click(); }); }
    return r; };
  const plate = (cls, ...rows) => { const p = document.createElement("div"); p.className = "fplate " + (cls || ""); rows.forEach(r => r && p.appendChild(r)); return p; };
  const ptl = t => { const s = document.createElement("span"); s.className = "ptl"; s.textContent = t; return s; };

  // evening reminder: the switch, with its one-line note under the label
  const remRow = rem => { const r = frow("Reminder", rem.querySelector(".hsw")), n = rem.querySelector(".remn"); if (n) r.firstElementChild.appendChild(n); r.classList.add("remf"); return r; };
  function build(sh) {
    const shp = sh.querySelector(".shp"); if (!shp || shp.classList.contains("fp")) return;
    const top = shp.scrollTop;
    const h3 = shp.querySelector("h3"), grab = shp.querySelector(".grab");
    const snd = rowOf(sh, "[data-snd-set]"), hap = rowOf(sh, "[data-hap-set]"), vce = rowOf(sh, "[data-voice-set]"), rem = sh.querySelector("#remrow"), app = rowOf(sh, "[data-theme-set]"), col = rowOf(sh, "[data-accent-set]"), skn = sh.querySelector("#skinrow");
    const prog = [...sh.querySelectorAll(".srow")].find(r => r.firstElementChild && /Progress/.test(r.firstElementChild.textContent));
    const bk = sh.querySelector("#bk"), ver = sh.querySelector("#ver");
    if (!snd || !app || !col || !skn) return;
    shp.classList.add("fp");
    // header with a round Done key
    const hd = document.createElement("div"); hd.className = "fph"; hd.appendChild(h3);
    hd.insertAdjacentHTML("beforeend", `<button class="donek" data-close aria-label="Done">${CHK}</button>`);
    // Quick
    const vol = snd.querySelector("label.vol"); const vr = vol ? frow(null, vol) : null; if (vr) vr.classList.add("vrow");
    const quick = plate("", frow("Sound", snd.querySelector(".hsw")), vr, hap ? frow("Haptics", hap.querySelector(".hsw")) : null, vce ? frow("Coach voice", vce.querySelector(".hsw")) : null, rem ? remRow(rem) : null, frow("Appearance", app.querySelector(".hsw")));
    // Look
    const cur = skin(), face = col.querySelector(".hdial .face"), name = col.querySelector(".hdial .read b");
    const lk = document.createElement("div"); lk.className = "lk" + (cur === "lab" ? "" : " solo");
    const db = document.createElement("div"); db.className = "dbox"; if (face) { const hd2 = document.createElement("div"); hd2.className = "hdial"; hd2.appendChild(face); db.appendChild(hd2); }
    db.insertAdjacentHTML("beforeend", `<span class="cap"><span>Color</span><b>${name ? name.textContent : "Red"}</b></span>`);
    const tn = (THEMES.find(t => t.k === cur) || THEMES[0]).n;
    const tb = document.createElement("div"); tb.className = "tbox";
    tb.innerHTML = `<button class="tkey" aria-haspopup="true" aria-label="Theme: ${tn}. Change theme">${pv(cur)}<span class="more">${DOTS}</span></button><span class="cap"><span>Theme</span><b>${tn}</b></span>`;
    const tl = document.createElement("div"); tl.className = "tl"; tl.setAttribute("role", "radiogroup"); tl.setAttribute("aria-label", "Theme"); tl.inert = true; // out of the keyboard's way until it is open
    tl.innerHTML = THEMES.map(t => { const ok = open(t), on = t.k === cur; return `<button class="tc" role="radio" data-k="${t.k}" aria-checked="${on}"${ok ? "" : ' aria-disabled="true"'}><span class="k">${pv(t.k, !ok)}</span><span class="cap"><span>${on ? "In use" : ok ? "Ready" : t.req}</span><b>${t.n}</b></span></button>`; }).join("") + `<button class="x" aria-label="Close themes">${X}</button>`;
    lk.append(db, tb, tl);
    const look = plate("", lk);
    // Data
    const data = plate("dplate", bk, ver); if (ver) { const v = ver.querySelector(".verln b"); if (v && !/^v/.test(v.textContent)) v.textContent = "v" + v.textContent; }
    if (ver && prog) { const sm = prog.querySelector("small"), lab = ver.querySelector(":scope>span"); if (sm && lab) lab.textContent = sm.textContent.replace(/\.$/, ""); }
    shp.innerHTML = ""; if (grab) shp.appendChild(grab);
    shp.append(hd, ptl("Quick"), quick, ptl("Look"), look, ptl("Data"), data);
    // keep the hidden original controls in the DOM (their handlers do the work)
    const keep = document.createElement("div"); keep.hidden = true; keep.append(snd, app, col, skn); if (hap) keep.appendChild(hap); if (vce) keep.appendChild(vce); if (rem) keep.appendChild(rem); if (prog) keep.appendChild(prog); shp.appendChild(keep);
    shp.scrollTop = top;
    // entering Lab: the page has already crossfaded, now slide the dial back in
    if (mem.dialIn && cur === "lab") { mem.dialIn = false; lk.classList.add("solo", "noanim"); requestAnimationFrame(() => requestAnimationFrame(() => { lk.classList.remove("noanim"); lk.classList.remove("solo"); })); }
    // theme list
    const tkey = tb.querySelector(".tkey");
    tkey.onclick = () => { lk.classList.add("list"); tl.inert = false; try { SFX.p("ui.more"); } catch (e) {} const c = tl.querySelector('[aria-checked="true"]'); if (c) tl.scrollLeft = 0; setTimeout(() => (c || tl.querySelector(".tc")).focus({ preventScroll: true }), 200); };
    tl.querySelector(".x").onclick = () => { lk.classList.remove("list"); tl.inert = true; try { SFX.p("ui.less"); } catch (e) {} tkey.focus({ preventScroll: true }); };
    tl.querySelectorAll(".tc").forEach(b => b.onclick = () => {
      const k = b.dataset.k, t = THEMES.find(x => x.k === k);
      if (k === cur) { lk.classList.remove("list"); tl.inert = true; tkey.focus({ preventScroll: true }); return; }
      if (!open(t)) { if (t.soon) { b.animate && !RM.matches && b.animate([{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }], { duration: 260 }); return; } }
      const btn = keep.querySelector(`[data-skin-set="${k}"]`); if (!btn) return;
      if (!open(t)) { btn.click(); return; } // locked Greek: the existing handler takes you to Trials
      lk.classList.remove("list");
      if (k !== "lab") { lk.classList.add("solo"); setTimeout(() => fade(() => wear(k)), RM.matches ? 0 : 380); }
      else { mem.dialIn = true; setTimeout(() => fade(() => wear(k)), RM.matches ? 0 : 300); }
    });
  }
  const o = Chrome.openSheet;
  Chrome.openSheet = function () { const r = o.apply(this, arguments); try { build(this.els.sheet); } catch (e) { console.error(e); } return r; };
})();

