/* ABOUT THIS FILE
   Word Logic: how words are joined. WL_LINK is one steel link (drawn in themes/lab/screens/word-plates.css). wlLatch() slides the open
   link of an analogy across to the word that came in: it shuts on the right one, and slides back from a wrong one. Then the four plates close up on the bar that names the link (wlName in word-strap.js).
*/
const wlSlide = k => `translateX(calc(var(--lk)*${50 * k}px)) scale(var(--lk)) rotateY(-180deg)`; // 0 = open, 1 = over both pins
const WL_LINK = '<i class="wlk" aria-hidden="true"><i></i></i>';
// the open link lies folded back on its own word. As a word lands beside it, it slides across like a bolt and drops on the pin: it never leaves its own lane, so it covers no word
function wlLatch(vq, ok, t, name) {
  const link = vq.querySelector(".wlk.open"), arm = link.firstElementChild; link.classList.remove("open"); if (ok) link.parentNode.classList.add("won"); // both words green at once
  FX.a(arm, [{ transform: wlSlide(0), easing: "cubic-bezier(.4,0,.7,.8)" }, { transform: wlSlide(1.05), offset: .8 }, { transform: wlSlide(1) }], { duration: 230, delay: 70, fill: "backwards" });
  const up = () => { link.parentNode.classList.add(ok ? "up" : "tied"); vq.classList.add("shut"); wlName(vq.querySelector(".wband"), name, ok, "scaleY(.3)"); }; if (FX.ok()) t(up, 270); else up(); // the plates clap together on the name
}
// a wrong word: its key keeps its place and turns red at once, while the word tries the socket: it comes up out of it, the link slides but stops short of the pin and falls back, and the word drops away.
// It never leaves the socket's own column, so it covers no other answer. The empty socket is calm meanwhile (wlcalm): nothing is asked of you. then() brings the right one
function wlMiss(vq, key, word, t, then) {
  if (!FX.ok()) return then();
  const socket = vq.querySelector(".w.q"), cap = document.createElement("span"), ask = socket.querySelector("u"); cap.className = "w wlno"; cap.innerHTML = `<u>${word}</u><b class="wlx">${QMARK.no}</b>`; cap.firstElementChild.style.cssText = key.querySelector(".vw").style.cssText;
  socket.before(cap); socket.classList.add("wlcalm"); ask.style.visibility = "hidden"; keyDrop(key);
  FX.a(cap, [{ transform: "translateY(12px) scale(.96)", opacity: 0, easing: "cubic-bezier(.3,.9,.5,1)" }, { transform: "none", opacity: 1, offset: .22 }, { transform: "none", opacity: 1, offset: .74 }, { transform: "translateY(-3px) rotate(2deg)", opacity: 1, offset: .82, easing: "cubic-bezier(.5,0,.8,.7)" }, { transform: "translateY(16px) rotate(4deg)", opacity: 0 }], { duration: 460, fill: "forwards" });
  FX.a(vq.querySelector(".wlk.open>i"), [{ transform: wlSlide(0), easing: "ease-out" }, { transform: wlSlide(.6), offset: .45 }, { transform: wlSlide(.54), offset: .58, easing: "ease-in" }, { transform: wlSlide(0) }], { duration: 330, delay: 60 });
  t(() => { cap.remove(); socket.classList.remove("wlcalm"); ask.style.visibility = ""; then(); }, 460);
}
// the reason on the wrong key is as large as fits on its one line, never under 13px
function wlTag(key) {
  const t = key.querySelector(".rtag"), r = document.createRange(); if (!t) return; r.selectNodeContents(t);
  const w = r.getBoundingClientRect().width, room = key.clientWidth - 16, size = parseFloat(getComputedStyle(t).fontSize);
  if (w > room) t.style.setProperty("font-size", Math.max(13, Math.floor(size * room / w * 2) / 2) + "px", "important");
}
