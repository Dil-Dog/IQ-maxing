/* ABOUT THIS FILE
   Chess Coach: what the pieces do on the board. A move slides; a captured piece is knocked off its square and lands among the pieces its taker holds (beside the name);
   a check is drawn from the piece that gives it; the squares the coach names are ringed the moment he says them; before a mistake counts, the answer to it is
   played out on the board. A part of board-drawing.js. Looks: themes/lab/screens/chess-acts.css. With reduced motion only the still parts are shown.
*/
// one move, just drawn on bd. m: the move as chess.js gives it, game: the position after it, won: you gave the mate (its line lights green) or got it (red)
function ccMoveFx(bd, m, ctx, game, won = true) {
  const a = bd.querySelector(`[data-sq="${m.from}"]`), b = bd.querySelector(`[data-sq="${m.to}"]`), pc = b && b.querySelector(".pc"); if (!a || !pc) return;
  const from = `translate(${a.offsetLeft - b.offsetLeft}px,${a.offsetTop - b.offsetTop}px)`; SFX.p(m.captured ? "mate.capture" : "mate.move");
  // a piece that takes comes down from above and the board feels it
  if (!ccNoSlide) FX.a(pc, m.captured ? [{ transform: from }, { transform: `translate(0,-10%) scale(1.2)`, offset: 0.62, easing: "cubic-bezier(.6,0,1,.6)" }, { transform: "none" }] : [{ transform: from }, { transform: "none" }], { duration: 230, easing: "cubic-bezier(.3,.9,.3,1)" });
  if (m.captured) { ccKnockOff(bd, m, a, b); FX.a(bd.closest(".ccbwrap") || bd, [{ transform: "none" }, { transform: "translateY(3px)", offset: 0.35 }, { transform: "none" }], { duration: 190, delay: ccNoSlide ? 0 : 190 }); }
  if (game.in_checkmate()) {
    SFX.p("mate.mate");
    ctx.t(() => ccMateLine(game).forEach((s, i) => { const q = bd.querySelector(`[data-sq="${s}"]`); if (q) q.classList.add("mline", won ? "won" : "lost"); if (q) FX.a(q.querySelector(".pc"), [{ transform: "none" }, { transform: "scale(1.16)" }, { transform: "none" }], { duration: 320, delay: i * 40 }); }), 60);
  } else if (game.in_check()) {
    SFX.p("mate.check");
    // the arrow shoots out as the piece arrives, then the king starts back from it
    const k = bd.querySelector(".sq.chk"), arrow = bd.querySelector(".ccarrow"), wait = { fill: "backwards", delay: ccNoSlide ? 0 : 170 };
    FX.a(arrow, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, ...wait });
    if (k) FX.a(k.querySelector(".pc"), [0, -9, 7, -4, 0].map(x => ({ transform: `translateX(${x}%)` })), { duration: 340, easing: "ease-out", delay: ccNoSlide ? 80 : 250 });
  }
}
// the captured piece: knocked off by the one that takes it, then up or down to its place in the taker's row. Where there is no such row (review, lessons) it falls off the board
function ccKnockOff(bd, m, a, b) {
  const c = m.color === "w" ? "b" : "w", svg = PSVG[c + m.captured]; if (!FX.ok() || !svg) return;
  const at = (m.flags || "").includes("e") ? bd.querySelector(`[data-sq="${m.to[0] + m.from[1]}"]`) : b, r = at.getBoundingClientRect(); if (!r.width) return;
  const g = document.createElement("div"); g.className = "cctaken"; g.setAttribute("aria-hidden", "true"); g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  g.innerHTML = `<span class="pc ${c}"><svg viewBox="0 0 45 45">${svg}</svg></span>`; document.body.appendChild(g);
  const room = bd.closest(".cc-play"), place = room && [...room.querySelectorAll(`.capt [data-p="${c + m.captured}"] svg`)].pop(), q = place && place.getBoundingClientRect();
  const dx = b.offsetLeft - a.offsetLeft, dy = b.offsetTop - a.offsetTop, L = Math.hypot(dx, dy) || 1, kx = dx / L * r.width * 0.5, ky = dy / L * r.width * 0.5, turn = dx < 0 ? -1 : 1;
  const hit = `translate(${kx}px,${ky}px) rotate(${turn * 38}deg)`, wait = ccNoSlide ? 0 : 110, done = () => g.remove();
  const end = q && q.width ? [{ transform: hit, offset: 0.26, easing: "cubic-bezier(.5,0,.3,1)" }, { transform: `translate(${q.left + q.width / 2 - r.left - r.width / 2}px,${q.top + q.height / 2 - r.top - r.height / 2}px) scale(${q.width / r.width})` }]
    : [{ transform: hit, opacity: 1, offset: 0.4, easing: "ease-in" }, { transform: `translate(${kx * 1.7}px,${ky * 1.7 + r.width * 0.3}px) rotate(${turn * 96}deg) scale(.9)`, opacity: 0 }];
  const an = FX.a(g, [{ transform: "none", opacity: 1, easing: "cubic-bezier(.1,.7,.4,1)" }, ...end], { duration: q ? 520 : 330, delay: wait, fill: "both" }); if (!an) return done();
  if (q && q.width) FX.a(place, [{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], { duration: wait + 520, easing: "linear" });
  an.finished.then(done, done);
}
// ---------- check ----------
// the squares of the pieces that attack the king of the side to move (none when there is no check)
function ccCheckers(game) {
  if (!game.in_check()) return null;
  const me = game.turn(), at = (f, r) => f >= 0 && f < 8 && r >= 1 && r < 9 ? "abcdefgh"[f] + r : null, out = [];
  let kf, kr; game.board().forEach((row, r) => row.forEach((p, f) => { if (p && p.type === "k" && p.color === me) { kf = f; kr = 8 - r; } }));
  const enemy = (sq, kinds) => { const p = sq && game.get(sq); if (p && p.color !== me && kinds.includes(p.type)) out.push(sq); };
  for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) enemy(at(kf + a, kr + b), "n");
  for (const a of [-1, 1]) enemy(at(kf + a, kr + (me === "w" ? 1 : -1)), "p");
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) for (let k = 1; k < 8; k++) { const sq = at(kf + a * k, kr + b * k); if (!sq) break; if (game.get(sq)) { enemy(sq, a && b ? "bq" : "rq"); break; } }
  return { king: at(kf, kr), from: out };
}
// the squares a mate runs over: the piece that gives it, then every square up to the king (not his own)
function ccMateLine(game) {
  const c = ccCheckers(game), n = s => ["abcdefgh".indexOf(s[0]), +s[1]]; if (!c) return [];
  const [kf, kr] = n(c.king);
  return c.from.flatMap(s => { const [f, r] = n(s), df = kf - f, dr = kr - r, L = Math.max(Math.abs(df), Math.abs(dr)), line = !df || !dr || Math.abs(df) === Math.abs(dr); return Array.from({ length: line ? L : 1 }, (_, i) => "abcdefgh"[f + i * df / L] + (r + i * dr / L)); });
}
// red, but green for the mate you gave (won)
const ccCheckArrows = (game, won) => { const c = ccCheckers(game), color = won && game.in_checkmate() ? "#11804B" : "#D91F27"; return c ? c.from.map(f => ({ f, t: c.king, c: color })) : []; };
// ---------- the squares the coach names ----------
// a square alone (e4) or a move (Nxe5+): group 1 is what stands before it, 2 the word, 3 the square
const CC_NAMED = /(^|[^A-Za-z0-9])((?:[KQRBN]?[a-h]?[1-8]?x?)([a-h][1-8])[+#]?)(?![A-Za-z0-9])/g;
const ccNamedIn = text => [...new Set([...text.matchAll(CC_NAMED)].map(m => m[3]))].slice(0, 4);
// the same words; the first time a square is named it stands in a ring like the one on the board
const ccNamedWords = html => { const seen = new Set(); return html.replace(CC_NAMED, (all, before, word, sq) => seen.has(sq) || seen.size > 3 ? all : (seen.add(sq), `${before}<b class="ccsq">${word}</b>`)); };
function ccNamedRings(bd, squares, fresh) {
  squares.forEach((s, k) => {
    const sq = bd.querySelector(`[data-sq="${s}"]`); if (!sq) return; sq.insertAdjacentHTML("beforeend", `<i class="ccring" aria-hidden="true"></i>`);
    if (fresh) FX.a(sq.lastChild, [{ transform: "scale(1.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 240, delay: k * 130, fill: "backwards" });
  });
}
// ---------- "Hold on": the answer to your move, played on the board and taken back again ----------
function ccPlayOut(bd, from, to) {
  const a = bd.querySelector(`[data-sq="${from}"]`), b = bd.querySelector(`[data-sq="${to}"]`), pc = a && a.querySelector(".pc"), hit = b && b.querySelector(".pc"); if (!pc) return;
  const dx = b.offsetLeft - a.offsetLeft, dy = b.offsetTop - a.offsetTop, L = Math.hypot(dx, dy) || 1, S = b.offsetWidth, there = `translate(${dx}px,${dy}px)`, T = { duration: 1700, delay: 350, easing: "ease-in-out" };
  if (pc.getAnimations && pc.getAnimations().length) return; // still playing
  FX.a(pc, [{ transform: "none", zIndex: 4 }, { transform: `${there} translateY(-10%) scale(1.2)`, zIndex: 4, offset: 0.17 }, { transform: there, zIndex: 4, offset: 0.22 }, { transform: there, zIndex: 4, offset: 0.82 }, { transform: "none", zIndex: 4 }], T);
  // the arrow says where the answer goes: it leaves as the piece lands and is back when the piece goes home
  FX.a(bd.querySelector(".ccarrow"), [{ opacity: 1 }, { opacity: 1, offset: 0.15 }, { opacity: 0, offset: 0.23 }, { opacity: 0, offset: 0.84 }, { opacity: 1 }], T);
  if (hit) { const down = `translate(${dx / L * S * 0.72}px,${dy / L * S * 0.72}px) rotate(${dx < 0 ? -74 : 74}deg) scale(.86)`; FX.a(hit, [{ transform: "none" }, { transform: "none", offset: 0.16, easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: down, offset: 0.28 }, { transform: down, offset: 0.8 }, { transform: "none" }], T); }
}
// ---------- the end ----------
// the two kings on the result: the one who won stands, the other lies at his foot; after a draw both stand
function ccEndKings(res, you) {
  const them = you === "w" ? "b" : "w", up = res === "loss" ? them : you, k = (c, cls) => `<i class="${cls}"><img src="${MATE_KINGS[c]}" alt=""><svg viewBox="7 3 31 39">${PSVG[c + "k"]}</svg></i>`;
  return `<span class="cckings ${res}" aria-hidden="true">${k(up === "w" ? "b" : "w", res === "draw" ? "up two" : "down")}${k(up, "up")}</span>`;
}
