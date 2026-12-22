/* ABOUT THIS FILE
   Chrome: header, tab bar and Settings sheet around every screen.
*/
const Chrome = {
  els: null,
  init() {
    const mk = (tag, id, attrs = {}) => { const e = document.createElement(tag); e.id = id; Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); document.documentElement.appendChild(e); return e; };
    this.els = { tab: mk("nav", "tabbar", { "aria-label": "Main" }), side: mk("aside", "side", { "aria-label": "Main" }), stat: mk("aside", "statp", { "aria-label": "Today's status" }), sheet: mk("div", "sheet", { hidden: "", role: "dialog", "aria-modal": "true", "aria-label": "Settings" }), mini: mk("div", "minibar", { "data-tab": "progress", role: "button", tabindex: "0", "aria-label": "Open progress" }) };
    const handler = e => {
      if (e.target.closest("[data-close]")) { this.closeSheet(); return; }
      const ac = e.target.closest("[data-accent-set]"); if (ac) { S().accent = ac.dataset.accentSet; Store.commit(); applyTheme(); this.paint(); this.openSheet(); return; }
      const th = e.target.closest("[data-theme-set]"); if (th) { S().theme = th.dataset.themeSet; Store.commit(); applyTheme(); this.paint(); this.openSheet(); return; }
      const sn = e.target.closest("[data-snd-set]"); if (sn) { S().muted = sn.dataset.sndSet === "off"; Store.commit(); Sound.paint(); if (!S().muted) Sound.play("good"); this.paint(); this.openSheet(); return; }
      const vs = e.target.closest("[data-voice-set]"); if (vs) { Voice.set(vs.dataset.voiceSet === "on"); this.paint(); this.openSheet(); return; }
      const hp = e.target.closest("[data-hap-set]"); if (hp) { S().haptics = hp.dataset.hapSet === "on"; Store.commit(); this.paint(); this.openSheet(); return; }
      if (e.target.closest("[data-settings]")) { this.openSheet(); return; }
      const t = e.target.closest("[data-tab]"); if (t) { const h = t.dataset.tab; pendingCat = null; if (location.hash.slice(1) === h) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); else location.hash = h; return; }
      const g = e.target.closest("[data-g]"); if (g) { go(g.dataset.g, g); return; }
      const c = e.target.closest("[data-cat]"); if (c) { location.hash = "skill-" + c.dataset.cat; return; }
      if (navClick(e)) this.paint();
    };
    Object.values(this.els).forEach(el => el.addEventListener("click", handler));
    document.addEventListener("keydown", e => {
      if (this.els.sheet.hidden || document.querySelector(".rstask")) return; // the erase card has its own keys
      if (e.key === "Escape") this.closeSheet();
      if (e.key !== "Tab") return; // the keyboard stays inside Settings while it is open
      const f = $$("button,input,textarea,a[href]", this.els.sheet).filter(x => !x.disabled && x.offsetParent !== null), i = f.indexOf(document.activeElement); if (!f.length) return;
      if (i < 0 || (e.shiftKey ? i === 0 : i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    });
    let tick = false;
    window.addEventListener("scroll", () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; const h = document.getElementById("h2inst"); document.documentElement.classList.toggle("mini", scrollY > 56); }); }, { passive: true });
  },
  openSheet() {
    const first = this.els.sheet.hidden, nm = x => (x.getAttribute("aria-label") || "").split(":")[0]; if (first) this.opener = document.activeElement;
    const was = !first && this.els.sheet.contains(document.activeElement) ? nm(document.activeElement) : ""; // the control just used
    // opening it, or drawing it again after a setting changed, leaves the keyboard inside it
    setTimeout(() => { const d = this.els.sheet.querySelector(".donek,.done"), at = document.activeElement; if (d && (first || !at || at === document.body)) ((was && $$("button,input", this.els.sheet).find(x => x.offsetParent && nm(x) === was)) || d).focus({ preventScroll: true }); }, 0);
    const t = themeNow(), on = Sound.on(), hap = S().haptics === false ? "off" : "on", vc = S().voiceOff ? "off" : "on";
    const b = (attr, v, cur, label) => `<button ${attr}="${v}" aria-pressed="${v === cur}">${label}</button>`;
    this.els.sheet.innerHTML = `<div class="shbg" data-close></div><div class="shp"><span class="grab"></span><h3>Settings</h3>
      <div class="srow"><span>Color</span><div class="seg2">${[["red", "Red", "#E5242C"], ["navy", "Navy", "#1E3A8A"], ["violet", "Violet", "#6D28D9"]].map(([k, n, c]) => `<button data-accent-set="${k}" aria-pressed="${(S().accent || "red") === k}"><i style="background:${c}"></i>${n}</button>`).join("")}</div></div>
      <div class="srow"><span>Appearance</span><div class="seg2">${b("data-theme-set", "light", t, "Light")}${b("data-theme-set", "dark", t, "Dark")}</div></div>
      <div class="srow"><span>Sound</span><div class="seg2">${b("data-snd-set", "on", on ? "on" : "off", "On")}${b("data-snd-set", "off", on ? "on" : "off", "Off")}</div></div>
      <div class="srow"><span>Haptics</span><div class="seg2">${b("data-hap-set", "on", hap, "On")}${b("data-hap-set", "off", hap, "Off")}</div></div>
      <div class="srow"><span>Coach voice</span><div class="seg2">${b("data-voice-set", "on", vc, "On")}${b("data-voice-set", "off", vc, "Off")}</div></div>
      <div class="srow"><span>Progress</span><small id="sprog">${progNote()}</small></div>
      <button class="done" data-close>Done</button></div>`;
    this.els.sheet.hidden = false;
  },
  // open, and not already rolling shut (Greek takes a moment to close)
  sheetOpen() { return !this.els.sheet.hidden && !this.els.sheet.classList.contains("closing"); },
  closeSheet() { delete this.els.sheet.dataset.updating; this.els.sheet.hidden = true; this.els.sheet.innerHTML = ""; const o = this.opener; this.opener = null; if (o && o.isConnected && o !== document.body) o.focus({ preventScroll: true }); },
  paint() {
    if (!this.els) return;
    const scr = document.documentElement.dataset.scr, { picks, doneN, frac, next } = dayInfo();
    const hs = location.hash.slice(1), cur = App.current ? App.current.cat : hs.startsWith("skill-") ? hs.slice(6) : null;
    const tb = (h, ico, label, on) => `<button data-tab="${h}" class="${on ? "on" : ""}" aria-label="${label}"${on ? ' aria-current="page"' : ""}>${LICO[ico]}${label}</button>`;
    this.els.tab.innerHTML = tb("", "home", "Today", scr === "home") + tb("games", "grid", "Games", scr === "games")
      + `<button class="startk" data-g="${next.id}" aria-label="Start ${next.name}"><b>START</b></button>`
      + tb("progress", "chart", "Progress", scr === "prog") + `<button data-settings="1" aria-label="Settings">${LICO.gear}Settings</button>`;
    const it = (attrs, ico, label, on, em = "") => `<button class="it${on ? " on" : ""}" ${attrs}>${ico}${label}${em ? `<em>${em}</em>` : ""}</button>`;
    this.els.side.innerHTML = `<a class="brand" href="#" data-tab="" aria-label="IQ Maxing home"><span class="mk">IQ</span><span class="bn">IQ Maxing</span></a>`
      + it('data-tab=""', LICO.home, "Today", scr === "home", `${doneN}/${picks.length}`) + it('data-tab="games"', LICO.grid, "All games", scr === "games" && !cur, GAMES.length) + it('data-tab="progress"', LICO.chart, "Progress", scr === "prog")
      + `<span class="grp">Skills</span>` + CATS.map(c => it(`data-cat="${c.k}"`, catIco(c.k), c.name, cur === c.k, GAMES.filter(g => g.cat === c.k).length)).join("")
      + `<div class="sbot"><button class="tgl" data-snd="1" aria-label="${Sound.on() ? "Mute sound" : "Turn sound on"}">${Sound.on() ? LICO.sndOn : LICO.sndOff}</button><button class="tgl" data-tgl="1" aria-label="${themeNow() === "dark" ? "Switch to light mode" : "Switch to dark mode"}">${themeNow() === "dark" ? SUN : MOON}</button><button class="tgl" data-settings="1" aria-label="Settings">${GEAR}</button><span class="chip">Days played <b>${daysPlayed()}</b></span></div>`;
    const date = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    this.els.stat.innerHTML = `<span class="eyebrow">Status · ${date}</span>${ringGlobe(frac, 200)}<div class="readout"><b>SKILL READOUT · 7 DAYS</b><div class="bars">${CATS.map(c => { const n = weekPlays(id => (gameById(id) || {}).cat === c.k); return `<span>${c.name}</span><i style="--w:${Math.min(100, n / 7 * 100)}%"></i><em>${n}/7</em>`; }).join("")}</div></div><div class="three"><div class="stat"><b>${daysPlayed()}</b><span>days played</span></div><div class="stat"><b>${weekPlays(() => true)}</b><span>this week</span></div><div class="stat"><b>${Math.round(S().chess.rating).toLocaleString()}</b><span>puzzles</span></div></div><button class="btnC" data-g="${next.id}">${doneN === picks.length ? "PLAY AGAIN" : "START NEXT"} <i aria-hidden="true"><svg class='arw' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 17 17 7M9 7h8v8'/></svg></i></button>`;
    this.els.mini.innerHTML = `${ringGlobe(frac, 34)}<b>${doneN}/${picks.length}<small>today</small></b>${miniMeters()}`;
  }
};
