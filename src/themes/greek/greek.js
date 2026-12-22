/* ABOUT THIS FILE
   Greek theme: switching on and off, icons, reward sheet.
*/
/* Greek theme (Dylan 2026-11-29): the Trial 01 reward. Locked until S().trials.g1.done; Settings > Theme switches Lab/Greek
   (saved as S().skin); the Trials reward button opens a preview before it's won. Skin = CSS on html[data-skin="greek"]. */
(() => {
  const H = document.documentElement;
  const LOCK = `<svg viewBox="0 0 24 24" aria-hidden="true" width="13" height="13" style="vertical-align:-2px;margin-right:6px"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  const won = () => { try { const t = S().trials; return !!(t && t.g1 && t.g1.done); } catch (e) { return false; } };
  let preview = false;
  const REWARD = {{json-string assets/greek/reward.svg}};
  const bar = () => {
    let b = document.getElementById("gkbar");
    const show = preview && !(won() && S().skin === "greek");
    if (!show) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement("div"); b.id = "gkbar"; b.setAttribute("role", "status");
    b.innerHTML = `<span>Previewing the Greek theme</span><button type="button">End preview</button>`;
    b.querySelector("button").onclick = () => G.preview(false);
    document.body.appendChild(b);
  };
  const G = window.Greek = {
    won,
    on: () => preview || (won() && S().skin === "greek"),
    paint() { const was = H.dataset.skin; if (G.on()) H.dataset.skin = "greek"; else delete H.dataset.skin; bar(); if (was !== H.dataset.skin) try { Chrome.paint(); } catch (e) {} try { window.GreekRoman && GreekRoman(); window.GreekWear && GreekWear(); } catch (e) {} },
    set(v) { S().skin = v; Store.commit(); preview = false; G.paint(); },
    preview(v) { preview = v; G.paint(); },
    sheet() {
      const w = won(), on = w && S().skin === "greek", s = document.createElement("div"); s.className = "tsheet gksheet";
      s.innerHTML = `<div class="in" role="dialog" aria-label="Trial 01 reward"><span class="eb">Trial 01 · ${w ? "cleared" : "reward"}</span><h3>The Greek theme</h3><div class="gkrv" aria-hidden="true">${REWARD}</div>
        <p>${w ? "Ruins under a blue sky, stone chess pieces and an open-air theatre for the leaderboard. It's yours to keep. You can switch it any time in Settings under Theme."
               : "Ruins under a blue sky, stone chess pieces and an open-air theatre for the leaderboard. Clear Trial 01 to unlock it."}</p>
        <div class="btns${w ? "" : " one"}"><button class="x">${w ? "Not now" : "Close"}</button>${w ? `<button class="pri go">${on ? "Turn it off" : "Turn it on"}</button>` : ""}</div></div>`;
      document.body.appendChild(s); (s.querySelector(".go") || s.querySelector(".x")).focus({ preventScroll: true });
      try { const sv = s.querySelector(".gkrv svg"); if (sv && sv.setCurrentTime) sv.setCurrentTime(0); } catch (x) {}
      s.onclick = e => {
        if (e.target.closest(".go")) { if (w) G.set(on ? "lab" : "greek"); else G.preview(!preview); s.remove(); try { Chrome.paint(); } catch (x) {} }
        else if (e.target === s || e.target.closest(".x")) s.remove();
      };
    }
  };

  /* clip-art icons in the tab bar and sidebar (amphora, temple, column, theatre), flat with one shade; Trials keeps its wreath */
  const ICO = {"games": "<path d=\"M9.5 2.5h5V3.6h-.8v2.6c2.7 1 4.8 3.4 4.8 7 0 3.8-2 6.4-3.6 7.6H8.1C6.5 19.6 4.5 17 4.5 13.2c0-3.6 2.1-6 4.8-7V3.6h-.8z\"/><path d=\"M14.6 6.6c2.4 1.1 4.4 3.3 4.4 6.6 0 3.8-2 6.4-3.6 7.6H13c1.4-1.4 2.6-4.1 2.6-7.6 0-3-.6-5.2-1-6.6z\" fill-opacity=\".35\" fill=\"#000\"/><path d=\"M8.6 7.6C6.3 7.3 4.8 8.6 4.8 10.4c0 1.6 1 2.4 2.1 2.6M15.4 7.6c2.3-.3 3.8 1 3.8 2.8 0 1.6-1 2.4-2.1 2.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M7.6 21h8.8v1.6H7.6z\"/><path d=\"M6 12.2h12v1.2H6z\" fill=\"#fff\" fill-opacity=\".55\"/>", "home": "<path d=\"M2.5 9.3L12 3.8l9.5 5.5z\"/><path d=\"M3.5 10.4h17V12h-17zM5 13h2.2v5.6H5zM9.1 13h2.2v5.6H9.1zM12.7 13h2.2v5.6h-2.2zM16.8 13H19v5.6h-2.2zM3 19.3h18v1.4H3zM2 21h20v1.4H2z\"/>", "progress": "<path d=\"M4.5 2.5h15v2.4h-15zM6.2 4.9h11.6L16.2 7H7.8zM8 7h8v11.2H8zM6.5 18.2h11v1.6h-11zM5 19.8h14v2.2H5z\"/><path d=\"M14.2 7H16v11.2h-1.8z\" fill=\"#000\" fill-opacity=\".3\"/><path d=\"M10.2 8v9.2M12.1 8v9.2\" stroke=\"#fff\" stroke-opacity=\".6\" stroke-width=\"1\"/>", "boards": "<path d=\"M22.8 17.2A10.8 9.3 0 0 0 20.1 11.1L18.2 12.5A8.3 7.1 0 0 1 20.3 17.2zM19.1 10.2A10.8 9.3 0 0 0 12.7 7.9L12.5 10.1A8.3 7.1 0 0 1 17.5 11.8zM11.3 7.9A10.8 9.3 0 0 0 4.9 10.2L6.5 11.8A8.3 7.1 0 0 1 11.5 10.1zM3.9 11.1A10.8 9.3 0 0 0 1.2 17.2L3.7 17.2A8.3 7.1 0 0 1 5.8 12.5zM19.6 17.2A7.6 6.5 0 0 0 17.8 13.0L16.0 14.3A5.2 4.5 0 0 1 17.2 17.2zM16.9 12.2A7.6 6.5 0 0 0 12.7 10.7L12.5 12.7A5.2 4.5 0 0 1 15.3 13.8zM11.3 10.7A7.6 6.5 0 0 0 7.1 12.2L8.7 13.8A5.2 4.5 0 0 1 11.5 12.7zM6.2 13.0A7.6 6.5 0 0 0 4.4 17.2L6.8 17.2A5.2 4.5 0 0 1 8.0 14.3zM16.2 17.2a4.2 3.6 0 0 0-8.4 0zM1.6 18.4h20.8v1.5H1.6zM.8 20.6h22.400v1.700H.8z\"/><path d=\"M22.8 17.2A10.8 9.3 0 0 0 20.0 11.0L18.2 12.4A8.3 7.1 0 0 1 20.3 17.2zM19.6 17.2A7.6 6.5 0 0 0 17.7 12.9L15.9 14.3A5.2 4.5 0 0 1 17.2 17.2z\" fill=\"#000\" fill-opacity=\".3\"/>", "trials": "<ellipse cx=\"9.34\" cy=\"20.68\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(168 9.34 20.68)\"/><ellipse cx=\"6.47\" cy=\"19.09\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(190 6.47 19.09)\"/><ellipse cx=\"4.41\" cy=\"16.54\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(212 4.41 16.54)\"/><ellipse cx=\"3.45\" cy=\"13.40\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(234 3.45 13.40)\"/><ellipse cx=\"3.73\" cy=\"10.13\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(-104 3.73 10.13)\"/><ellipse cx=\"5.22\" cy=\"7.21\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(-82 5.22 7.21)\"/><ellipse cx=\"14.66\" cy=\"20.68\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(12 14.66 20.68)\"/><ellipse cx=\"17.53\" cy=\"19.09\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(-10 17.53 19.09)\"/><ellipse cx=\"19.59\" cy=\"16.54\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(-32 19.59 16.54)\"/><ellipse cx=\"20.55\" cy=\"13.40\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(-54 20.55 13.40)\"/><ellipse cx=\"20.27\" cy=\"10.13\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(-76 20.27 10.13)\"/><ellipse cx=\"18.78\" cy=\"7.21\" rx=\"2.5\" ry=\"1.15\" transform=\"rotate(-98 18.78 7.21)\"/><path d=\"M11 21.3h2v1.2h-2z\"/>"};
  const svg = k => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICO[k]}</svg>`;
  const swap = () => {
    if (!Chrome.els || H.dataset.skin !== "greek") return;
    document.querySelectorAll("#tabbar [data-tab], #side .it[data-tab]").forEach(b => {
      const t = b.dataset.tab, k = t === "" ? "home" : t;
      if (!ICO[k]) return;
      const old = b.classList.contains("startk") ? b.querySelector("b > svg") : b.querySelector(":scope > svg");
      if (old && !old.dataset.gk) { old.insertAdjacentHTML("afterend", svg(k)); old.nextElementSibling.dataset.gk = 1; old.remove(); }
    });
  };
  const paint0 = Chrome.paint;
  Chrome.paint = function () { const r = paint0.apply(this, arguments); try { swap(); } catch (e) {} return r; };
  /* a Greek theatre over the leaderboard */
  const ban = () => { const p = document.querySelector("#app .lbp"); if (p && !p.querySelector(".gkban")) p.insertAdjacentHTML("afterbegin", '<div class="gkban" role="img" aria-label="A Greek theatre cut into a hillside"></div>'); };
  new MutationObserver(ban).observe(document.getElementById("app"), { childList: true });
  const at0 = applyTheme;
  applyTheme = function () { const r = at0.apply(this, arguments); G.paint(); return r; };

  /* Settings > Theme row, under Color; Color is hidden while Greek is on (it has its own palette) */
  const open0 = Chrome.openSheet;
  Chrome.openSheet = function () {
    const r = open0.apply(this, arguments);
    try {
      const sh = this.els.sheet, rows = [...sh.querySelectorAll(".srow")];
      const color = rows.find(x => x.firstElementChild && x.firstElementChild.textContent === "Color");
      if (!color || sh.querySelector("#skinrow")) return r;
      const w = won(), cur = H.dataset.skin === "greek" && w ? "greek" : "lab";
      color.insertAdjacentHTML("afterend", `<div class="srow" id="skinrow"><span>Theme</span><div class="seg2">
        <button data-skin-set="lab" aria-pressed="${cur === "lab"}">Lab</button>
        <button data-skin-set="greek" aria-pressed="${cur === "greek"}"${w ? "" : ' aria-disabled="true"'}>${w ? "" : LOCK}Greek</button></div>
        ${w ? "" : `<small>Clearing Trial 01 unlocks the Greek theme.</small>`}</div>`);
      if (H.dataset.skin === "greek") color.hidden = true;
    } catch (e) {}
    return r;
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("#sheet [data-skin-set]"); if (!b) return;
    e.stopPropagation();
    if (b.dataset.skinSet === "greek" && !won()) { location.hash = "trials"; try { Chrome.closeSheet(); } catch (x) {} return; }
    G.set(b.dataset.skinSet); try { SFX.p("ui.pick"); } catch (x) {}
    Chrome.paint(); Chrome.openSheet();
  }, true);
  /* flat two-tone fills for the chess pieces (lit left, shaded right, like the ruins art), used by chess.css */
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="gkW" x1="0" y1="0" x2="1" y2="0"><stop offset=".6" stop-color="#F4EFE5"/><stop offset=".6" stop-color="#D6CDBB"/></linearGradient>
    <linearGradient id="gkB" x1="0" y1="0" x2="1" y2="0"><stop offset=".6" stop-color="#667C95"/><stop offset=".6" stop-color="#4E6279"/></linearGradient></defs></svg>`);
  ban(); G.paint();
})();

