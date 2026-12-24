/* ABOUT THIS FILE
   Series: how wide each step of the stair is and how large its digits are. A step is as wide as its number is long; the empty step is always
   the same width, so it says nothing about the answer. The numbers shown share one digit size, and the cut of the digits (series-steps.css: --cut)
   is the same for all; only a long answer may get smaller, in its own step. The "?" is always full size.
*/
function seriesColumns(row, shown) {
  const w = x => Math.max(1.9, String(x).replace("-", "").length + (x < 0 ? 0.6 : 0)) + 0.55;
  row.style.setProperty("--m", shown.length + 1); row.style.gridTemplateColumns = shown.map(x => `minmax(0,${w(x)}fr)`).join(" ") + " minmax(0,3.7fr)";
}
function seriesFit(row) {
  if (!row || !row.isConnected || !row.children.length) return;
  const nums = [...row.querySelectorAll("u")]; nums.forEach(n => { n.style.fontSize = ""; });
  const base = parseFloat(getComputedStyle(nums[0]).fontSize), room = n => (n.parentNode.clientWidth - 10) / Math.max(1, n.offsetWidth), last = nums.pop();
  const all = Math.min(1, ...nums.map(room)), size = k => Math.floor(base * k * 10) / 10 + "px";
  const own = last.textContent === "?" ? 1 : Math.min(all, room(last)); nums.forEach(n => { n.style.fontSize = size(all); }); last.style.fontSize = size(own);
}
// Fit again when the phone turns or the fonts finish loading.
const seriesRefit = () => $$(".nums").forEach(seriesFit);
addEventListener("resize", seriesRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(seriesRefit);
