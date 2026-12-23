/* ABOUT THIS FILE
   Word Logic: every word on one line, and one letter size for the whole question, so a cap looks the same on its key and in its socket.
   Long words first get a slightly narrower cut of the letter, then a smaller size. In Analogies the two columns are equal, or share the width by their longest words;
   the socket is wide enough for any of the four answers, so its size gives nothing away.
*/
const VB_CUTS = [104, 92, 80, 70]; // how wide the letters are cut: close together, so every question looks like the same type
function vbFit(root) {
  const keys = root ? [...root.querySelectorAll(".vopts .vw")] : []; if (!keys.length) return;
  const vq = root.querySelector(".vq.veq"), caps = vq ? [...vq.querySelectorAll(".w u")] : [], all = [...keys, ...caps];
  const css = (el, p) => parseFloat(getComputedStyle(el)[p]) || 0, wide = els => Math.max(...els.map(el => el.offsetWidth));
  all.forEach(el => { el.style.fontSize = ""; });
  const base = css(keys[0], "fontSize"), want = base * 0.8, btn = keys[0].parentNode, room = btn.clientWidth - css(btn, "paddingLeft") - css(btn, "paddingRight");
  // the two columns: equal, if a cut that is not too narrow lets every word in at a good size; else shared by the longest words
  const vp = vq && vq.querySelector(".vp"), pad = vq ? css(caps[0].parentNode, "paddingLeft") * 2 : 0, all2 = vq ? vp.clientWidth - css(vp, "columnGap") - 2 * pad : 0;
  let k = 1, a = 1, b = 1;
  const tryCuts = (cuts, even) => cuts.some(cut => {
    all.forEach(el => { el.style.fontVariationSettings = `"wdth" ${cut}`; });
    k = Math.min(1, room / wide(keys));
    if (vq) { a = wide([caps[0], caps[2]]); b = wide([caps[1], ...keys]); k = Math.min(k, all2 / (even ? 2 * Math.max(a, b) : a + b)); }
    return base * k >= (even ? want * 0.8 : want);
  });
  const even = tryCuts(VB_CUTS.slice(0, 3), true); if (!even) tryCuts(VB_CUTS, false);
  const fs = Math.max(10, Math.floor(base * k * 10) / 10 - 0.1);
  all.forEach(el => { el.style.fontSize = fs + "px"; });
  if (vq) { const spare = even ? 0 : Math.max(0, all2 - (a + b) * k) / 2; vq.style.setProperty("--c1", even ? "1fr" : a * k + pad + spare + "fr"); vq.style.setProperty("--c2", even ? "1fr" : b * k + pad + spare + "fr"); }
}
let vbFitRoot = null;
const vbRefit = () => { if (vbFitRoot && vbFitRoot.isConnected && !vbFitRoot.querySelector(".vopts.shut")) vbFit(vbFitRoot); };
addEventListener("resize", vbRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(vbRefit);
