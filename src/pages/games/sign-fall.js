/* ABOUT THIS FILE
   Unscramble: how the letters of a wrong word come down from the sign to the bench without ever crossing each other. signFall() gives every letter its way
   down and the moment it lets go. It draws nothing; unscramble.js plays it. Listed by unscramble.js.
*/
const SIGN_RED = 190; // ms the wrong word stands bright red before its letters come off
const SIGN_DIM = 520; // ms the green light takes to go out after a right word
const SIGN_COOL = 350; // ms the red light takes to go out while they fall
const SIGN_FALL = 280; // ms from the sign to the bench, for one letter
// a job: a = its box on the sign, b = its box on the bench, x and y = from b to a, sx and s = how large it is on the sign against the bench
const signPose = (j, u) => { // u from 0 (on the sign) to 1 (landed): straight down out of its socket, then over to its place
  const d = Math.min(1, Math.max(0, u)), side = Math.min(1, Math.max(0, (d - .16) / .7)), over = side * side * (3 - 2 * side), down = d ** 1.45;
  return { x: j.x * (1 - over), y: j.y * (1 - down), sx: j.sx + (1 - j.sx) * down, sy: j.s + (1 - j.s) * down };
};
const signOrders = l => l.length < 2 ? [l] : l.flatMap((j, k) => signOrders(l.filter((_, i) => i !== k)).map(r => [j, ...r]));
// The letters for the lower row go first, so none flies over one that already lies there. In each row every order is tried, and the one that is down first is taken;
// a letter lets go as soon as its way is free.
function signFall(jobs) {
  const box = (j, t) => { const p = signPose(j, (t - j.wait) / SIGN_FALL); return [j.b.left + j.b.width / 2 + p.x, j.b.top + j.b.height / 2 + p.y, j.b.width * .4 * p.sx, j.b.height * .33 * p.sy]; };
  const meet = (p, q) => { for (let t = Math.max(p.wait, q.wait), end = t + SIGN_FALL; t <= end; t += 15) { const [x, y, w, h] = box(p, t), [X, Y, W, H] = box(q, t); if (Math.abs(x - X) < w + W && Math.abs(y - Y) < h + H) return true; } return false; };
  const low = j => jobs.some(o => o.b.top < j.b.top - j.b.height / 2), rows = [jobs.filter(low), jobs.filter(j => !low(j))];
  let best = [];
  for (const row of rows) {
    const from = best.length ? best[best.length - 1].wait : -22; let end = 330, won = null; // no free way in time: they come one by one
    for (const order of signOrders(row)) {
      const all = best.slice(); let last = from;
      for (const o of order) { const j = { ...o, wait: last + 22 }; while (j.wait < end && all.some(q => meet(j, q))) j.wait += 15; if ((last = j.wait) >= end) break; all.push(j); }
      if (last < end) { end = last; won = all; }
    }
    best = won || best.concat(row.map((j, k) => ({ ...j, wait: from + 38 * (k + 1) })));
  }
  const tip = [0, 8, 16, 18, 13, 6, -2, 0]; // degrees: it tips forward as it falls and lands flat
  const at = [0, .15, .3, .45, .6, .75, .9, 1];
  return best.map((j, k) => ({ key: j.key, l: j.l, wait: j.wait, frames: at.map((u, n) => { const p = signPose(j, u); return { translate: `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`, scale: `${p.sx.toFixed(3)} ${p.sy.toFixed(3)}`, rotate: (k % 2 ? 1 : -1) * tip[n] + "deg", offset: u }; }) }));
}
