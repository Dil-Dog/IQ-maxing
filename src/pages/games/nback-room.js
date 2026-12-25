/* ABOUT THIS FILE
   The end of an N-Back round: the nine windows become one dark room, in which a lamp hangs for each match of the round, from the first to the last (Lab: glass bulbs on their cords; Greek: oil lamps on a bronze ring). One after
   another the ones you caught light up, with their light on the floor; a missed one stays dark. False alarms are named at the bottom. All caught and no false alarm: the whole room is lit (.nbdawn).
   The lamps hang in a row, not on the nine squares: there a mark means a place. A part of nback-block.js. Looks: themes/lab/screens/nback-room.css.
     nbRoom(front, all, slips)   builds and plays it; front = the face of the block, all = the matches of the round, slips = the false alarms. Returns how long it takes (ms)
*/
const NB_CORDS = [.03, .06, .07, .03, .045, .075]; // no two cords are of one length: this much of the room more; every second bulb hangs a row lower; what height is left (spare) goes above and between the rows
function nbRoom(front, all, slips) {
  const fa = slips.length, full = !fa && all.every(m => m.got), greek = S().skin === "greek", n = all.length, start = 560, step = 110, el = document.createElement("div"), W = front.clientWidth - 22, H = front.clientHeight - 22;
  const X = k => greek ? .5 + .4 * ((k + .5) / n * 2 - 1) * n / (n - 1) : (k + .5) / n * .88 + .06, bow = k => Math.sqrt(Math.max(0, 1 - ((X(k) - .5) / .43) ** 2)), RY = H * .54, B = Math.min(30, H * .07), LW = Math.min(greek ? W * .145 : W * .19, H * (greek ? .15 : .165)), spare = Math.max(0, H * .69 - LW * 2.6 - 74);
  const ring = () => { const c = W / 2, r = W * .43, chain = (x, y) => `<path class="chain" d="M${c} ${H * .1}L${x} ${y}"/>`;
    return `<svg class="ring" viewBox="0 0 ${W} ${H}"><path class="chain" d="M${c} 0V${H * .1}"/><ellipse cx="${c}" cy="${RY}" rx="${r}" ry="${B}"/>${chain(c - r, RY)}${chain(c + r, RY)}${chain(c - r * .28, RY + B * .96)}${chain(c + r * .28, RY + B * .96)}<path class="front" d="M${c - r} ${RY}A${r} ${B} 0 0 0 ${c + r} ${RY}"/><circle cx="${c}" cy="${H * .1}" r="6"/></svg>`; };
  el.className = "nbroom"; el.style.setProperty("--lw", LW.toFixed(1) + "px"); el.style.setProperty("--lit", all.filter(m => m.got).length / n);
  el.innerHTML = (greek ? ring() : "") + all.map((m, k) => `<u style="left:${X(k) * 100}%"></u><p class="${m.got ? "ok" : "gap"}" style="left:${X(k) * 100}%;--drop:${(greek ? RY + bow(k) * B : NB_CORDS[k % 6] * H + spare * .4 + (k & 1) * (LW * 1.3 + 38 + spare * .4)).toFixed(1)}px"><s></s><i></i><b>${m.got ? `<svg viewBox="0 0 24 24"><path d="M5 12.8l4.6 4.7L19.4 7"/></svg>` : "Missed"}</b></p>`).join("")
    + (full ? `<strong>All ${n} caught</strong>` : fa ? `<em><i></i>${fa} false alarm${fa > 1 ? "s" : ""}</em>` : "");
  front.classList.add("nbclosed"); front.append(el); FX.a(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "backwards" });
  if (greek) FX.a($(".ring", el), [{ transform: "translateY(-60%)" }, { transform: "none" }], { duration: 440, easing: "cubic-bezier(.2,.8,.3,1)" });
  const pools = $$(":scope>u", el);
  $$("p", el).forEach((p, k) => {
    FX.a(p, greek ? [{ transform: `translateY(-${H * .6}px)` }, { transform: "none" }] : [{ transform: "translateY(-100%) rotate(0deg)" }, { transform: `rotate(${k & 1 ? 3 : -3}deg)`, offset: .6 }, { transform: `rotate(${k & 1 ? -1.2 : 1.2}deg)`, offset: .82 }, { transform: "none" }], { duration: greek ? 440 : 620, delay: greek ? 0 : k * 30, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
    FX.a($("b", p), [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: start + k * step + 60, fill: "backwards" });
    if (all[k].got) setTimeout(() => { p.classList.add("on"); pools[k].classList.add("on"); FX.a($("i", p), [{ transform: "scale(.94)" }, { transform: "scale(1.07)", offset: .4 }, { transform: "none" }], { duration: 240 }); }, start + k * step);
  });
  const over = start + n * step + 60; if (full) setTimeout(() => el.classList.add("nbdawn"), over);
  return over + (full ? 1200 : 820);
}
