/* ABOUT THIS FILE
   Chess Coach: reads the board behind a mistake for review-lessons.js: which move punished it, what kind of checkmate
   it was, a trapped piece, a guard that can be taken or has two jobs, two attackers against one guard.
   Uses the board tools in explain-tactics.js (B = a board as {square: piece}, see cxGrid).
   Part of review-lessons.js, which lists it.
*/
// the reply the coach names in his words about the move ("After Nxc7+, you lose..."), as a move on the board after it (or null)
function ctReply(bad, g1) {
  for (const m of bad.matchAll(/(on )?\b(O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|(?:[a-h]x)?[a-h][1-8](?:=[QRBN])?)(?![a-z0-9])/g)) {
    if (m[1]) continue; // "the knight on f3" is a square, not a move
    const g = new Chess(g1.fen()), r = g.moves({ verbose: true }).find(x => x.san.replace(/[+#]/g, "") === m[2]); if (r) return r;
  }
  return null;
}
const ctNear = (a, b) => { const [f, r] = cxFR(a), [k, q] = cxFR(b); return Math.max(Math.abs(f - k), Math.abs(r - q)) === 1; };
// a checkmate on the board, given by move m: the lessons on that kind of mate, from basic to harder ([] = no special kind)
function ctMate(g, m, ply) {
  const B = cxGrid(g), c = m.color, ks = Object.keys(B).find(q => B[q].type === "k" && B[q].color !== c), near = ctNear(m.to, ks), guards = cxAttackers(B, m.to, c).map(q => B[q].type);
  const [kf, kr] = cxFR(ks), [tf, tr] = cxFR(m.to), big = q => B[q].color === c && "rq".includes(B[q].type) && q !== m.to;
  if (m.piece === "q" && near) {
    if (ply < 16 && /^f[27]$/.test(m.to) && guards.includes("b")) return ["scholar", "f7"];
    const corner = c === "w" ? "7" : "2", pawn = guards.includes("p") && ks[1] === (c === "w" ? "8" : "1");
    return ["queenhelp"].concat(pawn && m.to === "g" + corner ? "lolli" : pawn && m.to === "h" + corner ? "damiano" : guards.length === 1 && guards[0] === "n" ? "queenknight" : []);
  }
  // two heavy pieces side by side: one checks along the edge, the other holds the row next to it
  const row = tr === kr && (kr === 0 || kr === 7) && Object.keys(B).some(q => big(q) && cxFR(q)[1] === (kr ? 6 : 1)), col = tf === kf && (kf === 0 || kf === 7) && Object.keys(B).some(q => big(q) && cxFR(q)[0] === (kf ? 6 : 1));
  if ("rq".includes(m.piece) && (row || col)) return ["ladder"];
  if (m.piece === "n" && cxAtt(B, ks).every(q => B[q] && B[q].color !== c)) return ["mate2", "smothered"];
  if (m.piece === "r" && near && guards.includes("b") && kr === tr) return ["mate2", "opera"];
  if (m.piece === "r" && near && guards.includes("n") && (kf === 0 || kf === 7) && (kr === 0 || kr === 7)) return ["mate2", "arabian"];
  return [];
}
// after move u (it's the other side's turn): one of their pieces is attacked and has nowhere safe to go, its square included
function ctTrapped(g, me) {
  if (g.in_check()) return false;
  const B = cxGrid(g), them = cxOpp(me);
  return Object.keys(B).some(q => {
    if (B[q].color !== them || !"nbrq".includes(B[q].type) || !cxLoose(B, q)) return false;
    const ms = g.moves({ square: q, verbose: true }); if (!ms.length && cxAtt(B, q).some(t => !B[t])) return false; // it could move if it weren't pinned
    // a way out: a safe square, or taking something worth as much
    return ms.every(m => { if (m.captured && CX_V[m.captured] >= CX_V[m.piece]) return false; g.move(m); const bad = cxLoose(cxGrid(g), m.to); g.undo(); return bad; })
      // and they can't simply take the piece that attacks it
      && !cxAttackers(B, q, me).some(a => cxAttackers(B, a, them).length && cxSwap(new Chess(g.fen()), a).v > 0);
  });
}
// the better move takes a piece that guards another one: "removedef" when that other piece is then free to take,
// "overload" when the piece that takes back was itself the only guard of something else you attack
function ctGuard(g0, u) {
  const g = new Chess(g0.fen()), B0 = cxGrid(g), m = cxPlay(g, u); if (!m || !m.captured || m.captured === "p") return "";
  const me = m.color, them = cxOpp(me), B = cxGrid(g), prize = (X, q) => X[q].color === them && "nbrq".includes(X[q].type);
  const hit = Object.keys(B).some(q => prize(B, q) && cxAttackers(B0, q, them).includes(m.to) && cxAttackers(B0, q, them).length === 1 && cxAttackers(B, q, me).some(a => a !== m.to) && !cxAttackers(B, q, them).length);
  if (hit) return "removedef";
  const back = cxAttackers(B, m.to, them); if (back.length !== 1 || B[back[0]].type === "k") return "";
  const g2 = new Chess(g.fen()), r = g2.move({ from: back[0], to: m.to, promotion: "q" }); if (!r) return "";
  const B2 = cxGrid(g2);
  return Object.keys(B2).some(q => q !== m.to && prize(B2, q) && cxAtt(B, back[0]).includes(q) && !cxAttackers(B2, q, them).length && cxAttackers(B2, q, me).length) ? "overload" : "";
}
// the better move brings one attacker more than there are guards to a piece (the one the coach names, when he names a square)
function ctTwice(g0, u, words) {
  const g = new Chess(g0.fen()), m = cxPlay(g, u); if (!m || m.captured) return false;
  const B = cxGrid(g), them = cxOpp(m.color), named = (words.match(/ on ([a-h][1-8])/) || [])[1];
  return cxAtt(B, m.to).some(q => (!named || q === named) && B[q] && B[q].color === them && B[q].type !== "k" && cxAttackers(B, q, m.color).length > cxAttackers(B, q, them).length && cxAttackers(B, q, them).length > 0 && cxAttackers(B, q, m.color).length > 1);
}
