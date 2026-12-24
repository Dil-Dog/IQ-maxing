/* ABOUT THIS FILE
   Word Logic, odd one out: what the five signs do. wlDeal() hangs them up: each swings once on its hook. wlBlock() plays the answer: the four that belong go up
   under the sign on the top rail; the sign takes the name of what they share and grows down into a case around them (green when you found it). The odd one swings out, jumps off its hook and lies alone below. A wrong pick starts to leave with it and is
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
// what the four share, in as few words as the reason gives ("Four are fruits" = fruits), else the short tag; and the reason without what the sign already says
const wlGroup = (why, tag) => { const m = why.match(/^Four are ([a-z]+( [a-z]+){0,2})\./); return m ? m[1] : tag; };
const wlReason = why => { const m = why.match(/^Four [^.]*\. (.*)$/); return m && !/ (not|none|can)$/.test(m[1]) ? m[1] : why; };
// group = the name for the sign. The last places are set at once, the way there is only motion
function wlBlock(vo, oddKey, badKey, group) {
  const [keys, hooks, rails] = wlParts(vo), sign = vo.querySelector(".wlsign"), four = keys.filter(k => k !== oddKey), h = keys[0].offsetHeight, w = keys[0].offsetWidth, gap = 7;
  const y0 = sign.offsetTop + sign.offsetHeight + 1, end = y0 + 2 * h + 2 * gap + 2, shut = 300, left = keys[0].offsetLeft;
  vo.classList.add("shut"); if (!badKey) vo.classList.add("won");
  // the name comes on the sign; the sign grows down into a case behind the four
  sign.innerHTML = `<b>${group}</b>`; FX.a(sign.firstElementChild, [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }], { duration: 140, fill: "backwards" });
  const box = document.createElement("div"); box.className = "wlcase"; box.style.cssText = `top:${sign.offsetTop}px;height:${end - sign.offsetTop}px`; vo.append(box);
  FX.a(box, [{ transform: `scaleY(${sign.offsetHeight / (end - sign.offsetTop)})` }, { transform: "none" }], { duration: 230, delay: 60, easing: "cubic-bezier(.3,.7,.3,1)", fill: "backwards" });
  four.forEach((key, k) => {
    const x = (k % 2 ? keys[1].offsetLeft : left) - key.offsetLeft, y = y0 + (k > 1 ? h + gap : 0) - key.offsetTop, there = `translate(${x}px,${y}px)`;
    key.style.transform = there; key.classList.add("in");
    const go = [{ transform: "none", easing: "cubic-bezier(.45,0,.3,1)" }, { transform: `translate(${x}px,${y - 4}px)`, offset: .82 }, { transform: there }];
    // your pick: out of the row with the odd one, then pulled back in
    if (key === badKey) go.splice(1, 0, { transform: `translate(${x * .1}px,${y * .1 + 26}px) rotate(5deg) scale(1.03)`, offset: .3, easing: "cubic-bezier(.5,0,.2,1)" });
    FX.a(key, go, { duration: shut + 60, delay: key === badKey ? 60 : 30, fill: "backwards" });
  });
  // rails and hooks have done their work; only the hook that loses its plate stays a moment, if the case does not come over it
  const io = keys.indexOf(oddKey), own = hooks[io], ownRail = rails[io < 2 ? 0 : io < 3 ? 1 : 2];
  [...hooks, ...rails].forEach(el => { const late = io > 2 && (el === own || el === ownRail); el.style.opacity = 0; FX.a(el, [{ opacity: 1 }, { opacity: 0 }], { duration: late ? 160 : 90, delay: late ? 330 : 0, fill: "backwards" }); });
  // the odd one: it swings out on its hook, jumps off it, falls and tips over once
  const x = (vo.clientWidth - w) / 2 - oddKey.offsetLeft, y = end + Math.max(8, (vo.clientHeight - end - h) / 2) - oddKey.offsetTop, out = oddKey.offsetLeft + w / 2 < vo.clientWidth / 2 ? 1 : -1, tilt = -4 * out, pin = own.offsetTop + 14 - oddKey.offsetTop, at = (dy, r) => `translate(${x}px,${y + dy}px) rotate(${r}deg)`;
  // a swing about the rail, written as a turn about the card's own middle, so that swing and fall are one motion
  const sway = r => { const a = r * Math.PI / 180, arm = h / 2 - pin; return `translate(${-Math.sin(a) * arm}px,${(Math.cos(a) - 1) * arm}px) rotate(${r}deg)`; };
  oddKey.classList.add("off"); oddKey.style.transform = at(0, tilt);
  FX.a(oddKey, [{ transform: "translate(0px,0px) rotate(0deg)", easing: "ease-out" }, { transform: sway(9 * out), offset: .2, easing: "ease-in-out" }, { transform: sway(-15 * out), offset: .5, easing: "cubic-bezier(.4,0,.8,.7)" }, { transform: at(0, -9 * out), offset: .78, easing: "ease-out" }, { transform: at(-8, tilt * .5), offset: .89, easing: "ease-in" }, { transform: at(0, tilt) }], { duration: 620, fill: "backwards" });
  if (io > 1) { own.style.transformOrigin = "50% 14px"; FX.a(own, [0, 9 * out, -15 * out, 12 * out, -6 * out].map((r, k) => ({ transform: `rotate(${r}deg)`, offset: [0, .22, .56, .8, 1][k], easing: "ease-in-out" })), { duration: 560 }); }
}
