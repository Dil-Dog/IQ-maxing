/* ABOUT THIS FILE
   Chess Coach: which opening lesson fits a game. Each opening is named by the moves that make it, in any order, so
   a game that gets there by another road still counts. The review shows the lesson (review-lessons.js picks between
   a wide lesson and a narrow one by your level). Add a row here for every new opening lesson.
   Part of review-lessons.js, which lists it.
*/
// [lesson id, White's moves, Black's moves, what rules it out, the wider lesson it belongs to, how many moves deep to look]
// A side's first listed move must be among its first two, and a move listed alone must be its very first.
// Ruled out: "w:c4" = White played c4, "b:Nf6>d5" = Black played Nf6 before the move d5. "~" as the wider lesson = only if nothing else fits.
const CC_LES_OPENINGS = {
  // lessons where you play White
  w: [
    ["italian", "e4 Nf3 Bc4", "e5 Nc6"], ["evans", "e4 Nf3 Bc4 b4", "e5 Nc6 Bc5", "", "italian"], ["slowitalian", "e4 Nf3 Bc4 d3", "e5 Nc6", "w:d4 w:Nc3", "italian"],
    ["ruylopez", "e4 Nf3 Bb5", "e5 Nc6", "w:Nc3>Bb5"], ["scotch", "e4 Nf3 d4", "e5 Nc6", "w:Nc3>d4 w:c3>d4"], ["ponziani", "e4 Nf3 c3", "e5 Nc6", "w:Bc4>c3 w:Bb5>c3 w:d4>c3"],
    ["fourknights", "e4 Nf3 Nc3", "e5 Nc6"], ["vienna", "e4 Nc3", "e5", "w:Nf3 w:d4>Nc3"], ["vienna", "e4 Nc3 f4", "e5", "w:Nf3>f4 w:d4>f4"], ["vienna", "e4 Nc3 Bc4", "e5", "w:Nf3>Bc4 w:Nf3>Nc3 w:d4>Bc4"], ["kingsgambit", "e4 f4", "e5", "w:Nc3>f4 w:Bc4>f4 w:Nf3>f4 w:d4>f4 w:d3>f4"],
    ["bishopsopening", "e4 Bc4", "e5", "w:Nf3 w:Nc3 w:d4>Bc4"], ["bishopsopening", "e4 Bc4", "e5", "w:Nf3>Bc4 w:Nc3>Bc4 w:d4>Bc4", "~"], ["danish", "e4 d4 c3", "e5 exd4", "w:Nf3>c3 b:Nc6>c3"], ["danish", "e4 d4 Qxd4", "e5 exd4", "w:Nf3>Qxd4 b:Nc6>d4"], ["danish", "e4 d4", "e5", "w:Nf3 b:d6>d4 b:Nc6>d4 w:Bc4>d4 w:Nc3>d4"], ["danish", "e4 d4", "e5", "w:Nf3>d4 b:d6>d4 b:Nc6>d4 w:Bc4>d4 w:Nc3>d4", "~"],
    ["alapin", "e4", "c5"], ["closedsicilian", "e4 Nc3", "c5", "w:d4", "alapin"], ["morra", "e4 d4 c3", "c5 cxd4", "w:Nf3>c3 w:c3>d4", "alapin"], ["opensicilian", "e4 Nf3 d4", "c5 cxd4", "w:c3", "alapin"], ["kia", "e4 Nf3 d3 g3", "c5", "w:d4", "alapin"],
    ["vsfrench", "e4", "e6 d5", "b:d6>d5"], ["vsfrench", "e4 d4", "e6 d5", "w:c4>e4 w:Nf3>e4 w:Bf4>e4"], ["kia", "e4 d3 g3", "e6 d5", "w:d4", "vsfrench"], ["vscarokann", "e4", "c6"], ["vscarokann", "e4 d4", "c6 d5", "w:c4>e4 w:Nf3>e4 w:Bf4>e4"], ["vsscandi", "e4", "d5"],
    ["queensgambit", "d4 c4", "", "w:Bf4>c4 b:c5>c4 b:f5>c4 b:e5>c4"], ["qgexchange", "d4 c4 cxd5", "d5 e6 exd5", "", "queensgambit"], ["qgexchange", "d4 c4 cxd5", "d5 e6 Nxd5", "", "queensgambit"], ["catalan", "d4 c4 g3", "Nf6 e6", "w:Nc3>g3", "queensgambit"], ["catalan", "d4 c4 g3", "d5 e6", "w:Nc3>g3", "queensgambit"], ["vskid", "d4 c4", "Nf6 g6", "b:d5 b:c5>d6 b:f5 b:e5>g6", "queensgambit"],
    ["london", "d4 Bf4", "", "w:c4>Bf4 w:Nc3>Bf4"], ["trompowsky", "d4 Bg5", "Nf6", "w:Nf3>Bg5 w:c4>Bg5 w:Nc3>Bg5"], ["torre", "d4 Nf3 Bg5", "", "w:c4>Bg5 w:Nc3>Bg5"], ["colle", "d4 Nf3 e3 Bd3", "", "w:c4 w:Bf4 w:Bg5 w:b3>Bd3"],
    ["english", "c4", "", "w:d4 w:e4"], ["english", "c4", "", "w:e4>d4", "~"], ["reti", "Nf3", "", "w:d4 w:e4 w:Nc3"], ["kia", "Nf3 g3 Bg2 d3", "", "w:c4 w:d4", "reti"], ["bird", "f4", "", "w:e4"],
  ],
  // lessons where you play Black
  b: [
    ["sicilian", "e4", "c5"], ["dragon", "e4 Nf3 d4", "c5 d6 g6", "b:Nc6>g6", "sicilian"], ["accdragon", "e4 Nf3", "c5 Nc6 g6", "b:d6>g6 b:e6", "sicilian"],
    ["najdorf", "e4 Nf3 d4", "c5 d6 Nf6 a6", "b:g6 b:e6>a6 b:Nc6>a6", "sicilian"], ["sveshnikov", "e4 Nf3 d4", "c5 Nc6 Nf6 e5", "b:g6", "sicilian"],
    ["french", "e4", "e6"], ["french", "e4 d4", "e6 d5", "w:c4>e4 w:Nf3>e4 w:Bf4>e4"], ["carokann", "e4", "c6"], ["carokann", "e4 d4", "c6 d5", "w:c4>e4 w:Nf3>e4 w:Bf4>e4"], ["scandinavian", "e4", "d5"], ["alekhine", "e4", "Nf6", "b:e5"],
    ["pirc", "e4", "d6 Nf6", "b:e5>Nf6"], ["pirc", "e4", "d6 g6", "b:e5>g6"], ["pirc", "e4", "d6", "b:e5 b:e6 b:c5", "~"], ["modern", "e4", "g6"], ["modern", "d4", "g6", "b:Nf6 b:d5 b:f5"],
    ["petroff", "e4 Nf3", "e5 Nf6", "b:Nc6>Nf6 w:Bc4>Nf3 w:Nc3>Nf3 b:d6>Nf6"], ["philidor", "e4 Nf3", "e5 d6", "b:Nc6>d6"],
    ["vsitalian", "e4 Nf3 Bc4", "e5 Nc6", "b:Nf6"], ["vsitalian", "e4 Nf3 Bc4", "e5 Nc6 Bc5", "b:Nf6>Bc5"], ["twoknights", "e4 Nf3 Bc4", "e5 Nc6 Nf6", "b:Bc5>Nf6"],
    ["vsruylopez", "e4 Nf3 Bb5", "e5 Nc6", "w:Nc3>Bb5"], ["berlin", "e4 Nf3 Bb5", "e5 Nc6 Nf6", "b:a6>Nf6 b:d6>Nf6 b:Bc5>Nf6 w:Nc3>Bb5", "vsruylopez"], ["marshall", "e4 Nf3 Bb5 O-O c3", "e5 Nc6 a6 Nf6 b5 d5", "b:d6", "vsruylopez", 9],
    ["vsscotch", "e4 Nf3 d4", "e5 Nc6", "w:Nc3>d4 w:Bc4>d4 w:Bb5>d4 w:c3>d4"], ["vskingsgambit", "e4 f4", "e5", "w:Nc3>f4 w:Bc4>f4 w:Nf3>f4 w:d4>f4 w:d3>f4"], ["vsvienna", "e4 Nc3", "e5", "w:Nf3>Nc3 w:d4>Nc3 w:d3>Nc3"],
    ["qgd", "d4 c4", "d5 e6", "b:c6>e6 b:dxc4>e6 b:Nc6>e6"], ["qgd", "d4 c4", "e6 d5", "b:Bb4>d5 b:f5>d5"], ["qgd", "d4 c4", "Nf6 e6 d5", "b:Bb4>d5 b:c5>d5 b:b6>d5 b:c6>d5"], ["tarrasch", "d4 c4", "d5 e6 c5", "b:Nf6>c5", "qgd"],
    ["slav", "d4 c4", "d5 c6", "b:e6>c6"], ["slav", "d4 c4", "c6 d5", "b:e6>d5"], ["semislav", "d4 c4", "d5 c6 e6 Nf6", "b:dxc4>e6 b:f5", "slav"], ["semislav", "d4 c4 Nc3", "d5 e6 c6 Nf6", "b:dxc4>c6 b:f5 b:Be7>c6", "qgd"],
    ["qga", "d4 c4", "d5 dxc4", "b:c6>dxc4 b:e6>dxc4 b:Nc6>dxc4 b:Nf6>dxc4 b:c5>dxc4"], ["chigorin", "d4 c4", "d5 Nc6", "b:e6>Nc6 b:c6 b:Nf6>Nc6 b:dxc4>Nc6"],
    ["kingsindian", "d4", "Nf6 g6 Bg7", "b:d5 b:c5>Bg7"], ["kingsindian", "d4", "Nf6 g6", "b:d5", "~"], ["grunfeld", "d4 c4", "Nf6 g6 d5", "b:d6"], ["nimzo", "d4 c4 Nc3", "Nf6 e6 Bb4", "w:Nf3>Bb4 b:d5>Bb4"], ["bogo", "d4 c4 Nf3", "Nf6 e6 Bb4", "w:Nc3>Bb4 b:d5>Bb4"],
    ["queensindian", "d4 c4 Nf3", "Nf6 e6 b6", "b:d5>b6 b:Bb4>b6"], ["oldindian", "d4 c4", "Nf6 d6", "b:g6 b:c5>d6 b:e6"], ["budapest", "d4 c4", "Nf6 e5", "b:d6>e5"],
    ["benoni", "d4 c4", "Nf6 c5", "b:e6>c5 b:g6>c5"], ["benoni", "d4", "c5", "w:e4>d5 w:Nf3>d5"], ["benko", "d4 c4 d5", "Nf6 c5 b5", "", "benoni"], ["dutch", "d4", "f5"], ["dutch", "d4 c4", "e6 f5"],
    ["vslondon", "d4 Bf4", "", "w:c4>Bf4 w:Nc3>Bf4"], ["vsenglish", "c4", "", "w:d4 w:e4"], ["vsenglish", "c4", "", "w:e4>d4", "~"], ["vsreti", "Nf3", "", "w:d4 w:e4 w:Nc3"],
  ],
};
// at which move of the game this opening is complete (0 = it never was). Each side's own moves, in the order played.
function ccLesOpeningAt(row, side) {
  const [, w, b, no, , n = 6] = row, at = (c, m) => side[c].slice(0, n).indexOf(m) + 1;
  let end = 0;
  for (const [c, need] of [["w", w], ["b", b]]) {
    const ms = need.split(" ").filter(Boolean);
    for (const m of ms) { const k = at(c, m); if (!k || k > 2 && m === ms[0] || ms.length === 1 && k > 1) return 0; end = Math.max(end, 2 * k - (c === "w" ? 1 : 0)); }
  }
  // "w:c4" = White never played c4 in those moves; "w:Nf3>f4" = White didn't play Nf3 before f4 (either side's move)
  for (const x of (no || "").split(" ").filter(Boolean)) {
    const c = x[0], [m, before] = x.slice(2).split(">"), k = at(c, m); if (!k) continue;
    const ply = 2 * k - (c === "w" ? 1 : 0), late = before && Math.max(...["w", "b"].map(s => { const j = at(s, before); return j ? 2 * j - (s === "w" ? 1 : 0) : 0; }));
    if (!before || ply < late) return 0;
  }
  return end;
}
// every opening lesson the game fits, the widest first: the opening that was complete first, then the narrower ones inside it
function ccLesOpeningIds(sans, you) {
  const side = { w: [], b: [] }; sans.slice(0, 20).forEach((s, i) => side[i % 2 ? "b" : "w"].push(s.replace(/[+#!?]/g, "")));
  const hit = CC_LES_OPENINGS[you].map(r => ({ id: r[0], up: r[4], size: (r[1] + " " + r[2]).trim().split(/ +/).length, at: ccLesOpeningAt(r, side) })).filter(x => x.at && ccLes(x.id));
  if (!hit.length) return [];
  hit.sort((a, b) => (a.up === "~") - (b.up === "~") || a.at - b.at || b.size - a.size);
  const top = hit.find(x => !x.up || x.up === "~") || hit[0], out = [top.id];
  for (const x of hit) if (x.up === top.id && !out.includes(x.id)) out.push(x.id);
  return out;
}
