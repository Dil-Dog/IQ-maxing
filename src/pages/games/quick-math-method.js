/* ABOUT THIS FILE
   Quick Math: the way to an answer you missed, in a few words ("8 + 2, then + 5"). The drum already shows the answer itself, so it is never said here.
   mathMethod(a, op, b) returns the words; a full stop only after a sentence with a verb. Listed by quick-math.js.
*/
function mathMethod(a, op, b) {
  const by = d => { // times d, from a multiplication that is easy to know; n is the other number
    const n = d === b ? a : b;
    return { 2: `${n} + ${n}`, 3: `${n} × 2, then + ${n}`, 4: `Double ${n}, then again.`, 5: `Half of ${n} × 10`, 6: `${n} × 5, then + ${n}`, 7: `${n} × 5, then + ${2 * n}`, 8: `Double ${n}, three times.`, 9: `${n} × 10, then − ${n}`, 10: `${n}, then a zero`, 11: `${n} × 10, then + ${n}`, 12: `${n} × 10, then + ${2 * n}` }[d];
  };
  if (op === "×") return by([10, 2, 11, 5, 9, 4, 3, 12, 6, 8, 7].find(d => d === a || d === b));
  if (op === "÷") return `${b} × ? = ${a}`;
  const hi = Math.max(a, b), lo = Math.min(a, b), up = (10 - hi % 10) % 10;
  if (op === "+") {
    if (a === b) return `Double ${a}.`;
    if (lo > 10 && lo % 10) return `${hi} + ${lo - lo % 10}, then + ${lo % 10}`;
    if (up && lo > up) return `${hi} + ${up}, then + ${lo - up}`; // to the next ten first
    return lo % 10 ? `Count on from ${hi}.` : "Only the tens change.";
  }
  if (a === b) return "The same number twice";
  if (b > 10 && b % 10) return `${a} − ${b - b % 10}, then − ${b % 10}`;
  if (b % 10 === 0) return "Only the tens change.";
  if (a % 10 && a % 10 < b) return `${a} − ${a % 10}, then − ${b - a % 10}`; // back to the ten first
  return b < 4 ? `Count back from ${a}.` : `${b} + ? = ${a}`;
}
