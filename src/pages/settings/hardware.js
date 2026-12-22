/* ABOUT THIS FILE
   Hardware-style Settings controls.
*/

(() => {
  const AC = [["red", "Red", "#E5242C"], ["orange", "Orange", "#CF4F0B"], ["green", "Green", "#16794A"], ["teal", "Teal", "#0F766E"], ["navy", "Navy", "#1E3A8A"], ["violet", "Violet", "#6D28D9"], ["magenta", "Magenta", "#BE1F67"]];
  const SWEEP = 270, A0 = -135, ang = i => A0 + i * SWEEP / (AC.length - 1);
  const mem = window.__hw = window.__hw || {};
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  // whole-app crossfade (View Transitions where supported, instant otherwise)
  const fade = (fn, wait = 0) => { const go = () => { if (document.startViewTransition && !RM.matches) { try { document.documentElement.classList.add("acfade"); const vt = document.startViewTransition(fn); vt.finished.finally(() => document.documentElement.classList.remove("acfade")); return; } catch (e) {} } fn(); };
    if (wait && !RM.matches) setTimeout(go, wait); else go(); };
  const settle = (el, prop, from, to) => { el.style.transition = "none"; el.style.transform = from; void el.offsetWidth; el.style.transition = ""; requestAnimationFrame(() => el.style.transform = to); };
  function sw(row, attr, left, right, opts = {}) {
    const seg = row.querySelector(".seg2"); if (!seg) return; seg.classList.add("hwhide");
    const bl = seg.querySelector(`[${attr}="${left[0]}"]`), br = seg.querySelector(`[${attr}="${right[0]}"]`);
    const on = br.getAttribute("aria-pressed") === "true", locked = br.getAttribute("aria-disabled") === "true";
    const d = document.createElement("div"); d.className = "hsw" + (locked ? " locked" : "");
    d.innerHTML = `<span class="l${on ? "" : " on"}">${left[1]}</span><button type="button" role="switch" class="${opts.two ? "two" : ""}" aria-checked="${on}" aria-label="${row.firstElementChild.textContent}: ${on ? right[1] : left[1]}"><span class="k"></span></button><span class="l${on ? " on" : ""}">${locked ? '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>' : ""}${right[1]}</span>`;
    if (opts.two) d.querySelector("button").innerHTML += [left, right].map((x, i) => `<i class="${on === !!i ? "on" : ""}">${x[1]}</i>`).join(""); // both words inside the switch
    seg.after(d);
    const k = d.querySelector(".k"), was = mem[attr];
    if (was !== undefined && was !== on && !matchMedia("(prefers-reduced-motion: reduce)").matches) settle(k, "transform", was ? "translateX(var(--go))" : "translateX(0)", "");
    mem[attr] = on;
    d.querySelector("button").onclick = () => { const b = on ? bl : br; if (attr !== "data-theme-set") { b.click(); return; }
      // set the look directly after the switch has slid: another tap may have redrawn or closed Settings by then
      fade(() => { S().theme = (on ? left : right)[0]; Store.commit(); applyTheme(); Chrome.paint(); if (Chrome.sheetOpen()) Chrome.openSheet(); }, 240); };
  }
  function dial(row) {
    const seg = row.querySelector(".seg2"); if (!seg) return; seg.classList.add("hwhide");
    const cur = Math.max(0, AC.findIndex(a => a[0] === (S().accent || "red")));
    const d = document.createElement("div"); d.className = "hdial";
    const R = 66, C = 78;
    d.innerHTML = `<div class="face" role="radiogroup" aria-label="Accent color">${AC.map(([k, n, c], i) => { const a = ang(i) * Math.PI / 180; return `<button type="button" class="tick" role="radio" aria-checked="${i === cur}" aria-label="${n}" data-i="${i}" style="left:${(C + R * Math.sin(a)).toFixed(1)}px;top:${(C - R * Math.cos(a)).toFixed(1)}px;--c:${c}"><i></i></button>`; }).join("")}<div class="knob" aria-hidden="true"><span class="ind"></span></div></div><div class="read"><b>${AC[cur][1]}</b><small>${String(cur + 1).padStart(2, "0")} / ${String(AC.length).padStart(2, "0")}</small></div>`;
    seg.after(d);
    const ind = d.querySelector(".ind"), rd = d.querySelector(".read b"), rs = d.querySelector(".read small");
    const was = mem.dial; if (was !== undefined && was !== cur && !matchMedia("(prefers-reduced-motion: reduce)").matches) settle(ind, "transform", `rotate(${ang(was)}deg)`, `rotate(${ang(cur)}deg)`); else ind.style.transform = `rotate(${ang(cur)}deg)`;
    mem.dial = cur;
    const pick = i => { if (i === cur) return;
      ind.style.transform = `rotate(${ang(i)}deg)`; rd.textContent = AC[i][1]; rs.textContent = `${String(i + 1).padStart(2, "0")} / ${String(AC.length).padStart(2, "0")}`;
      d.querySelectorAll(".tick").forEach(t => t.setAttribute("aria-checked", String(+t.dataset.i === i))); mem.dial = i;
      try { SFX.p("ui.pick"); } catch (e) {}
      clearTimeout(mem.ft); mem.ft = setTimeout(() => fade(() => { S().accent = AC[i][0]; Store.commit(); applyTheme(); Chrome.paint(); if (Chrome.sheetOpen()) Chrome.openSheet(); }), 320); };
    d.querySelectorAll(".tick").forEach(t => t.onclick = () => pick(+t.dataset.i));
    // drag the knob: snaps to the nearest detent, picks on release; a plain tap steps to the next color
    const face = d.querySelector(".face"), knob = d.querySelector(".knob"); let drag = null;
    const at = e => { const r = face.getBoundingClientRect(), x = e.clientX - r.left - C, y = e.clientY - r.top - C; let a = Math.atan2(x, -y) * 180 / Math.PI; a = Math.max(A0, Math.min(A0 + SWEEP, a)); return Math.round((a - A0) / (SWEEP / (AC.length - 1))); };
    knob.style.pointerEvents = "auto";
    knob.addEventListener("pointerdown", e => { drag = { i: cur, moved: false, x: e.clientX, y: e.clientY }; knob.setPointerCapture(e.pointerId); d.classList.add("drag"); });
    knob.addEventListener("pointermove", e => { if (!drag) return; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true; if (!drag.moved) return; const i = at(e); if (i !== drag.i) { drag.i = i; ind.style.transform = `rotate(${ang(i)}deg)`; rd.textContent = AC[i][1]; rs.textContent = `${String(i + 1).padStart(2, "0")} / ${String(AC.length).padStart(2, "0")}`; try { SFX.p("ui.tab"); } catch (er) {} } });
    knob.addEventListener("pointerup", () => { if (!drag) return; d.classList.remove("drag"); const mv = drag.moved, i = mv ? drag.i : (cur + 1) % AC.length; drag = null; mem.dial = mv ? i : cur; if (mv && i === cur) { ind.style.transform = `rotate(${ang(cur)}deg)`; rd.textContent = AC[cur][1]; } pick(i); });
  }
  const o = Chrome.openSheet;
  Chrome.openSheet = function () { o.apply(this, arguments); const sh = document.getElementById("sheet");
    sh.querySelectorAll(".srow").forEach(row => {
      if (row.querySelector("[data-accent-set]")) dial(row);
      else if (row.querySelector("[data-theme-set]")) sw(row, "data-theme-set", ["light", "Light"], ["dark", "Dark"], { two: 1 });
      else if (row.querySelector("[data-snd-set]")) sw(row, "data-snd-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-hap-set]")) sw(row, "data-hap-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-voice-set]")) sw(row, "data-voice-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-rem-set]")) sw(row, "data-rem-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-skin-set]")) sw(row, "data-skin-set", ["lab", "Lab"], ["greek", "Greek"]);
    }); };
})();

