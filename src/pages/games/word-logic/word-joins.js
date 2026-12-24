/* ABOUT THIS FILE
   Word Logic: how words are joined. WL_LINK is one steel link (drawn in themes/lab/screens/word-plates.css). wlLatch() slides the open
   link of an analogy across to the word that came in: it shuts on the right one, and slides back from a wrong one. In Odd one out the five signs hang on rails (wlHang: rails, hooks and the name sign on the top rail,
   looks in word-rail.css); what they do after an answer is in word-block.js.
*/
const wlSlide = k => `translateX(calc(var(--lk)*${50 * k}px)) scale(var(--lk)) rotateY(-180deg)`; // 0 = open, 1 = over both pins
const WL_LINK = '<i class="wlk" aria-hidden="true"><i></i></i>';
const wlHang = '<div class="wlsign"><span>Four share</span><b class="ask">?</b></div>' + '<i class="wlrail"></i>'.repeat(3) + ["1/1", "1/2", "2/1/3/3", "3/1", "3/2"].map(a => `<b class="wlhook" style="grid-area:${a}" aria-hidden="true"></b>`).join("");
// the open link lies folded back on its own word. As a word lands beside it, it slides across like a bolt and drops on the pin: it never leaves its own lane, so it covers no word
function wlLatch(vq, ok, t) {
  const link = vq.querySelector(".wlk.open"), arm = link.firstElementChild; link.classList.remove("open");
  FX.a(arm, [{ transform: wlSlide(0), easing: "cubic-bezier(.4,0,.7,.8)" }, { transform: wlSlide(1.05), offset: .8 }, { transform: wlSlide(1) }], { duration: 230, delay: 70, fill: "backwards" });
  const up = () => link.parentNode.classList.add(ok ? "up" : "tied"); if (FX.ok()) t(up, 270); else up(); // the two words are marked as one pair
}
// a wrong word: it drops into the socket, the link slides but stops short of the pin and falls back, and the word goes back to its key, black until it lands; there it fades into the key's own white. then() brings the right one
function wlMiss(vq, key, word, t, then) {
  if (!FX.ok()) return then();
  const socket = vq.querySelector(".w.q"), cap = document.createElement("span"), ask = socket.querySelector("u"); cap.className = "w wlno"; cap.innerHTML = `<u>${word}</u>`; cap.firstElementChild.style.cssText = key.querySelector(".vw").style.cssText;
  socket.before(cap); ask.style.visibility = "hidden"; const mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; }, a = key.getBoundingClientRect(), b = cap.getBoundingClientRect(), from = `translate(${a.left - b.left}px,${mid(key.querySelector(".vw")) - mid(cap.firstElementChild)}px)`; // word on word
  FX.a(cap, [{ transform: from, easing: "cubic-bezier(.3,.9,.5,1)" }, { transform: "none", offset: .34 }, { transform: "none", offset: .62 }, { transform: "translateY(-5px) rotate(3deg)", offset: .7, easing: "cubic-bezier(.5,0,.8,.7)" }, { transform: from }], { duration: 500, fill: "forwards" });
  FX.a(key, [{ opacity: 0 }, { opacity: 0 }], { duration: 490 });
  FX.a(vq.querySelector(".wlk.open>i"), [{ transform: wlSlide(0), easing: "ease-out" }, { transform: wlSlide(.6), offset: .45 }, { transform: wlSlide(.54), offset: .58, easing: "ease-in" }, { transform: wlSlide(0) }], { duration: 350, delay: 80 });
  t(() => { const o = { duration: 130, fill: "forwards" }; cap.style.zIndex = 0; FX.a(cap, [{ opacity: 1 }, { opacity: 0 }], o); t(() => cap.remove(), 130); ask.style.visibility = ""; keyDrop(key); then(); }, 490);
}
// the reason on the wrong key is as large as fits on its one line, never under 13px
function wlTag(key) {
  const t = key.querySelector(".rtag"), r = document.createRange(); if (!t) return; r.selectNodeContents(t);
  const w = r.getBoundingClientRect().width, room = key.clientWidth - 16, size = parseFloat(getComputedStyle(t).fontSize);
  if (w > room) t.style.setProperty("font-size", Math.max(13, Math.floor(size * room / w * 2) / 2) + "px", "important");
}
