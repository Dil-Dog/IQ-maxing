/* ABOUT THIS FILE
   Greek theme: sky follows the time of day, podium crowns, torch on the days played.
*/
/* Greek round 13 (Dylan 2026-11-29): sky follows the time of day, podium crowns on the leaderboard,
   fluted columns for skill levels on Progress, a torch on the days-played number. All quiet; nothing loops except a soft flame flicker. */
(() => {
  const H = document.documentElement;
  /* 1. sky: dawn 5-8, day 8-17, dusk 17-20, night 20-5 (device clock) */
  let force = null;
  const tod = () => { const h = new Date().getHours(); return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night"; };
  const sky = () => { H.dataset.gktod = force || tod(); };
  Greek.sky = v => { force = v && v !== "auto" ? v : null; sky(); };
  sky(); setInterval(sky, 300000); document.addEventListener("visibilitychange", () => { if (!document.hidden) sky(); });

  /* small art */
  const CROWN = c => `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="${c[0]}">${[0, 1, 2, 3, 4].map(i => { const a = 222 - i * 24, r = 13.2, x = 16 + 1.1 * r * Math.cos(a * Math.PI / 180), y = 16.5 - r * Math.sin(a * Math.PI / 180);
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="1.8" ry="3.500" transform="rotate(${(90 - a + 20).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/><ellipse cx="${(32 - x).toFixed(1)}" cy="${y.toFixed(1)}" rx="1.8" ry="3.500" transform="rotate(${(-(90 - a + 20)).toFixed(0)} ${(32 - x).toFixed(1)} ${y.toFixed(1)})" fill="${c[1]}"/>`; }).join("")}</g>
      <path d="M11 28.6c2.600 1.200 7.400 1.200 10 0" stroke="${c[1]}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
  const MET = { 1: ["#E2B24A", "#B8862B"], 2: ["#C9CCD2", "#9EA3AC"], 3: ["#C98A55", "#9C6436"] };
  // a column lit from above and from the left: six flutes round a drum, a capital with a lit top, a round foot
  const COL = `<svg viewBox="0 0 24 60" preserveAspectRatio="none" aria-hidden="true" class="sh"><rect width="24" height="60" fill="#E9E3D5"/>${[["#D9D1BF", 1.2, 1.6], ["#FFFDF7", 2.8, 2.4], ["#CFC6B2", 5.2, .8], ["#FBF8F0", 6, 3.4], ["#C6BCA6", 9.4, 1], ["#F1ECE0", 10.4, 3.4], ["#BAAF97", 13.8, 1.1], ["#DDD5C4", 14.9, 3], ["#A99D84", 17.9, 1.1], ["#C6BCA7", 19, 2.4], ["#95896F", 21.4, .8], ["#AFA48C", 22.2, 1.8]].map(([c, x, w]) => `<rect x="${x}" width="${w}" height="60" fill="${c}"/>`).join("")}</svg>`;
  const CAP = `<svg viewBox="0 0 44 16" aria-hidden="true" class="cap"><path d="M2.500 0H41.500L44 3H0Z" fill="#FFFEFA"/><path d="M0 3H44V8H0Z" fill="#E6DFD0"/><path d="M33 3H44V8H33Z" fill="#C3B8A2"/><path d="M2 8H42C41 11.500 37.500 14 36 14H8C6.500 14 3 11.500 2 8Z" fill="#D8CFBC"/><path d="M29 8H42C41 11.500 37.500 14 36 14H27.500C29 12.500 29.500 10 29 8Z" fill="#A99D84"/><path d="M2 8H42L41.500 9.500H2.500Z" fill="#93876D"/><path d="M8 14H36V16H8Z" fill="#B0A48B"/></svg>`;
  const BASE = `<svg viewBox="0 0 44 10" aria-hidden="true" class="base"><path d="M8 0H36C38.500 0 39 4 36.500 4H7.500C5 4 5.500 0 8 0Z" fill="#F4F0E6"/><path d="M28 0H36C38.500 0 39 4 36.500 4H28.500Z" fill="#B9AE97"/><path d="M4 4H40L42 5.500H2Z" fill="#FFFEFA"/><path d="M2 5.500H42V10H2Z" fill="#DDD5C4"/><path d="M31 5.500H42V10H31Z" fill="#B3A78F"/></svg>`;
  const TORCH = `<svg viewBox="0 0 24 44" aria-hidden="true"><g class="fl"><path d="M12 2c4 6 7 9 7 14a7 7 0 0 1-14 0c0-4 3-6 4-10 1 3 2 4 3 4 0-3-1-5 0-8z" fill="#F2A93B"/><path d="M12 9c2.6 3.6 4 5.6 4 8.2a4 4 0 0 1-8 0c0-2.2 1.6-3.6 2.3-5.6.6 1.4 1.2 2 1.7 2 0-1.7-.5-3 0-4.6z" fill="#FBE27A"/></g>
    <g class="sm"><path d="M12 22c-2-3 2-5 0-8" stroke="#B9B2A4" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>
    <path d="M4 22h16l-2 5H6z" fill="#D9A441"/><path d="M14 22h6l-2 5h-4z" fill="#B7832B"/><path d="M7 27h10l-2.4 15h-5.2z" fill="#8A5A34"/><path d="M12.5 27h4.5l-2.4 15h-2.1z" fill="#6B4327"/><rect x="6" y="30" width="12" height="2" fill="#D9A441"/></svg>`;

  const deco = () => {
    if (H.dataset.skin !== "greek") return;
    /* 2. podium */
    document.querySelectorAll("#app :is(.lbrows li,.tdline,.pod li):not([data-gkp])").forEach(li => {
      li.dataset.gkp = 1; const rk = li.querySelector(".rk"), n = rk && +rk.textContent.trim();
      if (MET[n]) { li.classList.add("gkpod", "gkp" + n); rk.innerHTML = CROWN(MET[n]) + `<b>${n}</b>`; rk.setAttribute("aria-label", "Rank " + n); }
    });
    /* 3. columns: level = rounds / 10 (the Trials rule), shaft grows to Level 10 */
    document.querySelectorAll(".pskills .psk:not([data-gkc])").forEach(a => {
      a.dataset.gkc = 1; const m = (a.querySelector("span") || {}).textContent; const r = m ? parseInt(m.replace(/[^\d]/g, ""), 10) || 0 : 0;
      const lv = Math.floor(r / 10), f = Math.min(1, lv / 10);
      a.insertAdjacentHTML("beforeend", `<i class="gkcol" style="--f:${f}" aria-label="Level ${lv}">${CAP}<span class="shaft">${COL}</span>${BASE}<small>Lv ${lv}</small></i>`);
    });
    /* 4. torch on the days played (grows at 1, 7 and 30 days) */
    const bs = document.querySelector(".h2inst .bigst");
    if (bs) { const n = +(bs.querySelector("b") || {}).dataset?.final || 0, s = n <= 0 ? 0 : n < 7 ? 1 : n < 30 ? 2 : 3;
      let t = bs.querySelector(".gktorch"); const lab = bs.querySelector("span"); if (!t && lab) { lab.insertAdjacentHTML("afterbegin", `<i class="gktorch">${TORCH}</i>`); t = bs.querySelector(".gktorch"); }
      if (t)
      t.dataset.s = s; }
  };
  new MutationObserver(() => { try { deco(); } catch (e) {} }).observe(document.getElementById("app"), { childList: true, subtree: true });
  const p0 = Greek.paint; Greek.paint = function () { const r = p0.apply(this, arguments); try { deco(); } catch (e) {} return r; };
  deco();
})();

