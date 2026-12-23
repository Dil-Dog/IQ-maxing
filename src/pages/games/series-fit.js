/* ABOUT THIS FILE
   Series: the numbers are tiles of one width, so the longest number sets one digit size for all of them.
   The cut of the digits is the same for every number (number-tiles.css: --cut); long numbers only get smaller. There are always 7px free on both sides.
*/
function seriesFit(row) {
  if (!row || !row.isConnected || !row.children.length) return;
  const nums = [...row.querySelectorAll("u")]; nums.forEach(n => { n.style.fontSize = ""; });
  const base = parseFloat(getComputedStyle(nums[0]).fontSize), k = Math.min(1, ...nums.map(n => (n.parentNode.clientWidth - 14) / Math.max(1, n.offsetWidth)));
  if (k < 1) { const fs = Math.max(11, Math.floor(base * k * 10) / 10) + "px"; nums.forEach(n => { n.style.fontSize = fs; }); }
}
// Fit again when the phone turns or the fonts finish loading.
const seriesRefit = () => $$(".nums").forEach(seriesFit);
addEventListener("resize", seriesRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(seriesRefit);
