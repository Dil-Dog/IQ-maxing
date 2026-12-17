/* ABOUT THIS FILE
   The big days-played number on Today flips up from 0 (it showed the streak until v169).
*/
/* v64: the big streak number flips up from 0, fast at first, slowing for the last few, landing on today's number */
(() => {
  const KEY = "iqmax.streakflip";
  const run = b => {
    if (b.dataset.flipped) return; b.dataset.flipped = "1";
    const n = parseInt(b.textContent, 10); if (!(n > 0)) return;
    let seen = null; try { seen = sessionStorage.getItem(KEY); } catch (e) {}
    if (seen === String(n) || reduced) return;
    try { sessionStorage.setItem(KEY, String(n)); } catch (e) {}
    const start = Math.max(0, n - 24), steps = n - start, slow = [130, 210, 320, 460];
    const delays = Array.from({ length: steps }, (_, i) => { const fromEnd = steps - 1 - i; return fromEnd < slow.length ? slow[slow.length - 1 - fromEnd] : 55; });
    b.classList.add("sflip"); b.innerHTML = `<i class="n">${start}</i>`;
    let cur = start, k = 0;
    const step = () => {
      if (!b.isConnected) return;
      const d = delays[k++], o = cur; cur++;
      b.style.setProperty("--fd", Math.max(90, Math.min(420, d * .9)) + "ms");
      b.innerHTML = `<i class="o">${o}</i><i class="n">${cur}</i>`;
      if (k >= steps - 3) { try { Sound.play(cur === n ? "good" : "tap"); } catch (e) {} }
      if (cur < n) setTimeout(step, delays[k]); else setTimeout(() => { if (b.isConnected) { b.classList.remove("sflip"); b.textContent = n; } }, 700);
    };
    setTimeout(step, 500);
  };
  const fit = () => document.querySelectorAll(".bigst").forEach(w => { const b = w.querySelector("b"); if (!b) return; const n = parseInt(b.dataset.final || b.textContent, 10); w.dataset.d = String(isNaN(n) ? 1 : n).length; });
  const scan = () => { document.querySelectorAll(".bigst b:not([data-flipped])").forEach(b => { b.dataset.final = parseInt(b.textContent, 10); run(b); }); fit(); };
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();

