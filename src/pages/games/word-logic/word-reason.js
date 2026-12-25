/* ABOUT THIS FILE
   Word Logic: the reason after an answer, in the line above the words. One sentence of two halves; the line breaks between the halves (wlHalves), and a half that is a little too long makes both a step smaller (wlFitWhy).
   Odd one out: wlReason() leaves out what the bar over the four already says. The same words stand under the odd word in the list at the end (word-end.js). Listed by word-logic.js.
*/
const wlReason = why => { const m = why.match(/^Four [^.]*\. (.*)$/); return m && !/ (not|none|can)$/.test(m[1]) ? m[1] : why; };
const wlHalves = why => { const m = why.match(/^(.*?[.,]) (.*)$/) || why.match(/^(.*?) (and .*)$/); return m ? `<span class="wls">${m[1]}</span> <span class="wls">${m[2]}</span>` : why; };
function wlFitWhy(line) {
  const why = line.querySelector(".ans-why"), halves = [...line.querySelectorAll(".wls")]; if (!halves.length) return;
  const wide = () => { halves.forEach(h => h.style.whiteSpace = "nowrap"); return Math.max(...halves.map(h => h.offsetWidth)); }, room = line.getBoundingClientRect().right - parseFloat(getComputedStyle(line).paddingRight) - why.getBoundingClientRect().left, size = parseFloat(getComputedStyle(why).fontSize), w = wide();
  if (w > room) why.style.setProperty("font-size", Math.max(15, Math.floor(size * room / w * 2) / 2 - .5) + "px", "important");
  if (w > room && wide() > room) halves.forEach(h => { h.className = ""; h.style.whiteSpace = ""; h.textContent = h.textContent.replace(/\b(an?|the|of|to|is|in|on) /g, "$1\u00a0"); }); // still too long: it breaks where it must, but never after a small word
}
