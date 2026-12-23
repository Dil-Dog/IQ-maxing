/* ABOUT THIS FILE
   Series: the numbers are tiles of one width, so the longest number sets one digit size for all of them.
   Long numbers get a narrower cut of the digits first, so they stay tall; only then a smaller size.
*/
function seriesFit(row) {
  if (!row || !row.isConnected || !row.children.length) return;
  const nums = [...row.querySelectorAll("u")]; nums.forEach(n => { n.style.fontSize = ""; });
  const base = parseFloat(getComputedStyle(nums[0]).fontSize); let k;
  for (const cut of [112, 98, 86, 74, 64]) {
    nums.forEach(n => { n.style.fontVariationSettings = `"wdth" ${cut}`; });
    k = Math.min(1, ...nums.map(n => (n.parentNode.clientWidth - 6) / Math.max(1, n.offsetWidth)));
    if (k > 0.76) break;
  }
  if (k < 1) { const fs = Math.max(11, Math.floor(base * k * 10) / 10) + "px"; nums.forEach(n => { n.style.fontSize = fs; }); }
}
// Fit again when the phone turns or the fonts finish loading.
const seriesRefit = () => $$(".nums").forEach(seriesFit);
addEventListener("resize", seriesRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(seriesRefit);
