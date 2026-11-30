/* ABOUT THIS FILE
   Word Logic: shrink each word until it fits on one line.
*/
// v66: fit each Word Logic word on one line. Step the font size down (to 60%, at least 12px);
// if it still doesn't fit (very narrow phones), switch to the narrower cut with no tracking and shrink to 10px.
function vbFit(root) {
  if (!root) return;
  const over = el => el.scrollWidth > el.clientWidth + 0.5;
  const shrink = (el, fs, min) => {
    for (let n = 0; n < 10 && over(el) && fs > min; n++) {
      fs = Math.max(min, Math.floor(fs * el.clientWidth / el.scrollWidth * 10) / 10 - 0.3);
      el.style.fontSize = fs + "px";
    }
    return fs;
  };
  root.querySelectorAll(".vq .w, .vopts .vw").forEach(el => {
    el.style.fontSize = el.style.letterSpacing = el.style.fontVariationSettings = "";
    const base = parseFloat(getComputedStyle(el).fontSize);
    const fs = shrink(el, base, Math.max(12, base * 0.6));
    if (over(el)) { el.style.fontVariationSettings = '"wdth" 100'; el.style.letterSpacing = "0"; shrink(el, fs, 10); }
  });
}
let vbFitRoot = null;
addEventListener("resize", () => { if (vbFitRoot && vbFitRoot.isConnected) vbFit(vbFitRoot); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (vbFitRoot && vbFitRoot.isConnected) vbFit(vbFitRoot); });

