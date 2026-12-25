/* ABOUT THIS FILE
   Word Logic: every word on one line, in one lettering for the whole question, so a cap looks the same on its key and in its socket. There are three letter
   sizes (--vbx, --vbl and --vbs in word-plates.css and word-strap.css): the largest whose longest word fits. Inside a size only the width of the letters changes, so the
   longest word fills its card. All four answers count, so the socket gives nothing away.
*/
const VB_WD = [62, 100]; // the narrowest and the widest cut of the letter
function vbFit(root) {
  const keys = root ? [...root.querySelectorAll(".vopts .vw")] : []; if (!keys.length) return;
  const caps = [...root.querySelectorAll(".vq.veq .w:not(.q) u")], socket = root.querySelector(".vq.veq .w.q u"), all = socket ? [...keys, ...caps, socket] : keys;
  const num = (el, p) => parseFloat(getComputedStyle(el).getPropertyValue(p)) || 0, wide = els => Math.max(...els.map(el => el.offsetWidth)), room = box => box.clientWidth - num(box, "padding-left") - num(box, "padding-right");
  const set = (size, wd) => all.forEach(el => { el.style.fontSize = size + "px"; el.style.fontVariationSettings = `"wdth" ${wd}`; });
  // how much of its room the longest word takes: 1 = all of it
  const need = () => Math.max(wide(keys) / room(keys[0].parentNode), ...(socket ? [wide(keys) / room(socket.parentNode), wide(caps) / room(caps[0].parentNode)] : []));
  const at = (size, wd) => { set(size, wd); return need(); }, [lo, hi] = VB_WD, sizes = ["--vbx", "--vbl", "--vbs"].map(p => num(keys[0], p));
  let size = sizes[0], n = at(size, lo); for (const s of sizes.slice(1)) if (n > 1) n = at(size = s, lo);
  if (n > 1) return set(Math.floor(size / n * 10) / 10 - .1, lo); // a very long word
  const m = at(size, hi); set(size, m <= 1 ? hi : Math.max(lo, Math.floor(lo + (hi - lo) * (1 - n) / (m - n)) - 1));
}
let vbFitRoot = null;
const vbRefit = () => { if (vbFitRoot && vbFitRoot.isConnected && !vbFitRoot.querySelector(".vopts.shut")) vbFit(vbFitRoot); };
addEventListener("resize", vbRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(vbRefit);
