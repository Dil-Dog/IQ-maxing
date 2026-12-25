/* ABOUT THIS FILE
   Sudoku: a wrong number that breaks no rule. sdWrong() follows it one step, as a person would: with this number here,
     1. a box, row or column has no place left for the same number: every open square of it is ruled out ("Then this box has no place for a 3"), or
     2. an open square has no number left: its row, column and box hold all nine ("Then this square has no number left").
   It gives back a reason in the shape of sdProof()'s (sudoku-proof.js), with the wrong number first among by (it is what does the harm), wrong = its square and areas = the numbers whose whole box is ruled; sdShow() draws it like a hint, the player's own band in red.
   It never says which number is right. When it takes more than one step it gives back nothing, and the strip only says that the number doesn't fit this puzzle (sudoku-say.js).
   Looks: themes/lab/screens/sudoku-wrong.css. A part of sudoku.js.
*/
function sdWrong(val, sol, i) {
  const d = val[i], an = d === 8 ? "an 8" : "a " + d, right = j => val[j] === sol[j], mine = [i, ...[...Array(81).keys()].filter(j => val[j] === d && right(j))], found = [];
  [[2, "box"], [0, "row"], [1, "column"]].forEach(([k, word]) => [...Array(9).keys()].forEach(n => {
    const unit = SD_UNIT(k, n), out = [], by = [], rays = [], areas = []; if (unit.some(j => mine.includes(j))) return;
    let left = unit.filter(j => !right(j)); const hits = m => left.filter(j => sdSees(m, j));
    for (const m of [i, ...mine.slice(1).sort((a, b) => hits(b).length - hits(a).length)]) {
      const h = hits(m); if (!h.length) { if (m === i) return; continue; }
      if (h.some(j => SD_AT(j)[0] !== SD_AT(m)[0] && SD_AT(j)[1] !== SD_AT(m)[1])) areas.push(m); // it rules these out as they lie in its own box
      by.push(m); h.forEach(j => out.push([j, m])); left = left.filter(j => !h.includes(j));
      for (const c of [0, 1]) { const l = h.filter(j => SD_AT(j)[c] === SD_AT(m)[c]); if (l.length) rays.push([m, l.sort((a, b) => Math.abs(b - m) - Math.abs(a - m))[0]]); }
    }
    if (!left.length) found.push({ say: `Then this ${word} has no place for ${an}`, unit, out, by, rays, areas, wrong: i });
  }));
  if (found.length) return found.sort((a, b) => a.by.length - b.by.length || b.out.length - a.out.length)[0]; // the one with the fewest bands, of those the one with the most crosses
  for (const j of [...Array(81).keys()].filter(j => !val[j] && sdSees(i, j))) {
    const by = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => n === d ? i : [...Array(81).keys()].find(m => val[m] === n && right(m) && sdSees(j, m)));
    if (by.every(m => m !== undefined)) return { say: "Then this square has no number left", unit: [j], out: [[j, i]], by: [i, ...by.filter(m => m !== i)], rays: [], one: true, wrong: i };
  }
  return null;
}
