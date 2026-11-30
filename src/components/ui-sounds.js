/* ABOUT THIS FILE
   Sounds for menus and buttons. This file continues the code from the file listed just before it in src/app.html.
*/
  /* ---------- UI sounds ---------- */
  Object.assign(SFX.P, {
    // tab bar: a soft two-part detent, pitched per tab
    "ui.tab": (s, k) => { s.click(0, 0.03, 2600 + k * 300); s.O(330 + k * 40, 0, 0.05, { type: "triangle", vol: 0.025, to: 300 + k * 40 }); },
    // settings sheet slides up / down
    "ui.sheet": s => { s.N(0, 0.16, { f: 500, to: 1600, q: 0.9, vol: 0.02, att: 0.04 }); s.O(392, 0.06, 0.12, { type: "triangle", vol: 0.02 }); },
    "ui.sheetdown": s => { s.N(0, 0.14, { f: 1500, to: 450, q: 0.9, vol: 0.018, att: 0.03 }); },
    // a segmented switch snapping to a new position
    "ui.pick": s => { s.click(0, 0.04, 3400); s.O(880, 0, 0.04, { type: "square", vol: 0.012, lp: 2400 }); },
    // light switch
    "ui.theme": s => { s.N(0, 0.02, { type: "lowpass", f: 900, vol: 0.06 }); s.click(0.012, 0.05, 2200); },
    // a card opening / closing on the Progress page
    "ui.more": s => s.O(620, 0, 0.07, { type: "triangle", vol: 0.025, to: 820 }),
    "ui.less": s => s.O(760, 0, 0.07, { type: "triangle", vol: 0.022, to: 560 }),
    // operating manual: paper unfolding / folding away
    "ui.manual": s => { s.N(0, 0.12, { f: 900, to: 2600, q: 1.1, vol: 0.03 }); s.N(0.09, 0.08, { f: 2000, to: 1200, q: 1.1, vol: 0.02 }); },
    "ui.manualoff": s => s.N(0, 0.1, { f: 2400, to: 800, q: 1.1, vol: 0.025 }),
    // dice: a short rattle
    "ui.dice": s => { for (let k = 0; k < 5; k++) s.wood(700 + Math.random() * 500, k * 0.045 + Math.random() * 0.015, 0.035); },
    // volume preview
    "ui.vol": s => { s.O(660, 0, 0.09, { vol: 0.06 }); s.O(990, 0.07, 0.13, { vol: 0.05 }); },
  });
  const TABS = ["games", "trials", "", "progress"];
  document.addEventListener("click", e => {
    const t = e.target;
    if (!t.closest) return;
    const tab = t.closest("#tabbar [data-tab], #side [data-tab]");
    if (tab) { SFX.p("ui.tab", Math.max(0, TABS.indexOf(tab.dataset.tab))); return; }
    if (t.closest("#tabbar [data-settings], #side [data-settings]")) { SFX.p("ui.sheet"); return; }
    if (t.closest("#sheet [data-close]")) { SFX.p("ui.sheetdown"); return; }
    if (t.closest("#sheet [data-accent-set], #sheet [data-theme-set]")) { SFX.p("ui.pick"); return; }
    if (t.closest("[data-tgl]")) { SFX.p("ui.theme"); return; }
    if (t.closest("#ghelp")) { SFX.p(document.documentElement.classList.contains("help") ? "ui.manualoff" : "ui.manual"); return; }
    if (t.closest("[data-dice]")) { SFX.p("ui.dice"); return; }
    if (t.closest("[data-cat]") && !App.current) { SFX.p("ui.tab", 1); }
  }, true);
  // Escape closes Settings too
  document.addEventListener("keydown", e => { if (e.key === "Escape" && Chrome.els && !Chrome.els.sheet.hidden) SFX.p("ui.sheetdown"); }, true);

