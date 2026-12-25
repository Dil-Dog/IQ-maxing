/* ABOUT THIS FILE
   Series: the padlock. The question stands inside the shackle, the series is written on the body, your answer turns on the roller.
   seriesLock() draws it and moves it; series.js decides what it shows. The shackle is a bent steel tube: many thin lines side by side, each with the
   color of --bow at its place (outer edge first), drawn to the size there is. The numbers keep one letter and one size;
   only a long row is smaller. Looks: themes/lab/screens/series-lock.css; Greek: themes/greek/play-lock.css.
*/
const SLK_KEY = `<form id="ef" class="kform slk-form" autocomplete="off"><input class="ans" id="ea" inputmode="numeric" aria-label="Next number"><div class="kpad" id="ekp"></div><div class="row"><button class="btn pri">Check</button><button type="button" class="btn" id="eh">Hint</button></div></form>`;
const SLK_HTML = `<div class="slock"><div class="slk-bow"><svg aria-hidden="true"></svg><div class="say" id="ee" aria-live="polite"></div></div>
  <div class="slk-body"><i class="slk-seat"></i><i class="slk-seat r"></i><div class="slk-nums" id="eq"></div><div class="slk-roll"><i class="slk-grip"><i></i></i><div class="slk-win"></div><i class="slk-grip"><i></i></i></div>${SLK_KEY}</div></div>`;
