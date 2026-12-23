/* ABOUT THIS FILE
   Series: the numbers are tiles of one width, so the longest number sets one letter size for all of them.
   Four digits and up also use a narrower cut of the letter.
*/
function seriesFit(row) {
  if (!row || !row.isConnected || !row.children.length) return;
  const nums = [...row.querySelectorAll("u")]; nums.forEach(n => { n.style.fontSize = ""; n.style.fontVariationSettings = nums.some(m => m.textContent.length > 3) ? '"wdth" 88' : ""; });
  const k = Math.min(1, ...nums.map(n => (n.parentNode.clientWidth - 6) / Math.max(1, n.offsetWidth)));
  if (k < 1) { const fs = Math.max(11, Math.floor(parseFloat(getComputedStyle(nums[0]).fontSize) * k * 10) / 10) + "px"; nums.forEach(n => n.style.fontSize = fs); }
}
// Fit again when the phone turns or the fonts finish loading.
const seriesRefit = () => $$(".nums").forEach(seriesFit);
addEventListener("resize", seriesRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(seriesRefit);
