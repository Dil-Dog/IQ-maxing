/* ABOUT THIS FILE
   Ink: how the wet word is drawn. inkDrip() is one drip as a shape; word and drips are filled as one outline, so ink leaves a letter in a curve with no seam.
   inkGloss() is the light: every letter has its own bright curve near the top, as if each were a thick bead of ink. INK_POOL is the puddle.
   Used by ink.js, which lists it. The letters and the places of the drips: ink-words.js. Looks: themes/lab/screens/ink-word.css.
*/
// clockwise, like the letters, so the two shapes add up. h = the foot of the letters
function inkDrip([x0, x1, c, end, r, edge = 0, up = 0], h) {
  const n = r * 0.7, b = end - r, room = b - h, f = v => +v.toFixed(1);
  // one side, from the letter's foot to the neck: a stem's edge runs straight down first, a flat foot turns in a round corner
  const side = (x, k, on) => { const g = Math.abs(k - x), y = h + Math.min(room * 0.62, on ? 12 + g * 1.6 : Math.max(5, g * 0.95)); return { y, c: on ? [x, h + (y - h) * 0.55, k, h + (y - h) * 0.45] : [x + (k - x) * 0.62, h, k, h + (y - h) * 0.3] }; };
  const R = side(x1, c + n, edge & 2), L = side(x0, c - n, edge & 1), belly = y => [y + (b - y) * 0.45, y + (b - y) * 0.6], p = belly(R.y), q = belly(L.y);
  return `M${x0} ${f(h - up - 1.4)}H${x1}V${f(h - up)}C${R.c.map(f).join(" ")} ${f(c + n)} ${f(R.y)}C${f(c + n)} ${f(p[0])} ${f(c + r)} ${f(p[1])} ${f(c + r)} ${f(b)}A${r} ${r} 0 0 1 ${f(c - r)} ${f(b)}C${f(c - r)} ${f(q[1])} ${f(c - n)} ${f(q[0])} ${f(c - n)} ${f(L.y)}C${[...L.c.slice(2), ...L.c.slice(0, 2)].map(f).join(" ")} ${x0} ${f(h - up)}Z`;
}
// where each letter begins and ends: outlines that overlap (a hole, the parts of a Greek letter) belong to one letter
const inkSpans = w => w.split("Z").filter(Boolean).map(s => { const x = s.match(/-?[\d.]+/g).filter((_, i) => i % 2 === 0).map(Number); return [Math.min(...x), Math.max(...x)]; }).sort((a, b) => a[0] - b[0])
  .reduce((all, s) => { const l = all[all.length - 1]; if (l && s[0] < l[1] - 1) l[1] = Math.max(l[1], s[1]); else all.push(s); return all; }, []);
// the bright curve of each letter: thick at the left shoulder, thin to the right, following the bead
const inkGloss = (w, h) => inkSpans(w).map(([a, b]) => { const g = b - a, x = t => (a + g * t).toFixed(1), y = t => (h * t).toFixed(1); return `<path class="ilamp" d="M${x(.03)} ${y(.37)}C${x(.08)} ${y(.17)} ${x(.3)} ${y(.1)} ${x(.6)} ${y(.095)}C${x(.78)} ${y(.095)} ${x(.9)} ${y(.115)} ${x(.97)} ${y(.16)}C${x(.86)} ${y(.135)} ${x(.72)} ${y(.14)} ${x(.58)} ${y(.15)}C${x(.36)} ${y(.175)} ${x(.2)} ${y(.23)} ${x(.12)} ${y(.37)}Z"/>`; }).join("");
// the puddle, seen from the side: a flat body with a rounded near edge, a pale sky lying on it, and the ring where the ink falls in (.iring, moved under
// the thread by ink.js). Greek pours into a painted bowl and needs only the surface
const INK_POOL = greek => {
  const P = greek ? "M-62 3C-66-5-44-9-22-8-8-12 16-11 27-7 48-9 64-3 58 3 66 8 40 12 20 10 4 14-18 13-30 10-46 12-60 9-62 3Z" : "M-104 3C-106-3-90-6-74-6-62-10-40-8-28-10-6-14 26-13 42-9 60-11 84-9 90-4 106-3 112 3 102 7 90 12 66 9 54 12 32 17-2 16-20 13-42 16-64 14-74 10-90 11-103 9-104 3Z";
  if (greek) return `<path d="${P}"/><path class="igl" d="M-44 .5C-34-3-22-3.600-14-3.500M-7-3.700L-4-3.800"/>`;
  return `<defs><radialGradient id="ipg"><stop offset=".5" stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient><linearGradient id="ips" x2="0" y2="1"><stop stop-color="#FFF" stop-opacity=".5"/><stop offset=".55" stop-color="#FFF" stop-opacity="0"/></linearGradient><clipPath id="ipl"><path d="${P}"/></clipPath></defs>
<ellipse cx="0" cy="5" rx="146" ry="23" fill="url(#ipg)"/><path class="ibody" d="${P}"/><g clip-path="url(#ipl)"><path d="${P}" transform="translate(0 -3.4)"/><path style="fill:url(#ips)" d="${P}" transform="translate(0 -3.4)"/><g class="iring"><ellipse rx="25" ry="4.200"/><ellipse rx="43" ry="7.400"/></g></g>
<path class="ibody" d="M116 7C116 3.500 131 3.500 131 7S116 10.500 116 7Z"/><path d="M116.500 6C116.500 3 130.500 3 130.500 6S116.500 9 116.500 6Z"/><path class="ibody" d="M-124 5.500C-124 3-114 3-114 5.500S-124 8-124 5.500Z"/>`;
};
