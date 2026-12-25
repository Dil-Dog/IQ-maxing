/* ABOUT THIS FILE
   Sudoku: what a hint teaches. sdProof() looks for the easiest reason why the number belongs in a square, as a person would say it:
     1. it is the only place for that number in the box, the row or the column (the same number elsewhere rules out the other open squares), or
     2. the square's row, column and box already hold the eight other numbers.
   It gives back   say = the sentence, unit = the squares it speaks of, out = [square, the digit that rules it out], by = the digits that do it, rays = [digit, last square it rules out].
   When neither is true (a harder puzzle) it says so: "No simple reason here: 8" (hard = true). sdTeach() picks a square whose reason can be shown: when no open one is picked, or when the picked one has no simple reason
   (sdEasier(); the sentence then begins with "Easier square").
   Only what stands right on the board counts. A part of sudoku.js, which shows the proof before the number lands.
*/
const SD_AT = i => [Math.floor(i / 9), i % 9, Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3)]; // row, column, box of a square
const SD_UNIT = (k, n) => [...Array(81).keys()].filter(i => SD_AT(i)[k] === n);
const sdSees = (a, b) => a !== b && SD_AT(a).some((n, k) => n === SD_AT(b)[k]);
function sdProof(val, sol, i) {
  const d = sol[i], here = SD_AT(i), right = j => val[j] === sol[j], an = d === 8 ? "an 8" : "a " + d, mine = [...Array(81).keys()].filter(j => j !== i && val[j] === d && right(j));
  for (const [k, word] of [[2, "box"], [0, "row"], [1, "column"]]) {
    const unit = SD_UNIT(k, here[k]), open = unit.filter(j => j !== i && !right(j));
    // as few digits as will do: each time the one that rules out most of what is left. A box is crossed by rows and columns only
    const out = [], by = [], rays = []; let left = open.slice();
    for (;;) {
      const hits = m => left.filter(j => sdSees(m, j)), m = mine.slice().sort((a, b) => hits(b).length - hits(a).length)[0], h = m === undefined ? [] : hits(m);
      if (!h.length) break;
      by.push(m); h.forEach(j => out.push([j, m])); left = left.filter(j => !h.includes(j));
      for (const n of [0, 1]) { const l = h.filter(j => SD_AT(j)[n] === SD_AT(m)[n]); if (l.length) rays.push([m, l.sort((a, b) => Math.abs(b - m) - Math.abs(a - m))[0]]); }
    }
    if (left.length) continue;
    const say = open.length ? `Only place for ${an} in this ${word}` : `Only the ${d} is missing in this ${word}`;
    return { say, unit, out, by, rays };
  }
  const by = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => n !== d).map(n => [...Array(81).keys()].find(j => val[j] === n && right(j) && sdSees(i, j)));
  if (by.every(j => j !== undefined)) return { say: `Only ${an} fits: all others are taken`, unit: [i], out: [], by, rays: [], one: true };
  return { say: `No simple reason here: ${d}`, unit: [i], out: [], by: [], rays: [], hard: true };
}
// the picked empty square i has no simple reason: another empty one that has, or i itself when there is none on the board
function sdEasier(val, sol, i) {
  if (val[i] || !sdProof(val, sol, i).hard) return i;
  const j = sdTeach(val, sol, val.map((v, k) => v ? -1 : k).filter(k => k >= 0)); return sdProof(val, sol, j).hard ? i : j;
}
// an open square whose reason is easy to see: first one that is the only place in its box
function sdTeach(val, sol, open) {
  const P = shuffle(open.slice()).map(i => [i, sdProof(val, sol, i)]), best = P.find(([, p]) => !p.hard && p.rays.length && p.say.endsWith("box")) || P.find(([, p]) => !p.hard) || P[0];
  return best[0];
}
