/* ABOUT THIS FILE
   Chess Coach: full-game analysis and the review story.
*/
// general advice lines: said once per side in a review, not on every move
const CC_ONCE = /^(It brings the king|It pushes the pawn toward|It trades|It's a check that|It castles)/;
// full game analysis
// how a won position ended in a draw by rule, said on the last two moves (true whoever made the final move)
const DRAWN = { "Threefold repetition": "The same position came up three times, so the game is a draw.", "50-move rule": "There were fifty moves without a capture or a pawn move, so the game is a draw." };
// end = { res, why }: how the game finished, for the story
async function ccAnalyse(fens, movs, you, prog, live, opp, end) {
  const n = movs.length, N = n + 1;
  const sc = new Array(N), best = new Array(N), pv = new Array(N);
  let done = 0; const MS = n > 120 ? 300 : 420; await SFE.init();
  const jobs = [];
  for (let i = 0; i < N; i++) {
    const g = new Chess(fens[i]);
    if (g.in_checkmate()) { sc[i] = -30000; best[i] = null; pv[i] = []; done++; continue; }
    if (g.in_draw() || g.in_stalemate()) { sc[i] = 0; best[i] = null; pv[i] = []; done++; continue; }
    jobs.push(i);
  }
  // run in parallel across workers
  // each engine takes one stretch of the game and works backwards through it, so what it learned about later positions sharpens earlier ones
  const W = SFE.ok ? SFE.width : Eng.width, per = Math.ceil(jobs.length / W);
  const worker = async w => { const mine = jobs.slice(w * per, (w + 1) * per).reverse(); for (const i of mine) { if (live && !live()) return; try { const r0 = Math.max(0, i - 16), r = await Eng.run({ op: "think", an: true, fen: fens[i], root: fens[r0], moves: movs.slice(r0, i), hist: fens.slice(Math.max(0, i - 12), i), ms: MS, depth: 16 }, SFE.ok ? w : undefined); sc[i] = r.score; best[i] = r.best; pv[i] = r.pv; } catch (e) { sc[i] = 0; best[i] = null; pv[i] = []; } done++; prog && prog(done, N + n); } };
  await Promise.all(Array.from({ length: W }, (_, w) => worker(w)));
  if (live && !live()) return null;
  // evals from White's side
  const ev = sc.map((s, i) => new Chess(fens[i]).turn() === "w" ? s : -s);
  const bm = ccBookMap();
  const cls = [], loss = [], text = [], why = [], line = [], counts = { w: {}, b: {} }, accs = { w: [], b: [] }, tags = {}, drills = [], badTag = [], ex = {}, brief = [];
  let opening = "", inBook = true; const lastSaid = { w: "", b: "" }, saidOnce = { w: new Set(), b: new Set() };
  // motifs for every played move and every best move (fast)
  const moP = [], boP = [], reP = [];
  for (let i = 0; i < n; i++) {
    moP.push(Eng.run({ op: "motifs", fen: fens[i], move: movs[i] }).catch(() => null));
    boP.push(best[i] && best[i] !== movs[i] ? Eng.run({ op: "motifs", fen: fens[i], move: best[i] }).catch(() => null) : Promise.resolve(null));
    reP.push(pv[i + 1] && pv[i + 1][0] ? Eng.run({ op: "motifs", fen: fens[i + 1], move: pv[i + 1][0] }).catch(() => null) : Promise.resolve(null));
  }
  const MO = await Promise.all(moP), BO = await Promise.all(boP), RE = await Promise.all(reP);
  // only-move checks for your best moves in balanced, tense positions
  const onlyIdx = [];
  for (let i = 0; i < n; i++) { const c = new Chess(fens[i]).turn(); if (c === you && best[i] === movs[i]) { const wb = ccWin(ccCp(sc[i])); if (wb > 8 && wb < 92 && new Chess(fens[i]).moves().length > 1) onlyIdx.push(i); } }
  const second = {};
  let jq = 0;
  const w2 = async () => { while (jq < onlyIdx.length) { if (live && !live()) return; const i = onlyIdx[jq++]; try { const r = await Eng.run({ op: "think", an: true, fen: fens[i], hist: fens.slice(Math.max(0, i - 12), i), ms: 220, depth: 12, exclude: [best[i]] }); second[i] = r.score; } catch (e) {} done++; prog && prog(Math.min(done, N + n), N + n); } };
  await Promise.all(Array.from({ length: Eng.width }, w2));
  if (live && !live()) return null;
  prog && prog(N + n, N + n);
  const nonPawnMat = fen => { const g = new Chess(fen); let s = 0, q = 0; for (const row of g.board()) for (const p of row) if (p && p.type !== "p" && p.type !== "k") { s += CC_PV[p.type]; if (p.type === "q") q++; } return { s, q }; };
  for (let i = 0; i < n; i++) {
    const g = new Chess(fens[i]), c = g.turn(), mine = c === you, prev = i > 0 ? ccPrevCap(fens[i - 1], movs[i - 1]) : null;
    const before = sc[i], after = -sc[i + 1];
    const wB = ccWin(ccCp(before)), wA = ccWin(ccCp(after));
    // a short search is noisy and the loss can't go below 0, so raw losses run high; 0.75 removes that bias (checked against full-depth Stockfish)
    let L = Math.max(0, wB - wA) * 0.75; const isBest = movs[i] === best[i];
    if (isBest) L = 0;
    const key = ccKey(fens[i + 1]), bk = bm.get(key);
    let k;
    if (inBook && bk && i < 24) { k = "book"; opening = bk.name || opening; }
    else {
      inBook = false;
      const mo = MO[i];
      // chess.com rules: expected-points loss bands, plus Great / Brilliant / Miss (support.chess.com 8572705)
      const prevBad = i > 0 && ["mistake", "blunder", "miss"].includes(cls[i - 1]) && wB - ccWin(ccCp(-sc[i - 1])) >= 10;
      const pieceSac = mo && mo.sac >= 300 && mo.piece !== "p" && !(mo.captured && CC_PV[mo.captured] >= CC_PV[mo.piece]);
      const w2 = second[i] != null ? ccWin(ccCp(second[i])) : null;
      if (pieceSac && (isBest || L <= 2) && wA >= 45 && wB < 97 && (w2 == null || w2 < 90)) k = "brilliant";
      else if (isBest && w2 != null && wB - w2 >= 15 && wB < 97) k = "only";
      else if (isBest) k = "best";
      else if (prevBad && L >= 10 && wA < 60) k = "miss";
      else if (L <= 2) k = "strong";
      else if (L <= 5) k = "fine";
      else if (L <= 10) k = "inacc";
      else if (L <= 20) k = "mistake";
      else k = "blunder";
    }
    cls.push(k); loss.push(L);
    counts[c][k] = (counts[c][k] || 0) + 1;
    accs[c].push(k === "book" ? 100 : ccAcc(L));
    // coach text
    const san = ccSan(fens[i], movs[i]), bestSan = best[i] ? ccSanN(fens[i], best[i]) : "";
    const WH = cxWho(c, you, opp), WO = { mine, prev };
    let good = best[i] ? ccGood(fens[i], best[i], pv[i], sc[i], WO) : "";
    why.push(good); brief.push(best[i] && best[i] !== movs[i] ? ccBrief(fens[i], best[i], pv[i], sc[i], prev) : "");
    // don't repeat a side's last explanation word for word (long endgames say the same thing every move)
    const fresh = s => { if (!s || s === lastSaid[c] || CC_ONCE.test(s) && saidOnce[c].has(s)) return ""; lastSaid[c] = s; saidOnce[c].add(s); return s; };
    line.push(best[i] ? ccLineNum(fens[i], pv[i], 5) : "");
    let t = "";
    if (k === "book") t = `A known opening move${bk && bk.name ? `: the ${bk.name}` : ""}.`;
    else if (k === "brilliant") {
      const bg = ccGood(fens[i], movs[i], pv[i], sc[i], WO);
      const deep = /^(It takes the \w+ for free|It's a check|The idea|It gets ready|It trades|It keeps|It attacks|It brings|It takes a share|It puts|It aims|It pushes)/.test(bg);
      const L = cxLine(fens[i], pv[i] && pv[i][0] === movs[i] ? pv[i] : [movs[i]], 10);
      const pay = ccMate(sc[i]) && sc[i] > 0 ? "It leads to checkmate." : L.net >= 1 ? `It ${cxWins(L, mine ? "the" : "your") || `wins ${CX_MORE}`}. That takes a few moves.` : "The piece doesn't come back right away, but the attack is worth more.";
      t = `${WH.mover} gave up material on purpose, and it works. ${deep || !bg ? pay : bg}`;
    }
    else if (k === "only") t = `Great move. It's the only good move here. ${good}`;
    else if (k === "best") t = `The best move. ${fresh(good)}`;
    else if ((k === "strong" || k === "fine") && ccMate(sc[i]) && sc[i] > 0 && ccMateIn(sc[i]) <= 5 && !(ccMate(after) && after > 0))
      t = ccMateIn(sc[i]) <= 1 ? `Still winning, but ${bestSan} was checkmate.` : `Still winning, but there was checkmate in ${ccMateIn(sc[i])} moves, starting with ${bestSan}.`;
    else if (k === "strong" || k === "fine") t = k === "strong" ? `Excellent. One of the best moves. ${fresh(ccGood(fens[i], movs[i], [movs[i]].concat(pv[i + 1] || []), -sc[i + 1], WO))}` : `A good move, but ${bestSan} was a little stronger. ${fresh(good)}`;
    else {
      // what goes wrong, read off the board and the engine line
      const BAD = ccBad(fens[i], movs[i], { pv: pv[i + 1] || [], score: sc[i + 1] }, best[i] ? { u: best[i], pv: pv[i], score: sc[i] } : null, { mine, Opp: WH.Opp, prev });
      let bad = BAD.t;
      // the last move, or the one that let the other side make it: say the game was drawn (v178)
      if (i >= n - 2 && end && wB > 65 && DRAWN[end.why]) bad = DRAWN[end.why];
      if (k === "miss") bad = `${WH.other} just made a mistake, and this move doesn't punish it. ${/^There was|was checkmate|was winning/.test(bad) ? "" : bad}`.trim();
      const said = /^It forgets to take back|^There was checkmate|was checkmate\.$|was winning\.$/.test(bad);
      t = `${bad} ${bestSan && !said ? `${k === "miss" ? "The punishing move was" : "Better was"} ${bestSan}. ${good}` : ""}`;
      badTag[i] = BAD.tag;
      if (mine) {
        // habit tags
        const np = nonPawnMat(fens[i]);
        let tag = badTag[i] || "calc";
        if (k === "miss") tag = "tactic";
        if (tag === "pos") tag = i < 24 ? "opening" : np.s <= 14 || !np.q ? "endgame" : "calc";
        else if (tag === "calc" && (np.s <= 14 || !np.q)) tag = "endgame";
        if (k !== "inacc") { tags[tag] = (tags[tag] || 0) + 1; if (!ex[tag] || loss[i] > ex[tag].l) ex[tag] = { mv: `${Math.floor(i / 2) + 1}${i % 2 ? "…" : "."} ${san}`, t: ccFirst(bad), l: Math.round(loss[i]) }; }
        if (["mistake", "blunder", "miss"].includes(k) && best[i]) drills.push({ fen: fens[i], best: best[i], san, cls: k, sc: sc[i], w: good });
      }
    }
    text.push(t.trim());
  }
  // accuracy: mean with a little weight on the worst moves
  const acc = {}; for (const c of ["w", "b"]) { const a = accs[c]; if (!a.length) { acc[c] = 100; continue; } const mean = a.reduce((s, x) => s + x, 0) / a.length; const hm = a.length / a.reduce((s, x) => s + 1 / Math.max(x, 5), 0); acc[c] = (mean + hm) / 2; }
  // key moments (v131): the biggest swings from both sides, at most 3, with at least one from each side when both slipped
  const mineIdx = [...Array(n).keys()].filter(i => new Chess(fens[i]).turn() === you);
  const isMine = new Set(mineIdx), BADK = ["blunder", "mistake", "miss"];
  const bad = [...Array(n).keys()].filter(i => BADK.includes(cls[i])).sort((a, b) => loss[b] - loss[a]);
  const myBad = bad.filter(i => isMine.has(i)), opBad = bad.filter(i => !isMine.has(i));
  const pick3 = [myBad[0], opBad[0]].filter(i => i != null);
  for (const i of bad) if (pick3.length < 3 && !pick3.includes(i)) pick3.push(i);
  const key = pick3.slice(0, 3).sort((a, b) => a - b);
  // turning point: in a game you end on top, the opponent's costliest slip; otherwise your own
  const yEnd = you === "w" ? ev[n] : -ev[n];
  const opSlip = opBad.filter(i => cls[i] !== "miss"), turn = yEnd > 250 && opSlip.length ? opSlip[0] : myBad.length ? myBad[0] : null;
  // story
  const story = ccStory({ you, cls, loss, ev, n, opening, acc, key, mineIdx, turn, myBad, sans: movs.map((u, i) => ccSan(fens[i], u)), tags, text, ex, why, end });
  return { sc, best, ev, cls, loss, text, why, line, counts, acc, tags, drills, key, turn, opening, story, ex, brief };
}
function ccStory({ you, cls, loss, ev, n, opening, acc, key, mineIdx, turn, myBad, sans, tags, text, ex, why, end: fin }) {
  const yv = s => you === "w" ? s : -s, mv = i => `${Math.floor(i / 2) + 1}${i % 2 ? "…" : "."} ${sans[i]}`;
  // the first sentence of a move's comment says what went wrong; a few need the second one too
  const first = s => { const f = ccFirst(s), r = s.slice(f.length).trim(); return r && /^A small slip|^It allows [^,]*$/.test(f) ? `${f} ${ccFirst(r)}` : f; };
  const parts = [];
  if (opening) parts.push(`This was the ${opening}.`);
  const peak = ev.reduce((b, s, i) => yv(s) > yv(ev[b]) ? i : b, 0), low = ev.reduce((b, s, i) => yv(s) < yv(ev[b]) ? i : b, 0);
  const end = yv(ev[n]), res = fin && fin.res, over = fin && fin.why || "";
  // a drawn position scores 0, and so does the one before it when the next move can draw: look back up to two moves (v178)
  const last = res === "draw" && n ? [ev[n - 1], ev[Math.max(0, n - 2)]].map(yv).sort((a, b) => Math.abs(b) - Math.abs(a))[0] : end;
  const by = { Stalemate: "by stalemate", "Threefold repetition": "because the same position came up three times", "50-move rule": "by the 50-move rule" }[over];
  if (res === "draw" && last > 250) parts.push(`You were winning, but the game was drawn${by ? " " + by : ""}.`);
  else if (res === "draw" && last < -250) parts.push("You were losing, but you saved a draw.");
  else if (res === "loss" && end > 250) parts.push(/time/.test(over) ? "You were winning, but your clock ran out." : "You were winning when you resigned.");
  else if (res === "win" && end < -250) parts.push("You were losing on the board, but your opponent's clock ran out.");
  else if (yv(ev[peak]) > 250 && end < 100) parts.push(`You were clearly better around move ${Math.ceil(peak / 2)}, ${res === "win" ? "then it got close again, but you won" : "but the advantage slipped away"}.`);
  else if (yv(ev[low]) < -250 && end > -50) parts.push(`You were in trouble around move ${Math.ceil(low / 2)} and fought your way back${res === "loss" ? ", but it wasn't enough" : ""}.`);
  else if (end > 250) parts.push("You took control and kept it.");
  else if (end < -250) parts.push("Your opponent got on top and stayed there.");
  else parts.push("It stayed close for most of the game.");
  const bl = mineIdx.filter(i => cls[i] === "blunder");
  // a plain recapture is nobody's best moment
  const br = mineIdx.filter(i => cls[i] === "brilliant" || cls[i] === "only" && !/takes back|out of check|gave check/.test(text && text[i] || "")).sort((a, b) => (cls[b] === "brilliant") - (cls[a] === "brilliant") || a - b);
  const miss = mineIdx.filter(i => cls[i] === "miss");
  if (br.length) parts.push(`Your best moment: ${mv(br[0])}${cls[br[0]] === "brilliant" ? ", a sacrifice that works" : ", the only good move"}.`);
  const worst = bl.length ? bl.slice().sort((a, b) => loss[b] - loss[a])[0] : (myBad || [])[0];
  const theirs = turn != null && !mineIdx.includes(turn);
  // when you punished the slip, say how; otherwise say what the slip allowed
  const hit = theirs && ["best", "only", "brilliant"].includes(cls[turn + 1]), how = hit && why ? ccFirst(why[turn + 1] || "") : "";
  if (hit) parts.push(`The game turned at ${mv(turn)}, and you punished it with ${mv(turn + 1)}.${how ? " " + how : ""}`);
  else if (theirs && text && text[turn]) parts.push(`The game turned at ${mv(turn)}. ${first(text[turn])}`);
  if (worst != null && text && text[worst]) parts.push(theirs ? `Your costliest move was ${mv(worst)}. ${first(text[worst])}` : `The turning point was ${mv(worst)}. ${first(text[worst])}`);
  else if (worst != null) parts.push(`Your costliest move was ${mv(worst)}.`);
  else if (!theirs) parts.push("No big mistakes from you in this one.");
  if (miss.length >= 2) parts.push(`Your opponent slipped ${miss.length} times without being punished. After every enemy move, check whether something just came loose.`);
  const top = Object.entries(tags).sort((a, b) => b[1] - a[1])[0];
  if (top) { const F = CC_FOCUS[top[0]]; parts.push(`Next time, work on ${F.n.toLowerCase()}. ${F.tips[(n + mineIdx.length) % F.tips.length]}`); }
  return parts.join(" ");
}

