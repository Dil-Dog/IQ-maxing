/* ABOUT THIS FILE
   Coach voice, part 1c: what the coach leaves unsaid, so he doesn't get tiresome. The words on screen never change here.
   - vNever(sentence): sentences that tell the ear nothing ("That takes a few moves."). Shown, never said, never recorded.
   - vHabits(sentences, place, has): one speech bubble in, the sentences to say out. place = "play" (a game), "review"
     (stepping through moves), "lesson", or "card" (summaries and introductions). It
     - stays quiet on routine good moves in a review, and says a lead-in ("Better was a knight move.") only with its reason
     - doesn't say the same comment again a move or two later
     - says introductions and rules twice, ever, and most lesson sentences at most twice in a sitting
     - swaps a few often heard review sentences for another wording (V_ALT)
   - vReset(place): that screen was left, so its memory starts again (voice.js).
   In games and lessons the other wordings are picked by coach-variety.js, so there the screen shows the same words.
*/
const V_EMPTY = /^(It trades evenly|It takes back(, so the trade is even)?|That takes a few moves|It starts a chain of moves|The idea is .* next|It gets ready (for|to) .*|It's a check that keeps the pressure on|It keeps a winning position|It gets taken|It can be won|One try|On to the next|Your opponent moves first|A known opening move|The best move|Excellent|One of the best moves|A good move, but there was a slightly stronger one|Move taken back)\.$/;
// notes in the opening lessons that only name the move just said ("They play e5. Black answers.")
const V_NOTE = /^((White|Black) (answers|answers in kind|develops|does the same|takes|takes it|takes back|takes again|too|trades|blocks|matches it|guards it|takes (more of )?the center|takes more (space|center)|grabs space|opens the (center|bishop)|waits to choose a setup)|Develop|Take|Take it|Take back|Trade|Trade it off|Answer|Do the same|Step back|It steps back|The (bishop|knight|queen) (steps back|retreats)|(The |Your )?long diagonal|Center pawn|Central square|A good square|Your pyramid|White's bishop( comes out)?|The (gambit|London bishop|Torre bishop|Vienna knight))\.$/;
const vNever = s => V_EMPTY.test(s) || V_NOTE.test(s);
// said twice in all, then only shown
const V_EVER = /^(Three real puzzles|Each one uses|Miss and I'll|Five real puzzles|No hints this time|Get four right|A real position from|Use what you learned|I'll explain each move|No takebacks or hints|I'll watch quietly|This is a ranked game)/;
// what a routine good move does for your position: also said twice, then only shown
const V_TEACH = /^(It castles|The king is safe and|It takes a share of|It brings the (knight|bishop) into|It puts the rook|It aims the rook|It brings the king|With few pieces left|It trades pieces|Trades help the side)/;
// a sentence that only announces the next one
const V_LEAD = /^(Better was |The best reply is |The punishing move was |The answer was )/;
// a sentence that ends the bubble, so it is not the reason a lead-in was waiting for
const V_CLOSE = /^(Want to take it back|Would you like to take|Shall we take|That's the last one|That was the last one|And that's all|Keep going|Carry on|Hint)/;
// what is worth hearing about a routine good move: something was won, a real threat, or mate
const V_EVENT = /^(It (wins|takes the \w+ for free|promotes|pins|steps out of the way|gets a pawn|leads to checkmate)|It attacks the .* (at once)\.|When it moves, the|The \w+ can't move without|.*[Cc]heckmate)/;
const V_ROUTINE = /^(A known opening move|The best move\.|Excellent\.|A good move, but)/;
// other wordings for the review, where the text on screen is the saved analysis
const V_ALT = [
  [/^Better was .*\.$/, ["There was a better move.", "There was something stronger.", "There was a stronger move."]],
  [/^The best reply is .*\.$/, ["Here is the best reply."]],
  [/^The punishing move was .*\.$/, ["There was a way to punish the mistake."]],
  [/^Great move\.$/, ["A fine move.", "That was a great move."]],
  [/^It's the only good move here\.$/, ["No other move was good enough here."]],
  [/ just made a mistake, and this move doesn't punish it\.$/, ["The move before was a mistake, and this one lets it go."]],
  [/^You took control and kept it\.$/, ["You got ahead and stayed there."]],
  [/^Your opponent got on top and stayed there\.$/, ["Your opponent took the lead and kept it."]],
];
const vMem = { play: new Map(), review: new Map(), lesson: new Map(), card: new Map(), app: new Set(), alt: new Map(), missAt: -9, near: [], n: 0 };
function vReset(place) { if (vMem[place]) vMem[place].clear(); if (place === "review") { vMem.missAt = -9; vMem.near = []; } }
// how often a sentence was said on this device, for the ones said twice in all (localStorage "iqmax.said")
function vEver(s, add) {
  const k = vHash(vKey(s.replace(/\b(within|first) \w+(?: \w+)? moves/, ""))); let m = {}; try { m = JSON.parse(localStorage.getItem("iqmax.said")) || {}; } catch (e) {}
  if (add) { m[k] = (m[k] || 0) + 1; try { localStorage.setItem("iqmax.said", JSON.stringify(m)); } catch (e) {} }
  return m[k] || 0;
}
// another wording for s, never the one used last time; only wordings that have a recording
function vAlt(s, has) {
  const i = V_ALT.findIndex(a => a[0].test(s)); if (i < 0) return s;
  const all = [s, ...V_ALT[i][1]].filter(x => !has || has(x)), last = vMem.alt.get(i);
  if (!all.length) return s;
  const from = all.length > 1 ? all.filter(x => (x === s ? "own" : x) !== last) : all, x = from[Math.floor(Math.random() * from.length)];
  vMem.alt.set(i, x === s ? "own" : x); return x;
}
// lead-in sentences go when nothing worth saying follows them; a slip whose reply is already explained keeps only the better move
function vTrim(list) {
  const parts = [[]]; for (const s of list) { if (V_LEAD.test(s)) parts.push([s]); else if (V_CLOSE.test(s)) parts.push(Object.assign([s], { close: 1 })); else if (!vNever(s)) parts[parts.length - 1].push(s); }
  const full = parts.filter((p, i) => !i || p.close || p.length > 1), first = full[0], better = full.find(p => /^(Better was|The punishing move was) /.test(p[0]));
  if (better) { // the better move says it: no "A small slip" or "It misses a chance" as well
    full[0] = first.filter(s => !/^(A small slip|It misses a chance to win something)\.$/.test(s));
    const same = p => p.slice(1).join() === better.slice(1).join();
    return full.filter(p => !(/^The best reply is /.test(p[0]) && (/^A small slip/.test(list[0]) || /^The punishing/.test(better[0]) || same(p)))).flat();
  }
  return full.flat();
}
function vHabits(list, place, has) {
  const mem = vMem[place]; if (!mem || !list.length) return list;
  const count = s => mem.get(s) || 0, out = []; vMem.n++;
  if (place === "play" && /^(You're (White|Black)|Welcome back|This is a ranked)/.test(list[0])) vReset("play");
  // an opening lesson: "They play e5. Black answers. Your move."
  if (place === "lesson" && /^(You|They) (play|castle)\b/.test(list[0])) {
    const all = list.filter(s => s !== "Your move."), k = all.join(" "), again = count(k); mem.set(k, again + 1);
    if (again) return all.length < list.length ? [all[0]] : []; // heard before: in Try only the other side's move is still said
    return all.filter((s, i) => !i || !vNever(s));
  }
  if (place === "review" && V_ROUTINE.test(list[0])) {
    if (/^A good move, but/.test(list[0])) return []; // what follows is about the other move
    // each opening name once; then only what happened on the board
    const win = (s, i) => V_EVENT.test(s) || /^It attacks the \w+\.$/.test(s) && /^(When it moves|The \w+ can't move)/.test(list[i + 1] || "");
    list = list.filter((s, i) => /^A known opening move: /.test(s) ? !count(s) : V_TEACH.test(s) && vEver(s) < 2 || win(s, i) && !(/checkmate (next|in)|leads to/.test(s) && [...mem.keys()].some(x => /checkmate (next|in)|leads to/.test(x))));
    list.forEach(s => V_TEACH.test(s) && vEver(s, 1));
  } else list = vTrim(list);
  // "After the best reply, you win the rook. That capture doesn't work." and, in the summary, "you punished it. It takes the queen": the second one is about another move
  list = list.filter((s, i) => !(i && (s === "That capture doesn't work." && /^After the best reply/.test(list[i - 1]) || place === "card" && /you punished it\.$/.test(list[i - 1]) && /^It /.test(s))));
  if (place === "review") {
    if (list.length === 1 && /^A small slip/.test(list[0])) return []; // the mark on the move says that much
    // the same words as a move or two ago: once is enough
    const near = vMem.near, k = list.join(" "); vMem.near = [k, ...near].slice(0, 4); if (near.includes(k) && !/^(That's it|That isn't|Find something|Best was)/.test(k)) return []; // answers to a retry are always said
  }
  for (const s of list) {
    if (vNever(s)) continue;
    if (V_EVER.test(s) && vEver(s) >= 2) continue;
    if (place === "play") {
      if (/^(Look at checks, captures and threats|It leads to checkmate|Checkmate next move)/.test(s) && [...mem.keys()].some(x => x.slice(0, 12) === s.slice(0, 12))) continue; // once a game
      if (/^You're (White against|Black)|moves first\.$/.test(s)) { const k = list.join(" ").replace(/(Black\.|against [^.]*\.).*?( \S+ moves first\.|$).*/, "$1$2") + s; if (vMem.app.has(k)) continue; vMem.app.add(k); } // the same opponent again
    }
    if (place === "review" && / just made a mistake, and this move doesn't/.test(s)) { const row = vMem.n - vMem.missAt < 4; vMem.missAt = vMem.n; if (row) continue; } // both sides missing it in a row
    if (place === "lesson") {
      if (s === "Your turn." && count(s)) continue;
      if (/^Checkmate next move/.test(s)) mem.set("mate", 1); else if (s === "It's checkmate." && mem.get("mate")) { mem.delete("mate"); continue; } // just announced
      const side = /best move for (White|Black)|(White|Black)'s best move/.exec(s);
      if (side) { const now = side[1] || side[2]; if (mem.get("side") === now) continue; mem.set("side", now); }
      else if (count(s) >= 2 && !/^(You |You're |Your advantage|Checkmate\.|Stalemate|It's a draw|That's|Not |Keep |Carry )/.test(s)) continue;
    }
    mem.set(s, count(s) + 1); if (V_EVER.test(s)) vEver(s, 1);
    out.push(place === "review" || place === "card" && /^(You took|Your opponent got)/.test(s) ? vAlt(s, has) : s);
  }
  return out;
}
if (typeof module !== "undefined") module.exports = { vHabits, vNever, vReset, V_ALT };
