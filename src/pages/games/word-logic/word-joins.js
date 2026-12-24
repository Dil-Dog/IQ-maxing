/* ABOUT THIS FILE
   Word Logic: how words are joined. WL_LINK is one steel link (drawn in themes/lab/screens/word-plates.css). In Odd one out the five plates hang on
   rails (wlHang: rails and hooks, looks in word-rail.css). wlClose() lets the odd one drop off its hook and brings the four that belong together, a link on every seam.
*/
const WL_LINK = '<i class="wlk" aria-hidden="true"><i></i></i>';
const wlHang = '<i class="wlrail"></i>'.repeat(3) + ["1/1", "1/2", "2/1/3/3", "3/1", "3/2"].map(a => `<b class="wlhook" style="grid-area:${a}" aria-hidden="true"></b>`).join("");
function wlClose(vo, oddKey) {
  const all = [...vo.querySelectorAll("button")], hooks = [...vo.querySelectorAll(".wlhook")], odd = all.indexOf(oddKey), move = FX.ok() ? 260 : 0;
  const box = all.map(el => ({ x: el.offsetLeft, y: el.offsetTop })), W = all[0].offsetWidth, H = all[0].offsetHeight, gap = box[1].x - W - box[0].x, low = box[0].y + H + gap;
  const go = (el, to, ease) => { el.style.transform = to; if (move) FX.a(el, [{ transform: "none" }, { transform: to }], { duration: move, easing: ease }); };
  // four places, two by two, under the top rail. Whoever hangs in one stays; the middle plate takes the place that is left
  const seats = [box[0], box[1], { x: box[3].x, y: low }, { x: box[4].x, y: low }], seat = [0, 1, odd === 2 ? -1 : [0, 1, 2, 2, 3][odd], 2, 3];
  all.forEach((el, i) => {
    if (i === odd) return;
    const to = seats[seat[i]]; go(el, `translate(${to.x - box[i].x}px,${to.y - box[i].y}px)`, "cubic-bezier(.3,.9,.4,1)");
  });
  oddKey.classList.add("off"); hooks[odd].classList.add("bare"); hooks[2].classList.add("gone");
  const mid = box[0].x + (box[1].x + W - box[0].x) / 2 - W / 2, floor = vo.clientHeight - H - 4;
  go(oddKey, `translate(${mid - box[odd].x}px,${floor - box[odd].y}px) rotate(-4deg)`, "cubic-bezier(.5,0,.75,.6)");
  vo.classList.add("shut");
  const link = (x, y, up) => {
    const c = document.createElement("i"); c.className = "wlclip" + (up ? " up" : ""); c.setAttribute("aria-hidden", "true"); c.style.left = x + "px"; c.style.top = y + "px"; vo.append(c);
    if (move) FX.a(c, [{ transform: "scale(1.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 90, delay: 200, fill: "backwards" });
  };
  const seam = box[0].x + W + gap / 2, mids = [box[0].y + H * .87, low + H * .87];
  mids.forEach(y => link(seam, y)); [box[0], box[1]].forEach(b => link(b.x + W / 2, low - gap / 2, true));
}
