/* ABOUT THIS FILE
   The 'Level n of m' strip shown in level-based games.
*/
const lvStrip = (n, of) => `<div class="lvstrip" aria-label="Level ${n} of ${of}"><span>Level ${n} of ${of}</span><span class="tiers">${Array.from({ length: of }, (_, k) => `<i class="${k < n ? "on" : ""}"></i>`).join("")}</span></div>`;
