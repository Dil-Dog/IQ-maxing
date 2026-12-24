/* ABOUT THIS FILE
   Series: how high and how wide each step of the stair is and how large its digits are. A step stands higher when its number is higher: by its place among
   the numbers, not by its size, so 2 and 2000 still fit. The empty step has the full height until it is answered, so it says nothing.
    A step is as wide as its number is long; the empty step is always
   the same width, so it says nothing about the answer. The numbers shown share one digit size, and the cut of the digits (series-steps.css: --cut)
   is the same for all; only a long answer may get smaller, in its own step. The "?" is always full size.
*/
function seriesColumns(row, shown) {
  const w = x => Math.max(1.9, String(x).replace("-", "").length + (x < 0 ? 0.6 : 0)) + 0.55;
  row.style.setProperty("--m", shown.length + 1); row.classList.toggle("many", shown.length > 5); row.style.gridTemplateColumns = shown.map(x => `minmax(0,${w(x)}fr)`).join(" ") + " minmax(0,3.7fr)";
}
// --s: the height of a step in risers. --d: how many risers lie between it and the step before; .fall: it lies lower than that one
function seriesHeights(row, nums, done) {
  const steps = [...row.querySelectorAll(".n")], order = [...new Set(nums)].sort((a, b) => a - b), top = steps.length - 1, unit = top / Math.max(1, order.length - 1);
  const high = steps.map((el, i) => i < nums.length && (done || i < top) ? order.indexOf(nums[i]) * unit : top);
  steps.forEach((el, i) => { const d = i ? high[i] - high[i - 1] : 0; el.style.setProperty("--s", high[i].toFixed(2)); el.style.setProperty("--d", Math.abs(d).toFixed(2)); el.classList.toggle("fall", d < 0); });
}
function seriesFit(row) {
  if (!row || !row.isConnected || !row.children.length) return;
  const nums = [...row.querySelectorAll("u")], base = parseFloat(getComputedStyle(row).getPropertyValue("--fs")); nums.forEach(n => { n.style.fontSize = base + "px"; });
  const room = n => (n.parentNode.clientWidth - 6) / Math.max(1, n.offsetWidth), last = nums.pop();
  const all = Math.min(1, ...nums.map(room)), size = k => Math.floor(base * k * 10) / 10 + "px";
  const own = Math.min(last.closest(".ok,.rvl") ? all : 1.2, room(last)); // what you type is a little larger than the numbers
  nums.forEach(n => { n.style.fontSize = size(all); }); last.style.fontSize = size(own);
}
// Fit again when the phone turns or the fonts finish loading.
const seriesRefit = () => $$(".nums").forEach(seriesFit);
addEventListener("resize", seriesRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(seriesRefit);
