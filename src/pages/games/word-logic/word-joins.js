/* ABOUT THIS FILE
   Word Logic: how words are joined. WL_LINK is one steel link (drawn in themes/lab/screens/word-plates.css). In Odd one out, wlClose() makes the
   four words that belong close up on the rail and clip together while the odd one drops off its end.
*/
const WL_LINK = '<i class="wlk" aria-hidden="true"><i></i></i>';
function wlClose(vo, oddKey) {
  const all = [...vo.children], small = innerHeight <= 620, H = all[0].offsetHeight, top = all[0].offsetTop, last = all[all.length - 1].offsetTop, step = H + 3, move = FX.ok() ? 260 : 0;
  const go = (el, to) => { el.style.transform = to; if (move) FX.a(el, [{ transform: "none" }, { transform: to }], { duration: move, easing: "cubic-bezier(.3,.9,.4,1)" }); };
  const tops = all.map(el => el.offsetTop); let k = 0;
  all.forEach((el, i) => { if (el === oddKey) { el.classList.add("off"); go(el, `translate(${small ? 2 : 5}px,${last - tops[i]}px) rotate(${small ? 1.2 : 2}deg)`); } else go(el, `translateY(${top + step * k++ - tops[i]}px)`); });
  vo.style.setProperty("--four", (top + step * 4 + 6) / vo.offsetHeight); vo.classList.add("shut");
  // three seams, a link on each rail
  for (let s = 1; s < 4; s++) for (const side of ["l", "r"]) {
    const c = document.createElement("i"); c.className = "wlclip " + side; c.setAttribute("aria-hidden", "true"); c.style.top = top + step * s - 1.5 + "px"; vo.append(c);
    if (move) FX.a(c, [{ transform: "scale(1.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 90, delay: 200, fill: "backwards" });
  }
}
