/* ABOUT THIS FILE
   Shrinks a game's board and pads so the whole game fits the phone screen.
*/
/* v91: fit every game to the phone screen. The main board, plates and number pads shrink when the game
   runs past the bottom of the screen, and the board (then the pad) grows to fill empty space below. */
(() => {
  const BOARD = ".pgrid, .pairs, .sch, .trail, .crowns, .sd, .stage > .board, .cc-play .board, .les .board, .mx, .fopts, .rot";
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
  // sizes this file sets are remembered with what was there before, so they can be taken back and measured again
  let set = [];
  const put = (e, prop, val) => { set.push([e, prop, e.style.getPropertyValue(prop)]); e.style.setProperty(prop, val); };
  const mark = e => { if (!e.classList.contains("fitk")) { set.push([e]); e.classList.add("fitk"); } };
  const undo = () => { set.reverse().forEach(([e, prop, was]) => { if (!prop) e.classList.remove("fitk"); else if (was) e.style.setProperty(prop, was); else e.style.removeProperty(prop); }); set = []; };
  const wide = (board, w) => { put(board, "width", w + "px"); put(board, "max-width", "none"); put(board, "flex", "none"); };
  // a shorter plate also gets less padding and smaller type, so what is on it is never cut off
  function squash(plate, h) {
    const cs = getComputedStyle(plate), p = Math.min(parseFloat(cs.paddingTop), Math.round(h * 0.1)), room = h - 2 * p;
    put(plate, "height", h + "px"); put(plate, "min-height", "0"); put(plate, "padding-top", p + "px"); put(plate, "padding-bottom", p + "px");
    if (!plate.matches(".seq") && parseFloat(cs.fontSize) > room * 0.8) put(plate, "font-size", Math.round(room * 0.8) + "px");
  }
  const box = e => ({ width: e.offsetWidth, height: e.offsetHeight });
  function fit() {
    raf = 0; set = set.filter(x => x[0].isConnected);
    const stage = document.getElementById("stage");
    if (!stage || !phone() || busy || stage.querySelector(".panel.result") || document.documentElement.classList.contains("help")) return;
    // the Lab look lays out every game but Chess Coach by itself (themes/lab/screens/play.css)
    if (document.documentElement.dataset.skin !== "greek" && !stage.querySelector(".cc, .les")) return;
    if (document.querySelector(".morph, .ghost") || (typeof wiping !== "undefined" && wiping)) { setTimeout(soon, 250); return; }
    busy = true;
    if (stage.querySelector(".cc-play")) undo(); // the coach's words come and go: always measure from the full-size board
    try {
      let pad = 0; for (let el = stage; el && el !== document.documentElement; el = el.parentElement) { const cs = getComputedStyle(el); pad += parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth) + (el === stage ? 0 : parseFloat(cs.marginBottom) || 0); }
      stage.querySelectorAll("[data-ctr]").forEach(c => { c.style.marginTop = ""; delete c.dataset.ctr; });
      const limit = innerHeight - Math.max(10, pad);
      const board = stage.querySelector(BOARD), plate = stage.querySelector(PLATE), keys = stage.querySelector(PAD);
      const maxW = innerWidth - 32; // 16px on both sides, like everything else
      // Chess Coach puts an eval bar beside the board: the board may only use the room that is left (v131). In Lab the bar lies under the board and takes no width
      const room = board && board.closest(".ccbwrap") ? board.parentElement.clientWidth - ((e => e && e.offsetHeight > e.offsetWidth)(board.parentElement.querySelector(".ccevbar")) ? 15 : 0) : maxW;
      for (let pass = 0; pass < 3; pass++) {
        let over = bottomOf(stage) - limit; if (Math.abs(over) < 4) break;
        if (over > 0) {
          // too tall: plate first, then the pad, then the board
          if (plate) { const h = plate.offsetHeight, nh = Math.max(56, h - over); if (nh < h - 1) { squash(plate, nh); over -= h - nh; } }
          if (over > 0 && keys) { const btn = keys.querySelector("button"), rows = Math.ceil(keys.querySelectorAll("button").length / 3); if (btn && rows) { const h = btn.offsetHeight, nh = Math.max(34, h - over / rows); if (nh < h - 1) { put(keys, "--fitk", nh + "px"); mark(keys); over -= (h - nh) * rows; } } }
          if (over > 0 && board) { const r = box(board), ratio = r.height / r.width, nw = Math.max(180, r.width - over / ratio); wide(board, nw); }
        } else {
          // room to spare: grow the board, then the pad keys
          let gap = -over;
          if (board) { const r = box(board), ratio = r.height / r.width, cap = Math.min(maxW, room, 560), nw = Math.min(cap, r.width + gap / ratio); if (nw > r.width + 1) { wide(board, nw); gap -= (nw - r.width) * ratio; } }
          if (gap > 8 && keys && !keys.classList.contains("cpad")) { const btn = keys.querySelector("button"), rows = Math.ceil(keys.querySelectorAll("button").length / 3); if (btn && rows) { const h = btn.offsetHeight, nh = Math.min(72, h + gap / rows); if (nh > h + 1) { put(keys, "--fitk", nh + "px"); mark(keys); put(keys, "width", "min(92vw,380px)"); gap -= (nh - h) * rows; } } }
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
  const again = () => { undo(); soon(); };
  addEventListener("resize", () => setTimeout(again, 100));
  // the how-to card pushes the game down while it is open: wait, then measure again once it closes (v178)
  let help = false;
  new MutationObserver(() => { const h = document.documentElement.classList.contains("help"); if (help && !h) { again(); setTimeout(again, 400); } help = h; }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  // the app was opened straight into a game: boot.js started it before this file was ready
  if (App.current) { hook(); [0, 350, 900, 1800].forEach(t => setTimeout(soon, t)); }
})();
