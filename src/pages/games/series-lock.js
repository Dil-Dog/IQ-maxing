/* ABOUT THIS FILE
   Series: the padlock. The question stands inside the shackle, the series is written on the body, your answer turns on the roller.
   seriesLock() draws it and moves it; series.js decides what it shows. The shackle is a bent steel tube: many thin lines side by side, each with the
   color of --bow at its place (outer edge first), drawn to the size there is. The numbers keep one letter and one size;
   only a long row is a little smaller. Looks: themes/lab/screens/series-lock.css; Greek: themes/greek/play-lock.css.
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
// one cut of the letter (--wd) in every question; only a text too long for its room gets smaller (--k), all of it together, and then with wider gaps (.long)
function slkFit(el, room) {
  el.style.setProperty("--k", 1); el.classList.remove("long"); if (el.scrollWidth > room) el.classList.add("long"); const w = el.scrollWidth;
  if (w > room) el.style.setProperty("--k", Math.floor(room / w * 1000) / 1000);
}
function seriesLock(stage) {
  const lock = $(".slock", stage), row = $(".slk-nums", lock), win = $(".slk-win", lock), arm = () => $(".slk-arm", lock);
  // the row stands in the middle, and always leaves a free lane at its right (LANE): there the last step goes down to the window. A long row moves left for it, or gets smaller
  const LANE = 32, fitRow = () => {
    const r = $(".slk-row", row); if (!r) return; r.style.transform = "none"; const B = $(".slk-body", lock).getBoundingClientRect(), end = win.getBoundingClientRect().right - LANE; slkFit(r, end - B.left - 14);
    const over = r.getBoundingClientRect().right - end; if (over > 0) r.style.transform = `translateX(${-over}px)`; $$(".hop:not(.last)", row).forEach(arc); if ($(".hop.last", row)) lead();
  };
  // a step told: an arc from the middle of one number to the middle of the next, with what was done in a gap at its top
  function arc(el) {
    const n = el.parentNode, was = $("u", n.previousElementSibling), svg = $(".slk-arc", n); if (!el.textContent || !was) return;
    const x = n.getBoundingClientRect().left, mid = e => { const b = e.getBoundingClientRect(); return b.left + b.width / 2 - x; }, a = mid(was) + 5, b = mid($("u", n)) - 5, w = b - a, h = parseFloat(getComputedStyle(el).fontSize) * 1.05, path = svg.firstElementChild;
    el.style.left = (a + b) / 2 + "px"; path.setAttribute("d", `M${a} -5C${a + w * .12} ${-h * 1.12} ${a + w * .3} ${-h - 1} ${(a + b) / 2} ${-h}S${b - w * .12} ${-h * 1.12} ${b} -5`);
    dash(el, svg, path, path.getTotalLength());
  }
  const dash = (el, svg, path, all) => { const gap = el.offsetWidth + 8, leg = Math.max(0, (all - gap) / 2); path.setAttribute("stroke-dasharray", `${leg} ${gap} ${leg} 99`); svg.style.display = leg < 7 ? "none" : ""; };
  // the last step is an arc like the others, over an empty place: its far side runs down the lane beside the last number and into the window, where the answer stands
  function lead(text, ok) {
    const n = $(".slk-row", row).lastElementChild; let svg = $(".slk-lead", n), el = $(".hop.last", n);
    if (!svg) { n.insertAdjacentHTML("beforeend", '<svg class="slk-arc slk-lead" aria-hidden="true"><path/><path class="tip"/></svg><em class="hop last"></em>'); svg = $(".slk-lead", n); el = $(".hop.last", n); }
    if (text) { el.textContent = text; el.classList.toggle("tight", text.length > 3); el.classList.toggle("tiny", text.length > 4); [el, svg].forEach(e => e.classList.toggle("ok", ok)); }
    const u = $("u", n).getBoundingClientRect(), W = win.getBoundingClientRect(), h = parseFloat(getComputedStyle(el).fontSize) * 1.05, foot = W.top - u.top - 1, w = el.offsetWidth;
    const a = u.width / 2 + 5, b = Math.min(Math.max(u.width + 21, a + 44), W.right - 11 - u.left), was = $(".hop:not(.last)", n), free = b - w / 2 - 9, near = was && was.textContent ? was.getBoundingClientRect().right + 7 - u.left + w / 2 : 0, over = near > free, mid = over ? near : Math.min((a + b) / 2, free), l = mid - w / 2 - 4, r = mid + w / 2 + 4, [path, tip] = svg.children;
    el.style.left = mid + "px"; // the label keeps left of the arrow's stem (over: no room for that beside the label before it, so it stands on the stem); there is a near side to the arc only where it has room
    path.setAttribute("d", (l - a > 5 ? `M${a} -5Q${a + 1} ${-h * .8} ${l} ${-h}` : "") + (over ? `M${b} ${-h * .25}V${foot - 2}` : `M${Math.min(r, b - 4)} ${-h}Q${b} ${-h} ${b} ${-h * .3}V${foot - 2}`));
    tip.setAttribute("d", `M${b - 6} ${foot - 8}L${b} ${foot - 1}L${b + 6} ${foot - 8}`); return el;
  }
  const fitFace = () => { const f = win.lastElementChild; if (!f) return; const side = Math.max(16, ...$$(".was", f).map(e => e.textContent ? e.offsetWidth + 24 : 0)); slkFit($("span", f), win.clientWidth - 2 * side); };
  const fit = () => { if (!lock.isConnected) { off(); return; } slkBow(lock); fitRow(); fitFace(); };
  const face = (text, cls, was = "") => { const f = document.createElement("div"); f.className = "slk-face " + cls; f.innerHTML = `${was ? `<s class="was">${was}</s>` : ""}<span><u>${text}</u>${cls === "typed" ? '<i class="car"></i>' : cls === "bad" ? '<i class="slk-cut"></i>' : ""}</span>`; return f; };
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
      row.innerHTML = `<div class="slk-row">${shown.map((x, i) => `<span class="n" style="--i:${i}">${i ? '<svg class="slk-arc" aria-hidden="true"><path/></svg><em class="hop"></em>' : ""}<u>${slkNum(x)}</u></span>`).join("")}</div>`;
      fit(); if (wasOpen) FX.a(arm(), [{ transform: "translateY(var(--sup)) rotate(var(--tilt))" }, { transform: "translateY(2px)", offset: .75 }, { transform: "none" }], { duration: 200, easing: "ease-in" });
      turn(face("?", "ask"));
    },
    typed(v) { win.replaceChildren(v ? face(v, "typed") : face("?", "ask")); fitFace(); },
    // what was done to each number, on an arc over the gap; the last arc goes on down to the roller, for it leads to the answer
    hop(k, text, color, last) {
      const el = last ? lead(text, color === "ok") : $$(".hop", row)[k]; if (!el) return;
      if (!last) { el.textContent = text; el.classList.toggle("tight", text.length > 3); el.classList.toggle("tiny", text.length > 4); el.classList.toggle("ok", color === "ok"); arc(el); }
      const line = $(last ? ".slk-lead" : ".slk-arc", el.parentNode); line.classList.toggle("ok", color === "ok"); FX.a(line, [{ transform: last ? "translateY(-6px)" : "scaleX(.2)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200 });
      FX.a(el, [{ transform: "translate(var(--hx),6px)", opacity: 0 }, { transform: "translate(var(--hx),0)", opacity: 1 }], { duration: 200 });
    },
    split() { $$(".n", row).forEach((el, i) => el.classList.add(i % 2 ? "gb" : "ga")); },
    pop(k) { const el = $$(".n u", row)[k]; if (el) FX.pop(el, 1.08, 220); },
    open(ans) {
      turn(face(slkNum(ans), "ok")); lock.classList.add("open");
      const at = (up, turn) => ({ transform: `translateY(calc(var(--sup)*${up})) rotate(calc(var(--tilt)*${turn}))` }); // it jumps out, then swings open
      FX.a(arm(), [at(0, 0), { ...at(1.1, .1), offset: .35 }, { ...at(1, 1.15), offset: .75 }, at(1, 1)], { duration: 360, easing: "ease-out" });
    },
    // wrong: what you typed is struck through in red at once, and the shackle gives one short tug and stays shut
    refuse(v) {
      win.replaceChildren(face(slkNum(v), "bad")); fitFace(); FX.a($(".slk-cut", win), [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 130 }); lock.classList.add("shut");
      FX.a(arm(), [{ transform: "none" }, { transform: "translateY(-7px)", offset: .3 }, { transform: "translateY(1.5px)", offset: .65 }, { transform: "none" }], { duration: 220, easing: "ease-out" });
    },
    // then the roller turns to the answer, and what you typed stands small beside it
    show(ans, was) { turn(face(slkNum(ans), "rvl", slkNum(was))); },
    get face() { return win; }
  };
}
