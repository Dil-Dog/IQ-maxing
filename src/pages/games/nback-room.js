/* ABOUT THIS FILE
   The end of an N-Back round: the nine windows become one dark hall, in which a lantern (nback-lantern.js) hangs for each match of the round, from the first to the last. Its nine panes are the nine squares. One after another
   the ones you caught begin to burn, the pane of their square green, and light the wall and the wet floor; a missed one stays dark, its pane an empty red frame. The false alarms stand on the floor, out, their pane red.
   All caught and no false alarm: the whole hall is lit (.nbdawn). A part of nback-block.js. Looks: themes/lab/screens/nback-lantern.css.
     nbRoom(front, all, slips)   builds and plays it; front = the face of the block, all = the matches of the round, slips = the false alarms. Returns how long it takes (ms)
*/
const NB_CORDS = [.03, .012, .05, .03, .035, .012]; // no two cords are of one length: this much of the hall more; every second lantern hangs a row lower and is nearer, so larger
function nbRoom(front, all, slips) {
  const fa = slips.length, full = !fa && all.every(m => m.got), n = all.length, start = 440, step = 175, el = document.createElement("div"), W = front.clientWidth - 22, H = front.clientHeight - 22, low = H < 345, word = low ? 18 : 22;
  // the floor: as high as the lanterns that stand on it and their count
  const rows = fa > 8 ? 2 : 1, line = low && fa < 5, most = Math.min(rows > 1 ? 27 : line ? 54 : 46, H * (rows > 1 ? .066 : line ? .155 : .12)), free = (H - 2 * (W * .325 + H * .05 + word + 4) - (line ? 16 : 40)) / 1.24 /* what the large ones leave */, SM = fa < 5 ? Math.max(most, Math.min(68, free)) : most, foot = full ? H * .2 : fa ? line ? SM * 1.24 + 16 : rows * (SM * 1.24 + 4) + 36 : H * .1, floor = Math.max(H * .2, foot + (low ? 4 : 14));
  const row = (H - foot) / 2, LW = Math.min(W * .262, (row - H * .05 - word - 4) / 1.24), wide = k => LW * (k & 1 ? 1 : .91), X = k => (k + .5) / n * .84 + .08;
  el.className = "nbroom"; el.style.setProperty("--floor", floor.toFixed(1) + "px");
  el.innerHTML = nbLanternInk() + all.map((m, k) => m.got ? `<u style="left:${X(k) * 100}%;--lw:${LW.toFixed(1)}px"></u>` : "").join("")
    + all.map((m, k) => `<p class="${m.got ? "ok" : "gap"}" style="left:${X(k) * 100}%;--lw:${wide(k).toFixed(1)}px;--drop:${(NB_CORDS[k % 6] * H + (k & 1) * row).toFixed(1)}px"><s></s>${nbLantern(m.sq, m.got ? "ok" : "gap")}${m.got || all.filter(m => !m.got).length > 1 ? "" : "<b>Missed</b>" /* more than one: the headline has the count, five times the same word is no news */}</p>`).join("")
    + (full ? `<strong>All ${n} caught</strong>` : fa ? `<div class="nbslips${line ? " line" : ""}" style="--lw:${SM.toFixed(1)}px"><div>${slips.map(f => nbLantern(f.sq, "no")).join("")}</div><em>${fa} false alarm${fa > 1 ? "s" : ""}</em></div>` : "");
  front.classList.add("nbclosed"); front.append(el); FX.a(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "backwards" });
  const pools = $$(":scope>u", el), over = start + n * step; let lit = 0;
  $$("p", el).forEach((p, k) => {
    const s = k & 1 ? 1 : -1; // they come down on their cords and swing out
    FX.a(p, [{ transform: "translateY(-100%)" }, { transform: `rotate(${s * 2.4}deg)`, offset: .55 }, { transform: `rotate(${-s}deg)`, offset: .8 }, { transform: "none" }], { duration: 620, delay: k * 25, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
    FX.a($("b", p), [{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: start + k * step, fill: "backwards" });
    const pool = all[k].got && pools[lit++];
    setTimeout(() => {
      p.classList.add("on"); if (!pool) return; pool.classList.add("on");
      FX.a($(".fire", p), [{ opacity: .2 }, { opacity: 1, offset: .3 }, { opacity: .55, offset: .5 }, { opacity: 1 }], { duration: 300 }); // the flame catches
      FX.a($(".at", p), [{ transform: "scale(.5)" }, { transform: "scale(1.3)", offset: .5 }, { transform: "none" }], { duration: 260 });
    }, start + k * step);
  });
  // the false alarms come last, however many there are, in a quarter of a second
  $$(".nbslips .nblan", el).forEach((e, k) => FX.a(e, [{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }], { duration: 170, delay: over + k * 240 / fa, easing: "cubic-bezier(.4,0,.7,1)", fill: "backwards" }));
  FX.a($(".nbslips em", el), [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: over, fill: "backwards" });
  if (full) setTimeout(() => el.classList.add("nbdawn"), over);
  return over + (full ? 1100 : fa ? 1150 : 900);
}
