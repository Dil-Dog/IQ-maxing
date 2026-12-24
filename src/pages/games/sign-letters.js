/* ABOUT THIS FILE
   Unscramble's letters, cut to size. Every letter is as tall as its neighbours and as wide as its place allows, so M and W never touch
   the next letter and there is dark on both sides of each. In Lab the I has serifs (a letter of its own, assets/fonts/make/make-sign-i.py). SIGN_W holds how wide each letter is, in hundredths of the type size.
   Listed by unscramble.js. Looks: themes/lab/screens/sign.css.
*/
// Archivo Black at its narrowest and its widest cut; Cinzel (Greek) has one cut (its Q counts the long tail)
const SIGN_W = {
  lab: { A: [53, 94], B: [45, 82], C: [46, 85], D: [44, 81], E: [40, 74], F: [36, 70], G: [48, 90], H: [43, 86], I: [37, 56], J: [42, 68], K: [48, 89], L: [38, 69], M: [62, 103], N: [44, 86], O: [49, 92], P: [44, 78], Q: [50, 92], R: [47, 84], S: [43, 80], T: [44, 83], U: [43, 84], V: [49, 92], W: [72, 122], X: [52, 96], Y: [51, 93], Z: [44, 82] },
  greek: { A: 80, B: 68, C: 72, D: 78, E: 62, F: 56, G: 81, H: 83, I: 36, J: 40, K: 82, L: 62, M: 102, N: 84, O: 83, P: 66, Q: 114, R: 82, S: 56, T: 68, U: 80, V: 80, W: 105, X: 84, Y: 82, Z: 61 }
};
// the letter as html: --w is the cut of the face, --x squeezes what is still too wide. size and room in px
function signLetter(ch, size, room) {
  const c = ch.toUpperCase(), greek = document.documentElement.dataset.skin === "greek", t = SIGN_W[greek ? "greek" : "lab"][c] || [50, 90], want = room / size * 100;
  const [lo, hi] = greek ? [t, t] : t, cut = Math.max(0, Math.min(1, hi > lo ? (want - lo) / (hi - lo) : 1)), wide = lo + (hi - lo) * cut;
  return `<b data-c="${c}" style="--w:${Math.round(62 + 63 * cut)};--x:${Math.min(1, want / wide).toFixed(3)}">${c}</b>`;
}
// how each place on the bench is turned (degrees) and pushed (px): by place, not by letter, so nothing jumps from word to word
const SIGN_TILT = [[-8, -3], [5, 4], [-4, -2], [7, 2], [-6, -3], [4, 3], [-7, 0], [5, 2]];
// the biggest type that fits the bench: cap height is .7 of it, and a turned letter needs a little more room each way; the tail of a Q more still
function signBench(ul, letters) {
  const cols = letters.length > 6 ? 4 : 3, cw = ul.clientWidth / cols, rh = ul.clientHeight / 2, size = Math.max(30, Math.min((rh - 14) / (letters.includes("q") ? 0.98 : 0.86), cw * (cols > 3 ? 1.36 : 1.1), 156));
  ul.style.setProperty("--l", size + "px");
  return letters.map((c, k) => { const [r, y] = SIGN_TILT[k], a = Math.abs(r) * Math.PI / 180, room = (cw - 15 - size * 0.7 * Math.sin(a)) / Math.cos(a); return `<button type="button" tabindex="-1" aria-label="${c.toUpperCase()}" style="--r:${r}deg;--s:${Math.tan(r * Math.PI / 180).toFixed(3)};--y:${y}px">${signLetter(c, size, room)}</button>`; }).join("");
}
