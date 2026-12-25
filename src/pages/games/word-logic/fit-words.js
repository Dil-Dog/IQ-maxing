/* ABOUT THIS FILE
   Word Logic: every word on one line, in one lettering and one size for the whole round (--vbw: the width of the letters, --vbx: their size; word-plates.css and word-strap.css), so nothing jumps from question to question.
   Only a word too long for its card is set smaller, by itself. It is measured against the narrowest of cap, key and socket, so it looks the same in all of them and the socket gives nothing away.
*/
function vbFit(root) {
  const keys = root ? [...root.querySelectorAll(".vopts .vw")] : []; if (!keys.length) return;
  const caps = [...root.querySelectorAll(".vq.veq .w:not(.q) u")], socket = root.querySelector(".vq.veq .w.q"), all = [...keys, ...caps];
  const num = (el, p) => parseFloat(getComputedStyle(el).getPropertyValue(p)) || 0, room = box => box.clientWidth - num(box, "padding-left") - num(box, "padding-right");
  const wd = num(keys[0], "--vbw") || 62, size = num(keys[0], "--vbx") || 36, least = Math.min(...[keys[0].parentNode, socket, caps[0] && caps[0].parentNode].filter(Boolean).map(room));
  all.concat(socket ? socket.firstElementChild : []).forEach(el => { el.style.fontVariationSettings = `"wdth" ${wd}`; el.style.fontSize = size + "px"; });
  const wide = all.map(el => el.offsetWidth); all.forEach((el, i) => { if (wide[i] > least) el.style.fontSize = Math.floor(size * least / wide[i] * 10) / 10 - .1 + "px"; });
}
let vbFitRoot = null;
const vbRefit = () => { if (vbFitRoot && vbFitRoot.isConnected && !vbFitRoot.querySelector(".vopts.shut")) vbFit(vbFitRoot); };
addEventListener("resize", vbRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(vbRefit);
