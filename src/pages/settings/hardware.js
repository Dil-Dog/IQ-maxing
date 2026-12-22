/* ABOUT THIS FILE
   Settings controls: the slide switches and the row of accent colors.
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
  // the seven colors in a row: tap one and the whole app fades to it
  function swatches(row) {
    const seg = row.querySelector(".seg2"); if (!seg) return; seg.classList.add("hwhide");
    const cur = Math.max(0, AC.findIndex(a => a[0] === (S().accent || "red")));
    const d = document.createElement("div"); d.className = "swts"; d.dataset.name = AC[cur][1]; d.setAttribute("role", "radiogroup"); d.setAttribute("aria-label", "Accent color");
    d.innerHTML = AC.map(([k, n, c], i) => `<button type="button" role="radio" aria-checked="${i === cur}" aria-label="${n}" style="--c:${c}"><i></i></button>`).join("");
    seg.after(d);
    d.querySelectorAll("button").forEach((b, i) => b.onclick = () => { if (b.getAttribute("aria-checked") === "true") return;
      d.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", String(x === b)));
      const nm = document.querySelector("#sheet .cname"); if (nm) nm.textContent = AC[i][1];
      try { SFX.p("ui.pick"); } catch (e) {}
      clearTimeout(mem.ft); mem.ft = setTimeout(() => fade(() => { S().accent = AC[i][0]; Store.commit(); applyTheme(); Chrome.paint(); if (Chrome.sheetOpen()) Chrome.openSheet(); }), 160); });
  }
  const o = Chrome.openSheet;
  Chrome.openSheet = function () { o.apply(this, arguments); const sh = document.getElementById("sheet");
    sh.querySelectorAll(".srow").forEach(row => {
      if (row.querySelector("[data-accent-set]")) swatches(row);
      else if (row.querySelector("[data-theme-set]")) sw(row, "data-theme-set", ["light", "Light"], ["dark", "Dark"], { two: 1 });
      else if (row.querySelector("[data-snd-set]")) sw(row, "data-snd-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-hap-set]")) sw(row, "data-hap-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-voice-set]")) sw(row, "data-voice-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-rem-set]")) sw(row, "data-rem-set", ["off", "Off"], ["on", "On"]);
      else if (row.querySelector("[data-skin-set]")) sw(row, "data-skin-set", ["lab", "Lab"], ["greek", "Greek"]);
    }); };
})();

