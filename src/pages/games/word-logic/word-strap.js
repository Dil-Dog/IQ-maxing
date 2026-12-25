/* ABOUT THIS FILE
   Word Logic: the name bar and the strap. wlName() puts the bar with the name of the link in its place, between the two pairs of an analogy or over the four that belong.
   Odd one out: five enamel plates hang under each other from a steel rod, on two short chains each (wlStrapLinks: the rod and the chains; --at: the plate a chain carries). The plates are the keys. wlDeal(): they fall into their chains and hang still. wlStrap() plays the answer: the chains at the odd plate pull tight and let go,
   it falls and lies alone below; the chains above it catch the next plate, the four hang closer together, and the rod unfolds into the sign with their name. After a miss the odd plate sinks away where it hangs and drops into the free place below. A wrong pick is tugged at, its chains hold, and it says why. Looks: themes/lab/screens/word-strap.css, word-chain.css and word-name.css. Listed by word-logic.js.
*/
const wlStrapLinks = '<i class="wlrod" aria-hidden="true"></i>' + [0, 1, 2, 3, 4].map(k => ["l", "r"].map(s => `<i class="wsl ${s}" style="--at:${k}" aria-hidden="true"></i>`).join("")).join("");
// what the four share, in as few words as the reason gives ("Four are fruits" = fruits), else the short tag
const wlGroup = (why, tag) => { const m = why.match(/^Four are ([a-z]+( [a-z]+){0,2})\./); return m ? m[1] : tag; };
// the bar with the name, as large as its room allows. from: where it comes from while it lands
function wlName(box, name, ok, from, o) {
  const bar = document.createElement("div"); bar.className = "wname" + (ok ? " won" : ""); bar.innerHTML = `<b>${name}</b>`; box.append(bar);
  const b = bar.firstElementChild, size = parseFloat(getComputedStyle(b).fontSize), room = bar.clientWidth - 40; if (b.offsetWidth > room) b.style.fontSize = Math.floor(size * room / b.offsetWidth * 2) / 2 + "px";
  FX.a(bar, [{ transform: from, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "cubic-bezier(.3,.9,.4,1.15)", fill: "backwards", ...o });
}
// the plates come bunched up under the rod and fall: the first is caught first, the last falls furthest; one small swing, more at the foot than at the top, and they hang still
const wlSway = k => [0, .9, -.6, .3, 0].map(x => ({ translate: `${(x * (k + 1)).toFixed(1)}px 0` }));
function wlDeal(vo) {
  const fall = (el, k, y) => { FX.a(el, [{ transform: `translateY(${-y}px)`, opacity: 0 }, { opacity: 1, offset: .25, easing: "cubic-bezier(.5,.1,.9,.7)" }, { transform: "translateY(2.500px)", opacity: 1, offset: .72 }, { transform: "translateY(-1.500px)", offset: .87 }, { transform: "none", opacity: 1 }], { duration: 230 + k * 42, fill: "backwards" }); FX.a(el, wlSway(k), { duration: 620, delay: 120, easing: "ease-in-out" }); };
  vo.querySelectorAll("button").forEach((b, k) => fall(b, k, 8 + k * 9));
  vo.querySelectorAll(".wsl").forEach(l => { const k = +l.style.getPropertyValue("--at"); fall(l, k - .5, 4 + k * 9); });
}
// oddKey: the one that doesn't belong. badKey: the wrong one you pressed, or null. The last places are set at once, the way there is only motion
function wlStrap(vo, oddKey, badKey, group) {
  const keys = [...vo.querySelectorAll("button")], links = [...vo.querySelectorAll(".wsl")], four = keys.filter(k => k !== oddKey), h = keys[0].offsetHeight, H = vo.clientHeight, io = keys.indexOf(oddKey);
  const css = p => parseFloat(getComputedStyle(vo).getPropertyValue(p)), sg = css("--sg"), g = css("--g"), gap = css("--g2"), y0 = sg + gap, end = y0 + 4 * h + 3 * gap, aside = badKey && io < 4, wait = badKey ? 230 : 120;
  vo.classList.add("shut"); if (!badKey) vo.classList.add("won");
  // the chains at the odd plate pull tight; the lower pair goes with it, the upper pair swings free on the plate above until the next one hangs on it. All others travel with their plates
  links.forEach(l => {
    const at = +l.style.getPropertyValue("--at"), gone = at === Math.min(4, io + 1), seat = at <= io ? at : at - 1, side = l.matches(".l") ? 1 : -1, late = badKey ? 70 : 0;
    if (gone) { l.style.opacity = 0; FX.a(l, [{ transform: "none", opacity: 1 }, { transform: "scaleY(1.12)", opacity: 1, offset: .35, easing: "ease-in" }, { transform: `translateY(26px) rotate(${side * 24}deg)`, opacity: 0 }], { duration: 260, delay: late, fill: "backwards" }); return; }
    const dy = y0 + seat * (h + gap) - gap / 2 - (keys[at].offsetTop - g / 2), to = `translateY(${dy}px)`; l.style.transform = to;
    FX.a(l, [{ transform: "none" }, { transform: to }], { duration: 260, delay: wait + 30, easing: "cubic-bezier(.4,0,.25,1.25)", fill: "backwards" });
    if (at === io) { l.style.zIndex = 5; FX.a(l, [0, 0, 16, -12, 5, 0].map((x, i) => ({ rotate: `${x * side}deg`, offset: [0, .14, .4, .65, .85, 1][i] })), { duration: wait + 300, delay: late }); }
  });
  four.forEach((key, k) => {
    const y = y0 + k * (h + gap) - key.offsetTop, below = keys.indexOf(key) > io; key.style.transform = `translateY(${y}px)`;
    FX.a(key, [{ transform: "none" }, ...(below ? [{ transform: "translateY(5px)", offset: .22, easing: "cubic-bezier(.4,0,.25,1.25)" }] : []), { transform: `translateY(${y}px)` }], { duration: below ? 290 : 260, delay: below ? wait : wait + 30, easing: below ? "ease-out" : "cubic-bezier(.4,0,.25,1.25)", fill: "backwards" });
  });
  // right: a green light runs down the four that belong, while the strap closes on them
  if (!badKey && FX.ok()) four.forEach((key, k) => { const i = document.createElement("i"); i.className = "wlglow"; key.append(i); FX.a(i, [{ opacity: 0 }, { opacity: .85, offset: .35 }, { opacity: 0 }], { duration: 300, delay: wait + 60 + k * 70, fill: "backwards" }).finished.then(() => i.remove(), () => i.remove()); });
  // your wrong pick: pulled down hard, but its chains hold, and all that hangs under it jumps with it
  if (badKey) [...keys, ...links].forEach(e => { const from = keys.indexOf(badKey), k = e.matches("button") ? keys.indexOf(e) : +e.style.getPropertyValue("--at") - .5; if (k > from - 1 && e !== oddKey) FX.a(e, [0, 6, -3, 3, 0].map(y => ({ translate: `0 ${k < from ? y / 2 : y}px` })), { duration: 260, easing: "ease-out" }); });
  const y = end + 5 + (H - end - 5 - h) / 2 - oddKey.offsetTop, at = `translate(-22px,${y}px) rotate(-1.5deg) scale(${Math.min(.86, (H - end - 12) / h)})`; oddKey.classList.add("off"); oddKey.style.transform = at;
  if (aside) FX.a(oddKey /* its opacity is fixed in the styles, so the filter fades it */, [{ transform: "none", filter: "opacity(1)", easing: "cubic-bezier(.4,0,.8,.6)" }, { transform: "scale(.9)", filter: "opacity(0)", offset: .24, easing: "steps(1,end)" }, { transform: `translateY(-12px) ${at}`, filter: "opacity(0)", offset: .7, easing: "cubic-bezier(.3,.7,.4,1)" }, { transform: at, filter: "opacity(1)" }], { duration: 560, delay: 90, easing: "linear", fill: "backwards" });
  else FX.a(oddKey, [{ transform: "none", easing: "ease-out" }, { transform: "translateY(5px)", offset: .16, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(-20px,${y + 3}px) rotate(3deg) scale(.88)`, offset: .72, easing: "ease-out" }, { transform: `translate(-22px,${y - 5}px) rotate(-3deg) scale(.88)`, offset: .87 }, { transform: at }], { duration: 480, delay: badKey ? 160 : 0, fill: "backwards" });
  wlGoSign(vo, !badKey, end + 5 + (H - end - 5) / 2);
  // the rod unfolds into the sign with the name
  wlName(vo, group, !badKey, "scaleY(.12)", { delay: wait + 150 });
}
