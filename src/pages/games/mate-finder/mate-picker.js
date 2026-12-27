/* ABOUT THIS FILE
   Which Mate Finder puzzle comes next, and which ones the player has already had (v185, for Rated and Puzzle Rush together).
   The list of seen puzzles is saved as chess.seen: places in PUZZLES, the longest ago first. merge.js joins two devices' lists.
*/
const MATE_NEAR = 35;   // a puzzle may be this many rating points easier or harder than asked for...
const MATE_FEW = 12;    // ...or further away, until there are this many to choose from
const MATE_FAR = 150;   // new puzzles further off than this are too easy or too hard: an old one comes back instead
const MATE_KEEP = 6000; // seen puzzles remembered; the oldest are forgotten first

// a puzzle rated near target that the player hasn't had yet. ok(puzzle) can rule some out (the length of the mate).
// Once every puzzle near target has been seen, it is one of those seen longest ago.
function matePick(target, seen, ok = () => true) {
  const off = i => Math.abs(PUZZLES[i].r - target), had = new Map(seen.map((i, k) => [i, k]));
  const near = list => {
    list.sort((a, b) => off(a) - off(b));
    const edge = Math.max(MATE_NEAR, off(list[Math.min(MATE_FEW, list.length) - 1]));
    return list.filter(i => off(i) <= edge);
  };
  const all = PUZZLES.map((p, i) => i).filter(i => ok(PUZZLES[i])), fresh = all.filter(i => !had.has(i)), close = near(all);
  const news = fresh.length ? near(fresh).filter(i => off(i) <= off(close[0]) + MATE_FAR) : [];
  if (news.length) return pick(news);
  return pick(close.sort((a, b) => (had.get(a) ?? -1) - (had.get(b) ?? -1)).slice(0, MATE_FEW));
}
// the seen list with puzzle i as the newest
const mateSaw = (seen, i) => seen.filter(x => x !== i).concat(i).slice(-MATE_KEEP);
