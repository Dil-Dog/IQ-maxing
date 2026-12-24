/* ABOUT THIS FILE
   Word Logic: every word on one line, in one cut of the letter in every question (word-plates.css sets it), and one letter size for the whole question,
   so a cap looks the same on its key and in its socket. Only the size changes: the longest word decides. In Analogies the two columns are always equal,
   and all four answers count for the size, so the socket gives nothing away.
*/
function vbFit(root) {
  const keys = root ? [...root.querySelectorAll(".vopts .vw")] : []; if (!keys.length) return;
  const caps = [...root.querySelectorAll(".vq.veq .w:not(.q) u")], socket = root.querySelector(".vq.veq .w.q u"), all = socket ? [...keys, ...caps, socket] : keys;
  const css = (el, p) => parseFloat(getComputedStyle(el)[p]) || 0, wide = els => Math.max(...els.map(el => el.offsetWidth)), room = box => box.clientWidth - css(box, "paddingLeft") - css(box, "paddingRight");
  all.forEach(el => { el.style.fontSize = ""; });
  let k = Math.min(1, room(keys[0].parentNode) / wide(keys));
  if (socket) k = Math.min(k, room(socket.parentNode) / wide(keys), room(caps[0].parentNode) / wide(caps));
  const fs = Math.floor(css(keys[0], "fontSize") * k * 10) / 10 - 0.1;
  all.forEach(el => { el.style.fontSize = fs + "px"; });
}
let vbFitRoot = null;
const vbRefit = () => { if (vbFitRoot && vbFitRoot.isConnected && !vbFitRoot.querySelector(".vopts.shut")) vbFit(vbFitRoot); };
addEventListener("resize", vbRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(vbRefit);
