/* ABOUT THIS FILE
   Shrinks a game's board and pads so the whole game fits the phone screen.
*/
/* v91: fit every game to the phone screen. The main board, plates and number pads shrink when the game
   runs past the bottom of the screen, and the board (then the pad) grows to fill empty space below. */
(() => {
  const BOARD = ".pgrid, .pairs, .sch, .trail, .crowns, .sd, .stage > .board, .cc-play .board, .mx, .fopts, .rot";
  const PLATE = ".digit.plate, .prob.plate, .inkword.plate, .stage > .seq";
  const PAD = ".kpad, .cpad";
  const HEAD = ".timerbar, .status, .combo, .lvstrip, .nbar, .modes, .gaps";
  let busy = false, raf = 0;
  const phone = () => innerWidth < 700;
  // layout positions (offsetTop/offsetHeight) so entrance animations that scale or slide things don't fool the measure
  const docTop = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
  function bottomOf(stage) {
    let b = 0;
    for (const c of stage.children) { if (c.matches(".panel.result, .ccover") || !c.offsetHeight) continue; b = Math.max(b, docTop(c) + c.offsetHeight); }
    return b - scrollY;
  }
  const box = e => ({ width: e.offsetWidth, height: e.offsetHeight });
  function fit() {
    raf = 0;
    const stage = document.getElementById("stage");
    if (!stage || !phone() || busy || stage.querySelector(".panel.result")) return;
    if (document.querySelector(".morph, .ghost") || (typeof wiping !== "undefined" && wiping)) { setTimeout(soon, 250); return; }
    busy = true;
    try {
      let pad = 0; for (let el = stage; el && el !== document.documentElement; el = el.parentElement) { const cs = getComputedStyle(el); pad += parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth) + (el === stage ? 0 : parseFloat(cs.marginBottom) || 0); }
      stage.querySelectorAll("[data-ctr]").forEach(c => { c.style.marginTop = ""; delete c.dataset.ctr; });
      const limit = innerHeight - Math.max(10, pad);
      const board = stage.querySelector(BOARD), plate = stage.querySelector(PLATE), keys = stage.querySelector(PAD);
      const maxW = innerWidth - 24;
      // Chess Coach puts an eval bar beside the board: the board may only use the room that is left (v131)
      const room = board && board.closest(".ccbwrap") ? board.parentElement.clientWidth - (board.parentElement.querySelector(".ccevbar")?.offsetWidth ? 15 : 0) : maxW;
      for (let pass = 0; pass < 3; pass++) {
        let over = bottomOf(stage) - limit; if (Math.abs(over) < 4) break;
        if (over > 0) {
          // too tall: plate first, then the pad, then the board
          if (plate) { const h = plate.offsetHeight, nh = Math.max(56, h - over); if (nh < h - 1) { const fs = parseFloat(getComputedStyle(plate).fontSize); plate.style.height = nh + "px"; plate.style.minHeight = "0"; if (fs > nh * 0.7) plate.style.fontSize = Math.round(nh * 0.7) + "px"; over -= h - nh; } }
          if (over > 0 && keys) { const btn = keys.querySelector("button"), rows = Math.ceil(keys.querySelectorAll("button").length / 3); if (btn && rows) { const h = btn.offsetHeight, nh = Math.max(34, h - over / rows); if (nh < h - 1) { keys.style.setProperty("--fitk", nh + "px"); keys.classList.add("fitk"); over -= (h - nh) * rows; } } }
          if (over > 0 && board) { const r = box(board), ratio = r.height / r.width, nw = Math.max(180, r.width - over / ratio); board.style.width = nw + "px"; board.style.maxWidth = "none"; board.style.flex = "none"; }
        } else {
          // room to spare: grow the board, then the pad keys
          let gap = -over;
          if (board) { const r = box(board), ratio = r.height / r.width, cap = Math.min(maxW, room, 560), nw = Math.min(cap, r.width + gap / ratio); if (nw > r.width + 1) { board.style.width = nw + "px"; board.style.maxWidth = "none"; board.style.flex = "none"; gap -= (nw - r.width) * ratio; } }
          if (gap > 8 && keys && !keys.classList.contains("cpad")) { const btn = keys.querySelector("button"), rows = Math.ceil(keys.querySelectorAll("button").length / 3); if (btn && rows) { const h = btn.offsetHeight, nh = Math.min(72, h + gap / rows); if (nh > h + 1) { keys.style.setProperty("--fitk", nh + "px"); keys.classList.add("fitk"); keys.style.width = "min(92vw,380px)"; gap -= (nh - h) * rows; } } }
          // still empty below a full-width board: center the game in the space instead of leaving it all at the bottom
          // (not Chess Coach: its screens start right under the title)
          if (gap > 40 && !stage.querySelector(".cc") && ![...stage.querySelectorAll(".kform")].some(f => !f.offsetHeight)) { const lead = [...stage.children].find(c => c.offsetHeight && !c.matches(HEAD)); if (lead) { lead.dataset.ctr = 1; lead.style.marginTop = Math.round(Math.min(board && !keys ? 140 : 110, gap / 2)) + "px"; } }
          break;
        }
      }
      // a chess board narrower than its space sits in the middle, together with its eval bar (v175)
      const wrap = board && board.closest(".ccbwrap");
      if (wrap) wrap.style.paddingLeft = Math.max(0, Math.floor((room - board.offsetWidth) / 2)) + "px";
    } catch (e) {}
    busy = false;
  }
  const soon = () => { if (!raf) raf = requestAnimationFrame(fit); };
  const mo = new MutationObserver(muts => { if (busy) return; if (muts.some(m => m.type === "childList" || m.attributeName === "hidden")) soon(); });
  const hook = () => { const st = document.getElementById("stage"); if (st && !st._fitObs) { st._fitObs = 1; mo.observe(st, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } };
  const orig = App.start;
  App.start = function () { const r = orig.apply(this, arguments); hook(); [0, 350, 900, 1800].forEach(t => setTimeout(soon, t)); return r; };
  addEventListener("resize", () => setTimeout(soon, 100));
})();
