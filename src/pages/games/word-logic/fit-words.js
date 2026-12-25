/* ABOUT THIS FILE
   Word Logic: every word on one line, in one lettering for the whole question, so a cap looks the same on its key and in its socket. The width of the letters is one and the same for the whole round
   (--vbw). Odd one out has one letter size for the whole game: it fits every word of the list but the longest one, which has its question made smaller (vbList()). Analogies: there are three letter sizes (--vbx, --vbl and --vbs; all in word-plates.css and word-strap.css): the largest whose longest word fits. All answers count, so the socket gives nothing away.
*/
let vbLong = "";
const vbList = () => vbLong || (vbLong = [...new Set(VB.odd.flat().flatMap(x => [...x.fit, x.ans]))].sort((a, b) => b.length - a.length).slice(1, 30).join("<br>"));
function vbFit(root) {
  const keys = root ? [...root.querySelectorAll(".vopts .vw")] : []; if (!keys.length) return;
  const caps = [...root.querySelectorAll(".vq.veq .w:not(.q) u")], socket = root.querySelector(".vq.veq .w.q u"), all = socket ? [...keys, ...caps, socket] : keys;
  const num = (el, p) => parseFloat(getComputedStyle(el).getPropertyValue(p)) || 0, wide = els => Math.max(...els.map(el => el.offsetWidth)), room = box => box.clientWidth - num(box, "padding-left") - num(box, "padding-right");
  const set = (size, wd) => all.forEach(el => { el.style.fontSize = size + "px"; el.style.fontVariationSettings = `"wdth" ${wd}`; });
  // how much of its room the longest word takes: 1 = all of it
  const need = () => Math.max(wide(keys) / room(keys[0].parentNode), ...(socket ? [wide(keys) / room(socket.parentNode), wide(caps) / room(caps[0].parentNode)] : []));
  const wd = num(keys[0], "--vbw") || 62, sizes = ["--vbx", "--vbl", "--vbs"].map(p => num(keys[0], p)), at = size => { set(size, wd); return need(); };
  if (!socket) { // as if the list's own words stood on the first key
    const w = keys[0], was = w.innerHTML; set(sizes[0], wd); w.innerHTML = vbList(); const all = w.offsetWidth; w.innerHTML = was; sizes[0] = Math.min(sizes[0], Math.floor(sizes[0] * room(w.parentNode) / all * 2) / 2); sizes.length = 1;
  }
  let size = sizes[0], n = at(size); for (const s of sizes.slice(1)) if (n > 1) n = at(size = s);
  if (n > 1) set(Math.floor(size / n * 10) / 10 - .1, wd); // a very long word
}
let vbFitRoot = null;
const vbRefit = () => { if (vbFitRoot && vbFitRoot.isConnected && !vbFitRoot.querySelector(".vopts.shut")) vbFit(vbFitRoot); };
addEventListener("resize", vbRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(vbRefit);
