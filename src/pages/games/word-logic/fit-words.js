/* ABOUT THIS FILE
   Word Logic: every word on one line, and one letter size for the whole question, so a cap looks the same on its key and in its socket.
   Long words first get a narrower cut of the letter, then a smaller size. In Analogies the two columns share the width by their longest words;
   the socket is wide enough for any of the four answers, so its size gives nothing away.
*/
const VB_CUTS = [118, 104, 90, 78, 68]; // how wide the letters are cut
function vbFit(root) {
  const keys = root ? [...root.querySelectorAll(".vopts .vw")] : []; if (!keys.length) return;
  const vq = root.querySelector(".vq.veq"), caps = vq ? [...vq.querySelectorAll(".w u")] : [], all = [...keys, ...caps];
  const css = (el, p) => parseFloat(getComputedStyle(el)[p]) || 0, wide = els => Math.max(...els.map(el => el.offsetWidth));
  all.forEach(el => { el.style.fontSize = ""; });
  const base = css(keys[0], "fontSize"), want = Math.min(base, 21), btn = keys[0].parentNode, room = btn.clientWidth - css(btn, "paddingLeft") - css(btn, "paddingRight");
  let a, b, free, k;
  for (const cut of VB_CUTS) {
    all.forEach(el => { el.style.fontVariationSettings = `"wdth" ${cut}`; });
    k = Math.min(1, room / wide(keys));
    if (vq) { // [first, second, third, socket]
      const w = caps[0].parentNode, pad = css(w, "paddingLeft") + css(w, "paddingRight");
      a = wide([caps[0], caps[2]]); b = wide([caps[1], ...keys]); free = vq.querySelector(".vp").clientWidth - 8 - 2 * pad;
      k = Math.min(k, free / (a + b)); a = a * k + pad; b = b * k + pad;
    }
    if (base * k >= want) break;
  }
  const fs = Math.max(10, Math.floor(base * k * 10) / 10 - 0.1);
  all.forEach(el => { el.style.fontSize = fs + "px"; });
  if (vq) { const spare = Math.max(0, vq.querySelector(".vp").clientWidth - 8 - a - b) / 2; vq.style.setProperty("--c1", a + spare + "fr"); vq.style.setProperty("--c2", b + spare + "fr"); }
}
let vbFitRoot = null;
const vbRefit = () => { if (vbFitRoot && vbFitRoot.isConnected && !vbFitRoot.querySelector(".vopts.shut")) vbFit(vbFitRoot); };
addEventListener("resize", vbRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(vbRefit);
