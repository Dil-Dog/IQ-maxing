/* ABOUT THIS FILE
   Settings controls: the slide switches and the seven-color accent dial.
*/

(() => {
  const AC = [["red", "Red", "#E5242C"], ["orange", "Orange", "#CF4F0B"], ["green", "Green", "#16794A"], ["teal", "Teal", "#0F766E"], ["navy", "Navy", "#1E3A8A"], ["violet", "Violet", "#6D28D9"], ["magenta", "Magenta", "#BE1F67"]];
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
  // the accent dial: seven colors evenly round a knob, red at the top. Tap a color, or turn the knob: it clicks to the nearest one and the whole app fades to it
  const STEP = 360 / AC.length, near = (i, a) => a + ((i * STEP - a) % 360 + 540) % 360 - 180; // the angle of color i that is the shortest turn away from a
  function dial(row) {
    const seg = row.querySelector(".seg2"); if (!seg) return; seg.classList.add("hwhide");
    const saved = () => Math.max(0, AC.findIndex(a => a[0] === (S().accent || "red")));
    let cur = saved(), drag = null, turn = cur * STEP;
    const d = document.createElement("div"); d.className = "hdial"; d.dataset.name = AC[cur][1]; d.setAttribute("role", "radiogroup"); d.setAttribute("aria-label", "Accent color");
    d.innerHTML = AC.map(([k, n, c], i) => { const a = i * STEP * Math.PI / 180; return `<button type="button" class="tick" role="radio" aria-checked="${i === cur}" aria-label="${n}" style="--x:${Math.sin(a).toFixed(4)};--y:${(-Math.cos(a)).toFixed(4)};--c:${c}"><i></i></button>`; }).join("") + `<div class="knob" aria-hidden="true"><span class="ind"></span></div>`;
    seg.after(d);
    const ind = d.querySelector(".ind"), knob = d.querySelector(".knob"), ticks = [...d.querySelectorAll(".tick")];
    // where the knob points, the lit color and its name beside the dial
    const show = i => { turn = near(i, turn); ind.style.transform = `rotate(${turn}deg)`; ticks.forEach((t, k) => t.setAttribute("aria-checked", String(k === i))); const b = document.querySelector("#sheet .cn b"); if (b) { b.textContent = AC[i][1]; b.style.color = i === saved() ? "" : AC[i][2]; b.closest(".fplate").style.setProperty("--dcol", i === saved() ? "var(--red)" : AC[i][2]); } };
    const was = mem.dial; if (was !== undefined && was !== cur && !RM.matches) settle(ind, "transform", `rotate(${near(was, turn)}deg)`, `rotate(${turn}deg)`); else ind.style.transform = `rotate(${turn}deg)`;
    mem.dial = cur;
    const pick = i => { show(i); cur = i; mem.dial = i; clearTimeout(mem.ft); if (i === saved()) return;
      try { SFX.p("ui.pick"); } catch (e) {}
      mem.ft = setTimeout(() => fade(() => { S().accent = AC[i][0]; Store.commit(); applyTheme(); Chrome.paint(); if (Chrome.sheetOpen()) Chrome.openSheet(); }), 320); };
    ticks.forEach((t, i) => t.onclick = () => pick(i));
    const at = e => { const r = knob.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI; return Math.round((a + 360) / STEP) % AC.length; };
    knob.onpointerdown = e => { clearTimeout(mem.ft); drag = { i: cur, moved: false, x: e.clientX, y: e.clientY }; try { knob.setPointerCapture(e.pointerId); } catch (er) {} d.classList.add("drag"); };
    knob.onpointermove = e => { if (!drag) return; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true; if (!drag.moved) return; const i = at(e); if (i !== drag.i) { drag.i = i; show(i); try { SFX.p("ui.tab"); } catch (er) {} } };
    // a plain tap on the knob steps to the next color
    knob.onpointerup = () => { if (!drag) return; const g = drag; drag = null; d.classList.remove("drag"); pick(g.moved ? g.i : (cur + 1) % AC.length); };
    knob.onpointercancel = () => { if (!drag) return; drag = null; d.classList.remove("drag"); pick(cur); };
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

