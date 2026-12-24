/* ABOUT THIS FILE
   N-Back's answer. A match: the square is green with a tick at once, and the plate from N steps ago sinks out of the stack onto the front one, whose edge turns green: the two are the same.
   A false Match: nothing moves. The two squares stand in their own places, "Now" and "2 ago", joined by one line, for one second:
   never until the next square, because a longer look than the test gives would make remembering easier.
   Only ever shown after Match was pressed. The looks: themes/lab/screens/nback-plate.css. Used by n-back.js.
*/
const NbPlate = {
  // cells: the nine squares, now and old: which of them, n: steps back, left: how long this turn still lasts (ms), done: called when a match goes out
  show(grid, cells, now, old, n, left, ctx, done) {
    this.clear(grid); const hit = now === old, a = cells[now], o = cells[old];
    const box = c => `left:${c.offsetLeft}px;top:${c.offsetTop}px;width:${c.offsetWidth}px;height:${c.offsetHeight}px;--s:${Math.min(c.offsetWidth, c.offsetHeight)}px`;
    const el = document.createElement("div"); el.className = `nbshow ${hit ? "same" : "other"}`; el.setAttribute("aria-hidden", "true");
    el.innerHTML = hit ? `<div class="nbplate"></div><i class="nbsq old" style="${box(a)}"><svg viewBox="0 0 24 24"><path d="M5 12.8l4.6 4.7L19.4 7"/></svg></i>`
      : `<div class="nbplate"></div>${this.line(a, o)}<i class="nbsq old" style="${box(o)}"><em>${n} ago</em></i><i class="nbsq now" style="${box(a)}"><em>Now</em></i>`;
    grid.appendChild(el);
    if (!hit) { if (FX.ok()) FX.a($(".nbline s", el), [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 200, easing: "ease-out" }); ctx.t(() => { if (el.isConnected) this.clear(grid); }, Math.max(0, Math.min(1000, left - 60))); return; }
    grid.classList.add("nbmet"); // the names leave the rims while a plate passes over them
    if (FX.ok()) {
      const back = $(".nbback", grid), W = grid.offsetWidth + 24, lip = parseFloat(getComputedStyle(grid).getPropertyValue("--over")) || 12, sq = $(".old", el);
      const far = back && back.offsetWidth ? `translateY(${back.offsetTop + lip}px) scale(${back.offsetWidth / W})` : "translateY(-14px) scale(.94)";
      FX.a($(".nbplate", el), [{ transform: far }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.5,0,.3,1)" });
      FX.a(sq, [{ transform: "scale(.94)" }, { transform: "scale(1.1)", offset: .4 }, { transform: "scale(1)" }], { duration: 300 }); FX.ring(sq, "#1FAA69", 1.6, 460);
    }
    ctx.t(() => { if (el.isConnected) { this.clear(grid); done(); } }, Math.max(0, Math.min(800, left - 60)));
  },
  // from the middle of one square to the middle of the other; the squares lie over its ends
  line(a, o) {
    const x = c => c.offsetLeft + c.offsetWidth / 2, y = c => c.offsetTop + c.offsetHeight / 2, dx = x(a) - x(o), dy = y(a) - y(o);
    return `<div class="nbline" style="left:${x(o)}px;top:${y(o)}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)"><s></s></div>`;
  },
  on: grid => !!$(".nbshow", grid),
  clear(grid) { $$(".nbshow", grid).forEach(e => e.remove()); grid.classList.remove("nbmet"); const s = $(".nbslip", grid); if (s && s.getAnimations) s.getAnimations().forEach(a => a.cancel()); }
};
