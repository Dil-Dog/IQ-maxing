/* ABOUT THIS FILE
   Pieces of the Today screen: day info, meters, manual card, tiles, hero, dice.
*/
/* ===== layout D (the only layout) ===== */
const LICO = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>`,
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>`,
  sndOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>`,
  sndOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 5M22 9l-5 5"/></svg>`,
};
function dayInfo() {
  const picks = dailyPicks(), doneN = picks.filter(g => playedToday(g.id)).length;
  return { picks, doneN, frac: doneN / picks.length, next: picks.find(g => !playedToday(g.id)) || picks[0] };
}
const ringGlobe = (frac, sz) => `<div class="rg" style="--sz:${sz}px" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="47" stroke="var(--track)" stroke-width="2.4"/><circle class="ring" cx="50" cy="50" r="47" stroke="var(--red)" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="${(frac * 295).toFixed(1)} 295" stroke-opacity="${frac ? 1 : 0}" transform="rotate(-90 50 50)"/></svg><div class="glass">${globeSvg(Math.round(frac * 6))}</div></div>`;
const miniMeters = () => `<div class="mm" aria-label="Rounds per skill in the last 7 days">${CATS.map(c => { const n = weekPlays(id => (gameById(id) || {}).cat === c.k); return `<div title="${c.name}"><span>${CODE_PFX[c.k] || c.name.slice(0, 2)}</span><i style="--w:${Math.min(100, n / 7 * 100)}%"></i><em>${n}</em></div>`; }).join("")}</div>`;
const meters = () => `<div class="mtr" aria-label="Rounds per skill in the last 7 days">${CATS.map(c => { const n = weekPlays(id => (gameById(id) || {}).cat === c.k); return `<div><span>${c.name}</span><i style="--w:${Math.min(100, n / 7 * 100)}%"></i><em>${n}/7</em></div>`; }).join("")}</div>`;
const megaHead = doneN => doneN === 6 ? `<span class="ln"><span>All six</span></span><span class="ln ind"><span>done</span></span>` : `<span class="ln"><span>Sharpen</span></span><span class="ln ind"><span>your mind</span></span>`;
const CODE_PFX = { logic: "LG", reasoning: "RS", verbal: "VB", spatial: "SP", memory: "MM", speed: "SD" };
function gcode(g) { const same = GAMES.filter(x => x.cat === g.cat); return `${CODE_PFX[g.cat] || "GM"}-${String(same.indexOf(g) + 1).padStart(2, "0")}`; }
function manual(g) {
  const c = catOf(g.cat), steps = g.how.split(/(?<=[.?!])\s+/).filter(Boolean).slice(0, 4);
  const m = g.modes ? (g.modes.find(x => x.k === modeOf(g)) || g.modes[0]).label : c.name;
  const big = gameIco(g.id, "bpico");
  return `<section class="manual" aria-label="How to play ${g.name}">
    <div class="mhead"><b>${gcode(g)} · Operating manual</b><span>Fig. 1</span></div>
    <div class="bp" aria-hidden="true">
      <div class="bpfig">${big}<i class="finger"></i><i class="tapring"></i></div>
      <span class="dimh"><em>${m}</em></span><span class="dimv"><em>${g.statLabel || c.name}</em></span>
      <span class="call c1">1</span>
    </div>
    <ol class="msteps">${steps.map((s, i) => `<li${i === 0 ? ' class="on"' : ""}>${s}</li>`).join("")}</ol>
  </section>`;
}
function aimDemo() {
  const fig = document.querySelector(".bpfig"), svg = fig && fig.querySelector("svg"); if (!svg) return;
  const red = [...svg.querySelectorAll("*")].filter(e => /var\(--red\)/.test((e.getAttribute("fill") || "") + (e.getAttribute("stroke") || "")));
  let x = 20, y = 20;
  if (red.length) { try { const b = red[red.length - 1].getBBox(); x = b.x + b.width / 2; y = b.y + b.height / 2; } catch (e) {} }
  fig.style.setProperty("--fx", (x / 40 * 100).toFixed(1) + "%"); fig.style.setProperty("--fy", (y / 40 * 100).toFixed(1) + "%");
  const bp = fig.parentElement, c1 = bp.querySelector(".c1");
  if (c1) { const px = fig.offsetLeft - fig.offsetWidth / 2 + x / 40 * fig.offsetWidth; c1.style.left = px.toFixed(0) + "px"; c1.style.setProperty("--lh", Math.max(0, fig.offsetTop + y / 40 * fig.offsetHeight - 30).toFixed(0) + "px"); }
  red.forEach(e => e.classList.add("bpred"));
}
function gaugeSvg(f) {
  f = Math.max(0, Math.min(1, isFinite(f) ? f : 0));
  const ticks = Array.from({ length: 31 }, (_, i) => { const a = (-135 + i * 9) * Math.PI / 180, r1 = i % 5 ? 50 : 46, r2 = 54;
    return `<line x1="${(60 + r1 * Math.sin(a)).toFixed(1)}" y1="${(60 - r1 * Math.cos(a)).toFixed(1)}" x2="${(60 + r2 * Math.sin(a)).toFixed(1)}" y2="${(60 - r2 * Math.cos(a)).toFixed(1)}" stroke-width="${i % 5 ? 1 : 1.6}"/>`; }).join("");
  return `<svg class="gauge" viewBox="0 0 120 120" aria-hidden="true"><g class="gt">${ticks}</g><g class="gp" style="--ga:${(-135 + f * 270).toFixed(1)}deg"><path d="M60 14 L65 3 L55 3 Z" fill="var(--red)" stroke="none"/></g></svg><span class="gpct mono">${Math.round(f * 100)}% of best</span>`;
}
function tileStat(g) {
  if (g.id === "mate") return `Rating ${Math.round(S().chess.rating)}`;
  const st = S().stats[statKey(g.id, modeOf(g))];
  return st && st.best != null ? `Best ${g.fmt(st.best)}` : "New";
}
/* v67: dice key on Today opens a random game after one tumble */
const DIE_PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHtml = () => `<span class="die">${[1, 6, 2, 5, 3, 4].map(n => `<i>${Array.from({ length: 9 }, (_, j) => DIE_PIPS[n].includes(j) ? `<u class="${n === 1 ? "r" : ""}" style="grid-area:${1 + Math.floor(j / 3)}/${1 + j % 3}"></u>` : "").join("")}</i>`).join("")}</span>`;
const tickHtml = () => { const row = GAMES.map((g, i) => gameIco(g.id, "gico" + (i % 7 === 3 ? " r" : ""))).join(""); return `<span class="btick" aria-hidden="true"><span>${row}${row}</span></span>`; };
document.addEventListener("click", e => {
  const key = e.target.closest("[data-dice]"); if (!key) return;
  e.stopPropagation(); e.preventDefault();
  const die = key.querySelector(".die"); if (!die || die.dataset.busy) return;
  const ends = [[0, 0], [0, 180], [0, -90], [0, 90], [-90, 0], [90, 0]], f = ends[Math.floor(Math.random() * 6)];
  const rx = 720 + f[0] - 24, ry = 360 + f[1] + 32;
  die.dataset.busy = 1; die.classList.add("roll"); die.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  try { Sound.play("tap"); } catch (er) {}
  const g = GAMES[Math.floor(Math.random() * GAMES.length)];
  setTimeout(() => go(g.id, key), reduced ? 0 : 1100);
}, true);


