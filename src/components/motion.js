/* ABOUT THIS FILE
   Screen-change motion, build-in animation and score count-up.
*/
/* ---------- motion ---------- */
let wiping = false;
function go(hash, from) {
  if (reduced || wiping || location.hash.slice(1) === hash || !Element.prototype.animate) { location.hash = hash; return; }
  wiping = true;
  const EASE = "cubic-bezier(.2,.8,.2,1)", DUR = 560;
  const root = getComputedStyle(document.documentElement);
  const BG = root.getPropertyValue("--bg").trim() || "#F4F4F5", INK = root.getPropertyValue("--ink").trim() || "#111114", PANEL = root.getPropertyValue("--panel").trim() || "#fff";
  const TILE = "#16161A";
  const m = document.createElement("div"); m.className = "morph"; m.setAttribute("aria-hidden", "true");
  const lab = document.createElement("span"); lab.style.fontSize = "44px"; m.appendChild(lab); document.body.appendChild(m);
  const full = { left: "0px", top: "0px", width: innerWidth + "px", height: innerHeight + "px", borderRadius: "0px" };
  const box = (r, rad) => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: rad + "px" });
  // where the game title sits once the game screen is drawn (page is scrolled to the top on every screen change)
  const titleSpot = () => {
    const app = $("#app"), cs = getComputedStyle(app), hd = $(".top");
    const fs = Math.min(44, Math.max(28, innerWidth * 0.044));
    return { left: app.getBoundingClientRect().left + parseFloat(cs.paddingLeft) + 54, top: (hd ? hd.getBoundingClientRect().bottom + scrollY : 70) + 18 + (40 - fs * 0.95) / 2, fs };
  };
  const tileSpot = (el, r) => el.classList.contains("pk") ? { left: r.left + 11, top: r.bottom - 32, fs: Math.min(14, Math.max(11, innerWidth * 0.0115)), c: "#EDEDED" } : { left: r.left + 16, top: r.top + 16, fs: 16, c: INK };
  const labFrame = s => ({ transform: `translate(${s.left}px,${s.top}px) scale(${s.fs / 44})`, color: s.c || INK });
  const done = () => { m.remove(); wiping = false; };
  SFX.p(hash ? "ui.open" : "ui.close");
  if (hash) {
    // the real game screen is drawn right away and revealed through the tapped tile as it grows;
    // a frozen copy of the menu sits behind it, and the board builds itself inside the opening frame
    const g = gameById(hash); lab.textContent = g ? g.name : "";
    const r = from.getBoundingClientRect(), rad = parseFloat(getComputedStyle(from).borderTopLeftRadius) || 14, dk = from.classList.contains("pk");
    const t = titleSpot(), spot = tileSpot(from, r);
    const app = $("#app"), a = app.getBoundingClientRect();
    const ghost = document.createElement("div"); ghost.className = "ghost"; ghost.setAttribute("aria-hidden", "true");
    const copy = app.cloneNode(true); copy.removeAttribute("id"); copy.querySelectorAll("[id]").forEach(e => e.removeAttribute("id"));
    Object.assign(copy.style, { position: "absolute", left: a.left + "px", top: a.top + "px", width: a.width + "px", margin: "0" });
    ghost.appendChild(copy); document.documentElement.appendChild(ghost);
    m.remove(); document.documentElement.appendChild(m);
    Object.assign(m.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: rad + "px", background: dk ? TILE : PANEL, pointerEvents: "none" });
    location.hash = hash; App.route(); App.skip = hash;
    document.documentElement.classList.add("opening");
    const H = Math.max(document.body.scrollHeight, innerHeight), W = innerWidth;
    const clip0 = `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round ${rad}px)`;
    const body = document.body;
    const grow = body.animate([{ clipPath: clip0 }, { clipPath: `inset(0px 0px 0px 0px round 0px)` }], { duration: DUR + 80, easing: EASE });
    m.animate([{ ...box(r, rad), opacity: 1 }, { offset: 0.45, opacity: 0 }, { ...full, opacity: 0 }], { duration: DUR + 80, easing: EASE, fill: "forwards" });
    lab.animate([{ ...labFrame(spot), opacity: 1 }, { offset: 0.85, opacity: 1 }, { ...labFrame({ ...t, c: INK }), opacity: 0 }], { duration: DUR + 80, easing: EASE, fill: "forwards" });
    buildIn($("#stage"));
    grow.finished.then(() => { ghost.remove(); m.remove(); document.documentElement.classList.remove("opening"); wiping = false; });
  } else {
    // shrink the game screen back down into the tile or card it came from
    const id = App.current ? App.current.id : null; lab.textContent = App.current ? App.current.name : "";
    const t = titleSpot(); t.top -= scrollY;
    Object.assign(m.style, { left: "0px", top: "0px", width: innerWidth + "px", height: innerHeight + "px", background: BG });
    Object.assign(lab.style, labFrame({ ...t, c: INK }));
    window.addEventListener("hashchange", () => requestAnimationFrame(() => {
      const tgt = id && ($(`.pk[data-g="${id}"]`) || $(`.card[data-g="${id}"]`) || $(`.grow[data-g="${id}"]`));
      const r = tgt && tgt.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > innerHeight) { m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "forwards" }).finished.then(done); return; }
      const dk = tgt.classList.contains("pk"), rad = dk ? 14 : 14;
      tgt.style.animation = "none"; tgt.style.visibility = "hidden";
      m.animate([{ ...full, backgroundColor: BG }, { offset: 0.35, backgroundColor: BG }, { ...box(r, rad), backgroundColor: dk ? TILE : PANEL }], { duration: DUR - 60, easing: EASE, fill: "forwards" });
      lab.animate([labFrame({ ...t, c: INK }), labFrame(tileSpot(tgt, r))], { duration: DUR - 60, easing: EASE, fill: "forwards" })
        .finished.then(() => { tgt.style.visibility = ""; m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished.then(done); });
    }), { once: true });
    location.hash = "";
  }
}
function buildIn(stage, base = 0.22) {
  if (!stage || reduced) return;
  const sel = ".board,.sd,.crowns,.trail .cells,.pgrid,.pairs,.sch,.mx,.opts,.pad,.inkbtns,.tiles,.seq,.row,.todo";
  const touched = [];
  stage.querySelectorAll(sel).forEach(box => {
    const kids = Array.from(box.children); if (!kids.length) return;
    const gt = getComputedStyle(box).gridTemplateColumns; let cols = gt && gt !== "none" ? gt.trim().split(/\s+/).length : kids.length;
    if (!cols || cols > kids.length) cols = kids.length;
    const rows = Math.ceil(kids.length / cols), step = Math.min(0.06, 0.45 / (cols + rows - 1));
    kids.forEach((k, i) => { const d = base + ((i % cols) + Math.floor(i / cols)) * step; k.style.animation = `cellin .45s ${d.toFixed(3)}s cubic-bezier(.2,.8,.2,1) backwards`; touched.push(k); });
  });
  stage.querySelectorAll(".pc").forEach((p, i) => { p.style.animation = `drop .5s ${(base + 0.55 + i * 0.035).toFixed(3)}s cubic-bezier(.3,1.4,.5,1) backwards`; touched.push(p); });
  setTimeout(() => touched.forEach(k => { if (k.isConnected) k.style.animation = ""; }), 2200);
}
function countUp(el, score, fmt) {
  if (!el || reduced || typeof score !== "number" || !isFinite(score) || score === 0) return;
  const dec = Number.isInteger(score) ? 0 : 1, t0 = performance.now(), dur = 900;
  const step = now => { if (!el.isConnected) return; const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(p < 1 ? +(score * e).toFixed(dec) : score); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function enter() { const a = $("#app"); a.classList.remove("view-in"); void a.offsetWidth; a.classList.add("view-in"); }
function decode(el) {
  if (!el || reduced) return; const final = el.textContent, glyphs = "01<>/\\#$%&*+=?ABCDEFXZ";
  let f = 0; const total = 14;
  const tick = () => { f++; el.textContent = [...final].map((ch, i) => ch === " " || i < (f / total) * final.length ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]).join(""); if (f < total) requestAnimationFrame(tick); else el.textContent = final; };
  requestAnimationFrame(tick);
}
function tilt() {
  if (reduced || !matchMedia("(hover: hover)").matches) return;
  let cur = null;
  document.addEventListener("pointermove", e => {
    const el = e.target.closest ? e.target.closest(".pk") : null;
    if (cur && cur !== el) { cur.style.removeProperty("--rx"); cur.style.removeProperty("--ry"); }
    cur = el; if (!el) return;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg"); el.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
    el.style.setProperty("--mx", (px * 100).toFixed(1) + "%"); el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
  }, { passive: true });
}


