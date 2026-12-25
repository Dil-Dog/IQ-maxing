/* ABOUT THIS FILE
   Word Logic: the name bar and the strap. wlName() puts the bar with the name of the link in its place, between the two pairs of an analogy or over the four that belong.
   Odd one out is a strap of five equal bars joined by steel links (wlStrapLinks); the bars are the keys. wlStrap() plays the answer: the odd bar is taken out and lies alone below,
   and only when it is out of the way (after a miss it sinks away where it lies) the strap closes over the hole and the name bar comes down on it; then, after a miss, the odd bar drops into the free place below. A wrong pick is tugged at, holds, and says why. Looks: themes/lab/screens/word-strap.css and word-name.css. Listed by word-logic.js.
*/
const wlStrapLinks = [1, 2, 3, 4].map(k => ["l", "r"].map(s => `<i class="wsl ${s}" style="--at:${k}" aria-hidden="true"></i>`).join("")).join("");
// what the four share, in as few words as the reason gives ("Four are fruits" = fruits), else the short tag; and the reason without what the bar already says
const wlGroup = (why, tag) => { const m = why.match(/^Four are ([a-z]+( [a-z]+){0,2})\./); return m ? m[1] : tag; };
const wlReason = why => { const m = why.match(/^Four [^.]*\. (.*)$/); return m && !/ (not|none|can)$/.test(m[1]) ? m[1] : why; };
// the bar with the name, as large as its room allows. from: where it comes from while it lands
function wlName(box, name, ok, from, o) {
  const bar = document.createElement("div"); bar.className = "wname" + (ok ? " won" : ""); bar.innerHTML = `<b>${name}</b>`; box.append(bar);
  const b = bar.firstElementChild, size = parseFloat(getComputedStyle(b).fontSize), room = bar.clientWidth - 78 /* the arrow */; if (b.offsetWidth > room) b.style.fontSize = Math.floor(size * room / b.offsetWidth * 2) / 2 + "px";
  FX.a(bar, [{ transform: from, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "cubic-bezier(.3,.9,.4,1.15)", fill: "backwards", ...o });
}
// the bars come one after the other, each inside its own place, so the foot of the board cuts none of them
function wlDeal(vo) {
  [...vo.querySelectorAll("button,.wsl")].forEach(el => { const k = el.matches("button") ? +el.dataset.i : +el.style.getPropertyValue("--at") - .5; FX.a(el, [{ transform: `translateY(-6px) scale(.96)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: 20 + k * 40, fill: "backwards" }); });
}
// oddKey: the one that doesn't belong. badKey: the wrong one you pressed, or null. The last places are set at once, the way there is only motion
function wlStrap(vo, oddKey, badKey, group) {
  const keys = [...vo.querySelectorAll("button")], links = [...vo.querySelectorAll(".wsl")], four = keys.filter(k => k !== oddKey), h = keys[0].offsetHeight, H = vo.clientHeight, io = keys.indexOf(oddKey);
  const sg = parseFloat(getComputedStyle(vo).getPropertyValue("--sg")), gap = 7, y0 = sg + 6, end = y0 + 4 * h + 3 * gap, aside = badKey && io < 4, wait = badKey ? 200 : 60;
  vo.classList.add("shut"); if (!badKey) vo.classList.add("won");
  // the links at the odd bar let go first; the others fold in behind the bars as these close up
  links.forEach(l => { const near = Math.abs(+l.style.getPropertyValue("--at") - io - .5) < 1; l.style.opacity = 0; FX.a(l, [{ transform: "none", opacity: 1 }, { transform: near ? "scale(1,.5)" : "none", opacity: near ? 0 : 1, offset: .5 }, { transform: "scale(1,.4)", opacity: 0 }], { duration: near ? 140 : 260, delay: aside ? 100 : wait - 60, fill: "backwards" }); });
  four.forEach((key, k) => {
    const y = y0 + k * (h + gap) - key.offsetTop; key.style.transform = `translateY(${y}px)`;
    FX.a(key, [{ transform: "none" }, { transform: `translateY(${y}px)` }], { duration: 210, delay: wait + 30, easing: "cubic-bezier(.5,0,.25,1.12)", fill: "backwards" });
  });
  // right: a green light runs down the four that belong, while the strap closes on them
  if (!badKey && FX.ok()) four.forEach((key, k) => { const i = document.createElement("i"); i.className = "wlglow"; key.append(i); FX.a(i, [{ opacity: 0 }, { opacity: .85, offset: .35 }, { opacity: 0 }], { duration: 300, delay: wait + 60 + k * 70, fill: "backwards" }).finished.then(() => i.remove(), () => i.remove()); });
  // your wrong pick: tugged at, but the links hold it
  if (badKey) FX.a(badKey, [0, 6, -5, 4, 0].map(x => ({ translate: `${x}px 0` })), { duration: 280, easing: "ease-out" });
  const y = end + 5 + (H - end - 5 - h) / 2 - oddKey.offsetTop, at = `translateY(${y}px) rotate(-1.5deg) scale(${Math.min(.86, (H - end - 12) / h)})`; oddKey.classList.add("off"); oddKey.style.transform = at;
  if (aside) FX.a(oddKey /* its opacity is fixed in the styles, so the filter fades it */, [{ transform: "none", filter: "opacity(1)", easing: "cubic-bezier(.4,0,.8,.6)" }, { transform: "scale(.9)", filter: "opacity(0)", offset: .24, easing: "steps(1,end)" }, { transform: `translateY(-12px) ${at}`, filter: "opacity(0)", offset: .7, easing: "cubic-bezier(.3,.7,.4,1)" }, { transform: at, filter: "opacity(1)" }], { duration: 560, delay: 90, easing: "linear", fill: "backwards" });
  else FX.a(oddKey, [{ transform: "none", easing: "cubic-bezier(.3,.6,.4,1)" }, { transform: "translateY(16px) rotate(1.5deg) scale(.88)", offset: .4, easing: "cubic-bezier(.5,0,.7,.6)" }, { transform: `translateY(${y - 8}px) rotate(1deg) scale(.88)`, offset: .8, easing: "ease-out" }, { transform: at }], { duration: 480, delay: badKey ? 160 : 40, fill: "backwards" });
  // a case behind the four, and the name on top of it
  const box = document.createElement("div"); box.className = "wscase"; box.style.height = end + 5 + "px"; vo.append(box); FX.a(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: wait + 200, fill: "backwards" });
  wlName(vo, group, !badKey, "scaleY(.15)", { delay: wait + 190 });
}
