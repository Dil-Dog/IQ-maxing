/* ABOUT THIS FILE
   Word Logic, odd one out: what the five signs do. wlDeal() hangs them up: each swings once on its hook. wlBlock() plays the answer: the four that belong come
   together under the top rail and shut into one steel case, which carries what they share; the odd one drops off its hook and lies alone below. A wrong pick starts to leave with it and is
   pulled back into the four. Looks: themes/lab/screens/word-block.css. Listed by word-logic.js.
*/
const wlParts = vo => [[...vo.querySelectorAll("button")], [...vo.querySelectorAll(".wlhook")], [...vo.querySelectorAll(".wlrail")]];
// a sign and its hook swing as one, about the rail
function wlSway(key, hook, turns, o) {
  const y = hook.offsetTop + 14;
  for (const [el, up] of [[hook, 14], [key, y - key.offsetTop]]) { el.style.transformOrigin = `50% ${up}px`; FX.a(el, turns.map(r => ({ transform: `rotate(${r}deg)` })), { easing: "ease-in-out", ...o }); }
}
function wlDeal(vo) {
  const [keys, hooks] = wlParts(vo);
  keys.forEach((el, k) => { const o = { delay: 60 + k * 45, fill: "backwards" }; FX.a(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, ...o }); wlSway(el, hooks[k], [k % 2 ? -4 : 4, k % 2 ? 2 : -2, k % 2 ? -.8 : .8, 0], { duration: 520, ...o }); });
}
// tag = what the four share. The last places are set at once, the way there is only motion
function wlBlock(vo, oddKey, badKey, tag) {
  const [keys, hooks, rails] = wlParts(vo), four = keys.filter(k => k !== oddKey), top = keys[0].offsetTop, h = keys[0].offsetHeight, w = keys[0].offsetWidth, mid = vo.clientWidth / 2;
  const low = keys[3].offsetTop, room = low - top - 2 * h, bar = Math.round(Math.max(24, Math.min(52, room * .4))), shut = 300;
  vo.classList.add("shut");
  // the case behind the four, and the name on it
  const box = document.createElement("div"); box.className = "wlcase"; box.style.cssText = `left:${mid - w - 5}px;top:${top - 5}px;width:${2 * w + 10}px;height:${2 * h + 5 + bar}px;--bar:${bar}px`; box.innerHTML = `<b>${tag}</b>`; vo.append(box);
  FX.a(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: shut - 60, fill: "backwards" }); FX.a(box.firstElementChild, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 160, delay: shut, fill: "backwards" });
  four.forEach((key, k) => {
    const x = mid - w * (k % 2 ? 0 : 1) - key.offsetLeft, y = top + (k > 1 ? h : 0) - key.offsetTop, end = `translate(${x}px,${y}px)`, past = `translate(${x + (k % 2 ? -3 : 3)}px,${y}px)`;
    key.style.transform = end; key.classList.add("in", "in" + k);
    const go = [{ transform: "none", easing: "cubic-bezier(.45,0,.3,1)" }, { transform: end, offset: .78 }, { transform: past, offset: .88 }, { transform: end }];
    // your pick: out of the row with the odd one, then pulled back in
    if (key === badKey) go.splice(1, 0, { transform: `translate(${x * .1}px,${y * .1 + 26}px) rotate(5deg) scale(1.03)`, offset: .3, easing: "cubic-bezier(.5,0,.2,1)" });
    FX.a(key, go, { duration: shut + 60, delay: key === badKey ? 60 : 30, fill: "backwards" });
  });
  // the first two hooks hold the case; the rest of the rails is not needed any more
  hooks.forEach((el, k) => { if (k < 2) { const x = mid + (k ? 1 : -1) * w / 2 - el.offsetLeft - el.offsetWidth / 2; el.style.transform = `translateX(${x}px)`; FX.a(el, [{ transform: "none" }, { transform: el.style.transform }], { duration: 250, delay: 30, fill: "backwards" }); } });
  [...hooks.slice(2), ...rails.slice(1)].forEach(el => { el.style.opacity = 0; FX.a(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); });
  // the odd one: off its hook, down, one small bounce
  const x = mid - w / 2 - oddKey.offsetLeft, y = low - Math.round(room * .1) - oddKey.offsetTop, tilt = oddKey.offsetLeft < 20 ? -4 : 4, at = (dy, r) => `translate(${x}px,${y + dy}px) rotate(${r}deg)`;
  oddKey.classList.add("off"); oddKey.style.transform = at(0, tilt);
  FX.a(oddKey, [{ transform: "none", easing: "cubic-bezier(.5,0,.7,.6)" }, { transform: at(0, -tilt * .5), offset: .7, easing: "ease-out" }, { transform: at(-7, tilt * .6), offset: .85, easing: "ease-in" }, { transform: at(0, tilt) }], { duration: 460, delay: 40, fill: "backwards" });
}
