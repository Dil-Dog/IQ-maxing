/* ABOUT THIS FILE
   Series: keeps long numbers on one line. The number tiles and the answer box
   shrink their font when the numbers have many digits (v165, a friend's playtest).
*/
// Shrink every tile in the number row by the same amount until the row fits its plate.
function seriesFit(row) {
  if (!row || !row.isConnected || !row.children.length) return;
  const spans = [...row.children];
  spans.forEach(s => { s.style.fontSize = s.style.paddingLeft = s.style.paddingRight = ""; });
  const cs = getComputedStyle(row), gap = parseFloat(cs.columnGap) || 0;
  const avail = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const need = () => spans.reduce((w, s) => w + s.getBoundingClientRect().width, 0) + gap * (spans.length - 1);
  const first = getComputedStyle(spans[0]), base = parseFloat(first.fontSize), pad = parseFloat(first.paddingLeft);
  let k = 1;
  for (let n = 0; n < 8 && need() > avail + 0.5 && k > 0.4; n++) {
    k = Math.max(0.4, k * avail / need() - 0.01);
    spans.forEach(s => { s.style.fontSize = base * k + "px"; s.style.paddingLeft = s.style.paddingRight = Math.max(3, pad * k) + "px"; });
  }
}
// Shrink the answer box's font when the typed number is too wide for it.
function seriesFitAns(inp) {
  if (!inp || !inp.isConnected) return;
  inp.style.fontSize = "";
  if (!inp.value) return;
  const cs = getComputedStyle(inp), probe = document.createElement("span");
  probe.textContent = inp.value;
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
  probe.style.font = cs.font; probe.style.fontVariationSettings = cs.fontVariationSettings; probe.style.letterSpacing = cs.letterSpacing;
  document.body.appendChild(probe);
  const w = probe.getBoundingClientRect().width;
  probe.parentNode.removeChild(probe);
  const avail = inp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 6;
  if (w > avail) inp.style.fontSize = Math.max(12, parseFloat(cs.fontSize) * avail / w) + "px";
}
// Fit again when the phone turns or the fonts finish loading.
function seriesRefit() { $$(".seq").forEach(seriesFit); if ($(".seq")) seriesFitAns($("#ea")); }
addEventListener("resize", seriesRefit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(seriesRefit);