const slkNum = x => String(x).replace("-", "−");
// "#111 0,#fff .4,..." read as a color for any place between 0 and 1
function slkRamp(text) {
  const at = text.split(",").map(s => { const [c, p] = s.trim().split(" "); return { p: +p, c: [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) }; });
  return t => { const k = Math.max(1, at.findIndex(s => s.p >= t)), a = at[k - 1], b = at[k], f = Math.min(1, Math.max(0, (t - a.p) / (b.p - a.p || 1))); return `rgb(${a.c.map((v, i) => Math.round(v + (b.c[i] - v) * f))})`; };
}
// the shackle in a space of w by h; the left leg goes deep into the body, the right one ends just under its edge
function slkBow(lock) {
  const zone = $(".slk-bow", lock), svg = $("svg", zone), w = zone.clientWidth, all = zone.clientHeight, h = Math.min(all, 180), top = all - h, bow = getComputedStyle(lock).getPropertyValue("--bow"); if (!w || !all || !bow.trim()) return; // opened by its address, the look may not be there yet: fit runs again
  const low = h < 84, sw = low ? Math.max(14, h * .26) : Math.min(34, h * .25), up = low ? 9 : Math.min(26, h * .19), s = sw / 2, x = low ? 22 : 26, foot = h + (low ? 5 : 10);
  const l = x + s, r = w - x - s, y = up + 4 + s, R = Math.min(low ? 30 : 78, h - y - 4), deep = h + 44, color = slkRamp(bow);
  let tube = "";
  for (let d = s - .5; d > -s; d -= 1) tube += `<path d="M${l - d} ${deep}V${y + R}A${R + d} ${R + d} 0 0 1 ${l + R} ${y - d}H${r - R}A${R + d} ${R + d} 0 0 1 ${r + d} ${y + R}V${foot}" stroke="${color((s - d) / sw)}"/>`;
  const e = foot, a = r - s - .8, b = r + s + .8, c = low ? 3 : 5, n = low ? 2.5 : 4; // the free end: round, with the notch the bolt holds
  svg.setAttribute("viewBox", `0 0 ${w} ${h + 40}`); svg.style.height = h + 40 + "px"; svg.style.top = top + "px";
  svg.innerHTML = `<defs><clipPath id="slkc"><path d="M-9 -60H${w + 9}V${e - c}H${b}Q${b} ${e} ${b - c} ${e}H${a + c}Q${a} ${e} ${a} ${e - c}V${e - c - 1}q${n} 0 ${n} -${n}t-${n} -${n}V${y + R}H${a - 9}V${deep}H-9Z"/></clipPath><linearGradient id="slkg" x2="0" y2="1"><stop stop-opacity="0"/><stop offset="1" stop-opacity=".34"/></linearGradient></defs>
    <g class="slk-arm"><g clip-path="url(#slkc)"><g fill="none" stroke-width="1.7">${tube}</g>${[l - s, a].map(v => `<rect x="${v - 1}" y="${h - 11}" width="${sw + 2}" height="${low ? 17 : 22}" fill="url(#slkg)"/>`).join("")}<rect x="${l - s - 1}" y="${h + (low ? 6 : 11)}" width="${sw + 2}" height="50" opacity=".34"/></g></g>`;
  // open, the free leg also swings up round the other one, as far as there is room over the lock
  const turnUp = Math.min(30, 4 + top * .8); lock.style.setProperty("--tilt", -Math.asin(turnUp / (r - l)) * 180 / Math.PI + "deg"); lock.style.setProperty("--slo", `${l}px ${h}px`);
  lock.style.setProperty("--stop", top + "px"); lock.style.setProperty("--slx", x + "px"); lock.style.setProperty("--slw", sw + "px"); lock.style.setProperty("--sup", -up + "px");
}
// one cut of the letter (--wd) in every question; only a text too long for its room gets smaller (--k), all of it together
function slkFit(el, room) {
  el.style.setProperty("--k", 1); const w = el.scrollWidth;
  if (w > room) el.style.setProperty("--k", Math.floor(room / w * 1000) / 1000);
}
function seriesLock(stage) {
  const lock = $(".slock", stage), row = $(".slk-nums", lock), win = $(".slk-win", lock), arm = () => $(".slk-arm", lock);
  // the row fills the lock from side to side: a column for every number and an empty one at its end, whose arrow leads down into the window.
  // The columns are equal while the numbers let them; all numbers share one size.
  // A long row first gives up air (gaps, the empty column) and width of the letters, and only then size, so the numbers of all questions stay about as large
  const fitRow = () => {
    const r = $(".slk-row", row); if (!r) return; r.style.setProperty("--k", 1); const us = $$("u", r), size = tight => { r.classList.toggle("dense", tight); return (r.clientWidth - us.length * (tight ? 11 : 14) - (tight ? 26 : 44)) / us.reduce((w, u) => w + u.offsetWidth, 0); };
    let k = size(false); if (k < 1) k = size(true);
    r.style.setProperty("--k", Math.min(1.2, Math.floor(k * 25) / 25)); $$(".hop", r).forEach(arc);
  };
  const mid = e => { const b = e.getBoundingClientRect(); return b.left + b.width / 2; };
  // a step told: an arc from the middle of one number to the middle of the next, with what was done in a gap at its top. The last one ends over the empty
  // place, and its far side runs on down into the window, where the answer stands; until it is told only that arrow is there
  function arc(el) {
    const n = el.parentNode, last = n.className === "slk-slot", svg = $(".slk-arc", n), path = svg.firstElementChild, x = n.getBoundingClientRect().left, b = mid(last ? n : $("u", n)) - x - (last ? 0 : 5);
    const foot = last ? win.getBoundingClientRect().top - n.getBoundingClientRect().top : 0; if (last) path.nextElementSibling.setAttribute("d", `M${b - 6} ${foot - 9}L${b} ${foot - 2}L${b + 6} ${foot - 9}`);
    if (!el.textContent) { if (last) { path.setAttribute("d", `M${b} 3V${foot - 3}`); path.removeAttribute("stroke-dasharray"); } return; }
    const a = mid($("u", n.previousElementSibling)) - x + 5, w = b - a, m = (a + b) / 2, h = parseFloat(getComputedStyle(el).fontSize) * 1.05, half = `M${a} -5C${a + w * .12} ${-h * 1.12} ${a + w * .3} ${-h - 1} ${m} ${-h}`, gap = el.offsetWidth + 8;
    el.style.left = m + "px"; path.setAttribute("d", half); const leg = path.getTotalLength() - gap / 2;
    path.setAttribute("d", half + (last ? `C${m + w * .3} ${-h} ${b} ${-h * 1.05} ${b} ${-h * .2}V${foot - 3}` : `S${b - w * .12} ${-h * 1.12} ${b} -5`));
    // no room for a leg beside a wide label: the arc is left out, only the arrow of the last one stays
    if (leg >= 5) { path.setAttribute("stroke-dasharray", last ? `${leg} ${gap} 999` : `${leg} ${gap} ${leg} 99`); svg.style.display = ""; }
    else if (last) path.setAttribute("d", `M${b} 3V${foot - 3}`), path.removeAttribute("stroke-dasharray"); else svg.style.display = "none";
  }
  const fitFace = () => { const f = win.lastElementChild; if (!f) return; const w = $(".was", f); slkFit($("span", f), win.clientWidth - 32 - (w ? 2 * w.offsetWidth + 16 : 0)) /* the answer stays in the middle */; };
  const fit = () => { if (!lock.isConnected) { off(); return; } slkBow(lock); fitRow(); fitFace(); };
  const face = (text, cls, was = "") => { const f = document.createElement("div"); f.className = "slk-face " + cls; f.innerHTML = `${was ? `<s class="was" style="--wl:${Math.max(3, was.length)}">${was}</s>` : ""}<span><u>${text}</u>${cls === "typed" ? '<i class="car"></i>' : cls === "bad" ? '<i class="slk-cut"></i>' : ""}</span>`; return f; };
  // the roller turns: the new face comes up from below, the old one goes over the top, the grips turn with it
  function turn(f) {
    const old = win.lastElementChild; win.appendChild(f); fitFace(); if (!old) return;
    const o = { duration: 260, easing: "cubic-bezier(.25,.9,.35,1)" }, gone = () => { while (win.children.length > 1) win.firstElementChild.remove(); };
    if (!FX.a(f, [{ transform: "translateY(100%)" }, { transform: "none" }], o)) { gone(); return; }
    old.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], Object.assign({ fill: "forwards" }, o)).finished.then(gone, gone);
    $$(".slk-grip>i", lock).forEach(g => FX.a(g, [{ transform: "translateY(0)" }, { transform: "translateY(-25%)" }], o));
  }
  // the space for the shackle also grows when the size switch folds away after the first answer
  const again = () => requestAnimationFrame(fit), sees = new ResizeObserver(again), off = () => sees.disconnect();
  sees.observe($(".slk-bow", lock)); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
  return {
    fit,
    deal(shown) {
      const wasOpen = lock.classList.contains("open"); lock.classList.remove("open", "shut");
      row.innerHTML = `<div class="slk-row">${shown.map((x, i) => `<span class="n" style="--i:${i}">${i ? '<svg class="slk-arc" aria-hidden="true"><path/></svg><em class="hop"></em>' : ""}<u>${slkNum(x)}</u></span>`).join("")}<span class="slk-slot"><svg class="slk-arc slk-lead" aria-hidden="true"><path/><path class="tip"/></svg><em class="hop last"></em></span></div>`;
      fit(); if (wasOpen) FX.a(arm(), [{ transform: "translateY(var(--sup)) rotate(var(--tilt))" }, { transform: "translateY(2px)", offset: .75 }, { transform: "none" }], { duration: 200, easing: "ease-in" });
      turn(face("?", "ask"));
    },
    typed(v) { win.replaceChildren(v ? face(v, "typed") : face("?", "ask")); fitFace(); },
    // what was done to each number, on an arc over the gap; the last arc goes on down to the roller, for it leads to the answer
    hop(k, text, color, last) {
      const el = last ? $(".hop.last", row) : $$(".hop", row)[k]; if (!el) return; const line = $(".slk-arc", el.parentNode);
      el.textContent = text; el.classList.toggle("tight", text.length > 3); el.classList.toggle("tiny", text.length > 4); [el, line].forEach(e => { e.classList.add("told"); e.classList.toggle("ok", color === "ok"); }); arc(el);
      FX.a(line, [{ transform: last ? "translateY(-6px)" : "scaleX(.2)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 160 });
      FX.a(el, [{ transform: "translate(var(--hx),6px)", opacity: 0 }, { transform: "translate(var(--hx),0)", opacity: 1 }], { duration: 160 });
    },
    split() { $$(".n", row).forEach((el, i) => el.classList.add(i % 2 ? "gb" : "ga")); },
    // the two numbers the answer is made from
    pair() { $$(".n", row).slice(-2).forEach(el => el.classList.add("ga")); $$(".hop:not(.last)", row).forEach(el => { el.textContent = ""; $(".slk-arc", el.parentNode).style.display = "none"; }); },
    pop(k) { const el = $$(".n u", row)[k]; if (el) FX.pop(el, 1.08, 220); },
    open(ans) {
      turn(face(slkNum(ans), "ok")); lock.classList.add("open");
      const at = (up, turn) => ({ transform: `translateY(calc(var(--sup)*${up})) rotate(calc(var(--tilt)*${turn}))` }); // it jumps out, then swings open
      FX.a(arm(), [at(0, 0), { ...at(1.1, .1), offset: .35 }, { ...at(1, 1.15), offset: .75 }, at(1, 1)], { duration: 360, easing: "ease-out" });
    },
    // wrong: what you typed is struck through in red at once, and the shackle gives one short tug and stays shut
    refuse(v) {
      win.replaceChildren(face(slkNum(v), "bad")); fitFace(); FX.a($(".slk-cut", win), [{ transform: "rotate(-14deg) scaleX(.4)" }, { transform: "rotate(-14deg)" }], { duration: 80 }); lock.classList.add("shut");
      FX.a(arm(), [{ transform: "none" }, { transform: "translateY(-7px)", offset: .3 }, { transform: "translateY(1.5px)", offset: .65 }, { transform: "none" }], { duration: 220, easing: "ease-out" });
    },
    // then the roller turns to the answer, and what you typed stands small on its left, as in Quick Math
    show(ans, was) { turn(face(slkNum(ans), "rvl", slkNum(was))); },
    get face() { return win; }
  };
}
