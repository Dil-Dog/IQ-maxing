/* ABOUT THIS FILE
   N-Back's answer: the glass plate from N steps ago comes forward and is laid over the front one, so you see where its square was. On a match the two squares
   are one square and turn green; on a false Match the plate does not seat: two squares, "2 ago" and "Now". Only ever shown after Match was pressed, and gone
   before the next square lights. The looks: themes/lab/screens/nback-plate.css. Used by n-back.js.
*/
const NbPlate = {
  // cells: the nine squares, now and old: which of them, n: steps back, left: how long this turn still lasts (ms)
  show(grid, cells, now, old, n, left, ctx) {
    this.clear(grid); const hit = now === old, back = $(".nbback", grid), seen = back && back.offsetWidth, W = grid.offsetWidth + 24;
    const box = c => `left:${c.offsetLeft}px;top:${c.offsetTop}px;width:${c.offsetWidth}px;height:${c.offsetHeight}px;--s:${Math.min(c.offsetWidth, c.offsetHeight)}px`;
    const el = document.createElement("div"); el.className = `nbshow ${hit ? "same" : "other"}`; el.setAttribute("aria-hidden", "true");
    const mark = hit ? `<svg viewBox="0 0 24 24"><path d="M5 12.8l4.6 4.7L19.4 7"/></svg>` : `<b>${n}</b><em>ago</em>`;
    el.innerHTML = `<i class="nbsq now" style="${box(cells[now])}">${hit ? "" : "<em>Now</em>"}</i><div class="nbplate">${cells.map((c, k) => `<i class="${k === old ? "nbsq old" : "nbpane"}" style="${box(c)}">${k === old ? mark : ""}</i>`).join("")}</div>`;
    grid.appendChild(el); if (seen) back.classList.add("out");
    const plate = $(".nbplate", el), sq = $(".old", el), end = Math.max(0, Math.min(1500, left - 60)), go = Math.min(340, end * .4);
    // where the plate stands in the stack, and where it comes to rest: in the wells, or just above them
    const far = seen ? `translateY(${back.offsetTop + 12}px) scale(${back.offsetWidth / W})` : "translateY(-14px) scale(.94)", rest = hit ? "translateY(0)" : "translateY(-9px)";
    plate.style.transform = rest;
    if (!FX.ok()) el.classList.add("met");
    else {
      FX.a(plate, [{ transform: far }, { transform: rest }], { duration: go, easing: "cubic-bezier(.45,0,.25,1)" });
      ctx.t(() => {
        if (!el.isConnected) return; el.classList.add("met");
        if (hit) { FX.a(sq, [{ transform: "scale(1)" }, { transform: "scale(1.12)", offset: .35 }, { transform: "scale(1)" }], { duration: 260 }); FX.ring(sq, "#1FAA69", 1.6, 460); }
        else FX.a(plate, [0, -6, 5, -3, 0].map(x => ({ transform: `${rest} translateX(${x}px)` })), { duration: 240, easing: "ease-out" });
      }, go);
      // and back to its place in the stack
      if (end > 900) ctx.t(() => { if (!el.isConnected) return; el.classList.add("leave"); FX.a(plate, [{ transform: rest }, { transform: far }], { duration: 240, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards" }); }, end - 240);
    }
    ctx.t(() => { if (el.isConnected) this.clear(grid); }, end);
  },
  on: grid => !!$(".nbshow", grid),
  clear(grid) { $$(".nbshow", grid).forEach(e => e.remove()); $$(".nbback.out", grid).forEach(e => e.classList.remove("out")); }
};
