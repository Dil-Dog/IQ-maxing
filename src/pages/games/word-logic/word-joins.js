/* ABOUT THIS FILE
   Word Logic: how words are joined. WL_LINK is one steel link (drawn in themes/lab/screens/word-plates.css). wlLatch() slides the open
   link of an analogy across to the word that came in: it shuts on the right one, and slides back from a wrong one. In Odd one out the five signs hang on rails (wlHang: rails and hooks,
   looks in word-rail.css). wlDrop() lets the odd one slip off its hook and fall on the rail below it, where it leans, its hook bare; the four that belong stay hanging. A wrong pick swings on its hook, but the hook holds.
*/
const wlSlide = k => `translateX(calc(var(--lk)*${50 * k}px)) scale(var(--lk)) rotateY(-180deg)`; // 0 = open, 1 = over both pins
const WL_LINK = '<i class="wlk" aria-hidden="true"><i></i></i>';
const wlHang = '<i class="wlrail"></i>'.repeat(3) + ["1/1", "1/2", "2/1/3/3", "3/1", "3/2"].map(a => `<b class="wlhook" style="grid-area:${a}" aria-hidden="true"></b>`).join("");
// the open link lies folded back on its own word. As a word lands beside it, it slides across like a bolt and drops on the pin: it never leaves its own lane, so it covers no word
function wlLatch(vq, ok, t) {
  const link = vq.querySelector(".wlk.open"), arm = link.firstElementChild; link.classList.remove("open");
  FX.a(arm, [{ transform: wlSlide(0), easing: "cubic-bezier(.4,0,.7,.8)" }, { transform: wlSlide(1.05), offset: .8 }, { transform: wlSlide(1) }], { duration: 230, delay: 70, fill: "backwards" });
  const up = () => link.parentNode.classList.add(ok ? "up" : "tied"); if (FX.ok()) t(up, 270); else up(); // the two words are marked as one pair
}
// a wrong word: it drops into the socket, the link slides but stops short of the pin and falls back, and the word goes back to its key. then() brings the right one
function wlMiss(vq, key, word, t, then) {
  if (!FX.ok()) return then();
  const socket = vq.querySelector(".w.q"), cap = document.createElement("span"), ask = socket.querySelector("u"); cap.className = "w wlno"; cap.innerHTML = `<u>${word}</u>`; cap.firstElementChild.style.fontSize = key.querySelector(".vw").style.fontSize;
  socket.before(cap); ask.style.visibility = "hidden"; const a = key.getBoundingClientRect(), b = cap.getBoundingClientRect(), from = `translate(${a.left - b.left}px,${a.top - b.top}px)`;
  FX.a(cap, [{ transform: from, easing: "cubic-bezier(.3,.9,.5,1)" }, { transform: "none", offset: .34 }, { transform: "none", offset: .62 }, { transform: "translateY(-5px) rotate(3deg)", offset: .7, easing: "cubic-bezier(.5,0,.8,.7)" }, { transform: from }], { duration: 500, fill: "forwards" });
  FX.a(key, [{ opacity: 0 }, { opacity: 0 }], { duration: 490 });
  FX.a(vq.querySelector(".wlk.open>i"), [{ transform: wlSlide(0), easing: "ease-out" }, { transform: wlSlide(.6), offset: .45 }, { transform: wlSlide(.54), offset: .58, easing: "ease-in" }, { transform: wlSlide(0) }], { duration: 350, delay: 80 });
  t(() => { cap.remove(); ask.style.visibility = ""; keyDrop(key); then(); }, 490);
}
// the five signs: which one falls, and which one was tapped by mistake (or nothing)
function wlDrop(vo, oddKey, badKey) {
  const all = [...vo.querySelectorAll("button")], hooks = [...vo.querySelectorAll(".wlhook")], hook = hooks[all.indexOf(oddKey)], rail = [...vo.querySelectorAll(".wlrail")].find(x => x.offsetTop > oddKey.offsetTop + 20), foot = (rail ? rail.offsetTop + 2 : vo.clientHeight - 6) - oddKey.offsetHeight - oddKey.offsetTop, left = oddKey.offsetLeft < 20;
  const tilt = left ? -4 : 4, end = `translateY(${foot}px) rotate(${tilt}deg)`, wait = badKey ? 220 : 0;
  vo.classList.add("shut"); oddKey.classList.add("off"); oddKey.style.transform = end;
  // up off the hook, down, one small bounce on the rail below
  FX.a(oddKey, [{ transform: "none", easing: "ease-out" }, { transform: `translateY(-12px) rotate(${tilt}deg)`, offset: .2, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translateY(${foot}px) rotate(${-tilt * .6}deg)`, offset: .74, easing: "ease-out" }, { transform: `translateY(${foot - 7}px) rotate(${tilt * .5}deg)`, offset: .87, easing: "ease-in" }, { transform: end }], { duration: 480, delay: wait, fill: "backwards" });
  const sway = (el, up, k, o) => { el.style.transformOrigin = `50% ${up}px`; FX.a(el, [0, 9 * k, -7 * k, 4 * k, -2 * k, 0].map(r => ({ transform: `rotate(${r}deg)` })), { easing: "ease-in-out", ...o }); };
  sway(hook, 14, 1.6, { duration: 420, delay: wait + 90 });
  // the wrong sign and its hook swing as one, about the rail
  if (badKey) { const h = hooks[all.indexOf(badKey)], y = h.offsetTop + 14; h.style.zIndex = 7; sway(h, 14, 1, { duration: 480 }); sway(badKey, y - badKey.offsetTop, 1, { duration: 480 }); }
}
