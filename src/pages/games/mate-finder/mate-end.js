/* ABOUT THIS FILE
   Mate Finder: the end on the board. The piece that gives mate drops onto its square with weight, the pieces that take no part go dim for a moment, so you see
   what holds the king, and the king falls. mateCast() finds the pieces that take part, mateFall() plays it. Only opacity and transform, nothing with reduced motion
   (the king simply lies there). Listed by mate-finder.js.
*/
// the squares of every piece that takes part in this mate: the king, those that attack him or a square he could flee to, and his own men who stand in his way
function mateCast(game) {
  const b = game.board(), me = game.turn(), at = (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8 ? b[r][f] : undefined, name = (r, f) => "abcdefgh"[f] + (8 - r), cast = new Set(); let kr = 0, kf = 0;
  b.forEach((row, r) => row.forEach((p, f) => { if (p && p.type === "k" && p.color === me) { kr = r; kf = f; } }));
  const enemy = (r, f, kinds) => { const p = at(r, f); if (p && p.color !== me && kinds.includes(p.type)) cast.add(name(r, f)); };
  // everything of the other side that sees the square r, f; the king himself is no wall
  const seen = (r, f) => {
    for (const [x, y] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) enemy(r + x, f + y, "n");
    for (const y of [-1, 1]) enemy(r + (me === "w" ? -1 : 1), f + y, "p");
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) if (x || y) { enemy(r + x, f + y, "k"); for (let k = 1; k < 8; k++) { const p = at(r + x * k, f + y * k); if (p === undefined) break; if (p && !(p.type === "k" && p.color === me)) { enemy(r + x * k, f + y * k, x && y ? "bq" : "rq"); break; } } }
  };
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) { const p = at(kr + x, kf + y); if (p === undefined) continue; if ((x || y) && p && p.color === me) cast.add(name(kr + x, kf + y)); else seen(kr + x, kf + y); }
  return cast.add(name(kr, kf));
}
// m: the move that gave mate, already drawn on bd. It falls from a height, and the board feels it
function mateLand(bd, m) {
  const a = $(`[data-sq="${m.from}"]`, bd), b = $(`[data-sq="${m.to}"]`, bd), from = `translate(${a.offsetLeft - b.offsetLeft}px,${a.offsetTop - b.offsetTop}px)`;
  FX.a($(".pc", b), [{ transform: from, zIndex: 4 }, { transform: "translate(0,-26%) scale(1.42)", zIndex: 4, offset: .62, easing: "cubic-bezier(.7,0,1,.7)" }, { transform: "none", zIndex: 4 }], { duration: 300, easing: "cubic-bezier(.3,.7,.3,1)" });
  FX.a(bd, [{ transform: "none" }, { transform: "translateY(4px)", offset: .3 }, { transform: "none" }], { duration: 170, delay: 290, easing: "ease-out" });
}
// k: the king's square on the board
function mateFall(bd, game, k) {
  const cast = mateCast(game), all = $$(".sq", bd), at = all.indexOf(k), near = all.filter((s, i) => Math.max(Math.abs(i % 8 - at % 8), Math.abs((i >> 3) - (at >> 3))) < 2);
  for (const s of all) if (!cast.has(s.dataset.sq)) FX.a($(".pc", s), [{ opacity: 1 }, { opacity: .22, offset: .12 }, { opacity: .22, offset: .7 }, { opacity: 1 }], { duration: 1000, easing: "linear" });
  FX.wave(all.filter(s => !near.includes(s)), k, 20, FX.tint(FX.GOOD, .2), { duration: 300 }); FX.wave(near, k, 20, FX.tint(FX.GOOD, .62), { duration: 1100 });
}