function progNote() { return Store.synced ? "Synced to your account." : Store.ro ? "Not saved to an account in this view. It can be lost when you close the app, so save a backup." : "Saved on this device."; }
function saveWarn() {
  if (!Store.ro || window.IQM_HOME) return "";
  return `<div class="swarn" role="note"><span><b>Progress isn't saved here.</b> This shared view can't save to your account, so scores and days played can reset when you close it.</span><button type="button" class="btn" data-savewarn>Save backup</button></div>`;
}
document.addEventListener("click", e => { if (e.target.closest("[data-savewarn]")) { Chrome.openSheet(); setTimeout(() => { const b = document.getElementById("bk"); if (b) b.scrollIntoView({ block: "center" }); }, 60); } });

// the Settings gear key (Today and Progress headers); any .hset opens Settings
const gearKey = () => `<button type="button" class="hset" aria-label="Settings" title="Settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M19.64 9.64 L22.41 10.00 L22.41 14.00 L19.64 14.36 L19.08 15.73 L20.78 17.94 L17.94 20.78 L15.73 19.08 L14.36 19.64 L14.00 22.41 L10.00 22.41 L9.64 19.64 L8.27 19.08 L6.06 20.78 L3.22 17.94 L4.92 15.73 L4.36 14.36 L1.59 14.00 L1.59 10.00 L4.36 9.64 L4.92 8.27 L3.22 6.06 L6.06 3.22 L8.27 4.92 L9.64 4.36 L10.00 1.59 L14.00 1.59 L14.36 4.36 L15.73 4.92 L17.94 3.22 L20.78 6.06 L19.08 8.27ZM15.3 12A3.3 3.3 0 1 0 8.7 12A3.3 3.3 0 1 0 15.3 12Z"/></svg></button>`;
function hero2() {
  const { picks, doneN, frac, next } = dayInfo();
  const nxId = doneN < picks.length ? next.id : null;
  const date = new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  const cta = doneN === picks.length ? "PLAY AGAIN" : doneN ? "CONTINUE" : "START TRAINING";
  const jd = window.__jd; window.__jd = null; window.__glNew = !!(jd && picks.some(p => p.id === jd) && playedToday(jd));
  if (window.__glNew) setTimeout(() => Sound.play("tap"), 650);
  const sk = daysPlayed();
  const inst = `<div class="bigst"><b>${sk}</b><span>day${sk === 1 ? "" : "s"}<br>played</span></div><div class="instr">${ringGlobe(frac, 128)}<div class="stat"><b>${doneN}/${picks.length}</b><span>games today</span></div><div class="stat"><b>${Math.round(S().chess.rating).toLocaleString()}</b><span>puzzle rating</span></div></div>`;
  window.__glNew = false
  return `<section class="h2x"><div class="h2head"><a class="brand" href="#" aria-label="IQ Maxing home"><span class="mk">IQ</span><span class="bn">Today</span></a><span class="hright"><span class="hdate mono">${new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>${gearKey()}</span></div>
    <div class="h2inst" id="h2inst">${inst}</div>
    <div class="h2main"><span class="eyebrow">001 / Today's workout · ${date}</span><h2 class="mega">${megaHead(doneN)}</h2>
      <div class="cta"><button class="btnC" data-g="${next.id}">${cta} <i aria-hidden="true"><svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></i></button><div class="stat"><b>${sk}</b><span>days played</span></div><div class="stat"><b>${Math.round(S().chess.rating).toLocaleString()}</b><span>puzzle rating</span></div><button class="stat seeprog" data-prog="1"><b><svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></b><span>your progress</span></button></div>
      ${meters()}
      <div class="h2sub"><h3>Today's six</h3><span>${doneN} of ${picks.length} done</span></div>
      <div class="picks">${picks.map(g => { const c = catOf(g.cat); const d = playedToday(g.id); const nx = g.id === nxId; return `<button class="pk${d ? " done" : ""}${nx ? " nx" : ""}" data-g="${g.id}" aria-label="${nx ? "Up next: " : ""}${g.name}, ${c.name}${d ? ", done today" : ""}">${gameIco(g.id, "gico ic")}${d ? `<span class="ok" aria-hidden="true">✓</span>` : ""}<span class="pcat">${nx ? "Up next · " : ""}${c.name}</span><b>${g.name}</b><span class="pst">${tileStat(g)}</span></button>`; }).join("")}</div>
      <div id="savewarn">${saveWarn()}</div>
      <div class="brx"><button class="browse" data-tab="games">${tickHtml()}<span class="bt"><b>Browse all ${GAMES.length} games</b><span>${CATS.length} skills</span></span><span class="ar" aria-hidden="true"><svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></span></button><button class="dkey" data-dice aria-label="Play a random game" title="Random game">${dieHtml()}<span class="dlab">Random</span></button></div>
    </div></section>`;
}
const catIco = k => ICON[k].replace(/stroke="#EDEDED"/g, 'stroke="currentColor"').replace("<svg ", '<svg class="cico" aria-hidden="true" ');
const gamesHead = () => `<section class="gtitle"><span class="eyebrow">${GAMES.length} games · ${CATS.length} skills</span><h2>All games</h2><div class="chips2">${CATS.map(c => `<button data-cat="${c.k}">${catIco(c.k)}${c.name}</button>`).join("")}</div></section>`;
