/* ABOUT THIS FILE
   Coach voice, part 1b: the spoken version of a game comment leaves out the move itself.
   - Dylan (2026-12-20, v172): the coach never says squares in game comments. The move stays in the written text
     and on the board; out loud the coach says what happens ("Black has a knight move, attacking your queen...").
     That keeps every spoken line a fixed sentence, so every line is recorded whole (no joining).
   - vSay(sentence): one spoken sentence (from vSpoken) in, the sentence the coach says out.
     Lesson lines keep their moves: they are recorded word for word and never get here (vSentences, voice-words.js).
   - vCut(sentence): a long one with several blanks becomes two whole sentences, so all of them can be recorded.
   - Ranked opponents' full names become "your opponent"; the short practice-bot names stay.
*/
const V_PC = "(?:king|queen|rook|bishop|knight)";
const V_FW = "(?:ay|bee|see|dee|ee|eff|gee|aitch)";
// a spoken move, as vSpoken writes it: "knight takes f7 check", "ee takes d5", "e4", "castles long", "rook ay e1"
const V_MV = `(?:${V_PC}(?: (?:from [a-h][1-8](?: to)?|${V_FW}|[1-8]|one|two|three|four|five|six|seven|eight))?(?: takes)? [a-h][1-8]|${V_FW} takes [a-h][1-8]|[a-h][1-8]|castles(?: long)?)(?: promoting to a ${V_PC})?(?: check(?:mate)?)?`;
// what kind of piece a spoken move moves
function vMovePiece(m) {
  const p = m.match(new RegExp(`^(${V_PC})`, "i"));
  return p ? p[1].toLowerCase() : /^castles/i.test(m) ? "castling" : "pawn";
}
const vAMove = m => (vMovePiece(m) === "castling" ? "castling" : `a ${vMovePiece(m)} move`);
const vCap = s => s.charAt(0).toUpperCase() + s.slice(1);
// [pattern, replacement]: $M stands for a move; a function gets the match and the moves found in it
const V_SAY = [
  [/\bIt allows \$M, checkmate on the back row\./, "It allows checkmate on the back row."],
  [/^\$M was winning\./, "There was a winning move."],
  [/^\$M was checkmate\./, "There was checkmate in one."],
  [/^taking on [a-h][1-8] doesn't work\./i, x => (x[0] === "t" ? "t" : "T") + "aking there doesn't work."],
  [/^After \$M, a few moves later /, "After the best reply, "],
  [/^After \$M, (?=(?:you|your opponent|[A-Z][a-z]+) (?:wins?|gets?|lose) )/, () => "After the best reply, "],
  [/ \(\$M\)\./, "."],
  [/^\$M wins it\./, "It can be won."],
  [/, so \$M just takes it\./, ", so it can just be taken."],
  [/^\$M takes it\./, "It gets taken."],
  [/, and \$M takes it\./, ", and it gets taken."],
  [/ was guarding (?:your opponent's|your|the|[A-Z]\w+'s) /, " was guarding the "],
  [/ on [a-h][1-8] was under attack/, " was under attack"],
  [/\bIt forgets to take back with \$M\./, "It forgets to take back."],
  [/^\$M was better:/, (x, m) => vCap(vAMove(m[0])) + " was better:"],
  [/^(.+?) (has|have) \$M, /, (x, m, a, b) => `${a} ${b} ${vAMove(m[0])}, `],
  [/\bIt allows \$M([,.])(?= |$)/, (x, m, p) => `It allows ${vAMove(m[0])}${p}`],
  [/Watch for \$M\./, (x, m) => vMovePiece(m[0]) === "castling" ? "Watch for castling." : `Watch for the ${vMovePiece(m[0])}.`],
  [/^Not a disaster, but \$M makes life harder\./, "Not a disaster, but the best reply makes life harder."],
  [/^The best answer is \$M\./, "There's a strong reply."],
  [/^Your best moment: \$M, /, (x, m) => `Your best moment: ${vAMove(m[0])}, `],
  [/^The game turned at \$M, and you punished it with \$M\./, "The game turned on one of their moves, and you punished it."],
  [/^The game turned at \$M([:.])/, (x, m, p) => `The game turned on one move${p}`],
  [/^(Your costliest move|The turning point) was \$M([:.])/, (x, m, a, p) => `${a} was ${vAMove(m[0])}${p}`],
  // playing, practising your mistakes, retrying, puzzles
  [/^Look at your (\w+) on [a-h][1-8]\./, "Look at your $1."],
  [/^Try \$M\./, (x, m) => `Try ${vAMove(m[0])}.`],
  [/^You played \$M here, which was /, "Your move here was "],
  [/^You played \$M here\.$/, ""],
  [/^\$M works\.$/, ""],
  [/^\$M isn't better\./, "That isn't better."],
  [/^The move was \$M\./, (x, m) => `Best was ${vAMove(m[0])}.`],
  [/^The answer was \$M\./, (x, m) => `The answer was ${vAMove(m[0])}.`],
  [/^Your opponent played \$M\.$/, ""],
  [/^Ranked, ten minutes, against .+\.$/, "This is a ranked game, ten minutes each."],
  [/^Tap and I'll play/, "Tap the arrow and I'll play"],
  [/^Tap to go through/, "Tap the arrow to go through"],
  // counts and move numbers: too many different ones to record
  [/^.+ moves changed this game\.$/, "Let's look at the moves that changed this game."],
  [/ around move [\w ]+?(?=, but the| and fought)/, () => " at one point"],
  [/^Your opponent slipped [\w ]+ times without/, "Your opponent slipped more than once without"],
  [/^\$M[.!]?$/, ""],
  [/^\$M isn't it\./, "That isn't it."],
  [/^(Best|Better) was \$M([,.])/, (x, m, a, p) => `${a} was ${vAMove(m[0])}${p}`],
  [/^The punishing move was \$M\./, (x, m) => `The punishing move was ${vAMove(m[0])}.`],
  [/^A good move, but \$M was a little stronger\./, "A good move, but there was a slightly stronger one."],
  [/^(.+?) (?:has|have) castling, /, "$1 can castle, "],
  [/^The idea is castles(?: long)?(?: check)? next\./, "The idea is to castle next."],
  [/\bgets ready for castles(?: long)?(?: check)?\b/, "gets ready to castle"],
  [/^The idea is \$M next\./, (x, m) => `The idea is ${vAMove(m[0])} next.`],
  [/\bgets ready for \$M/, (x, m) => `gets ready for ${vAMove(m[0])}`],
  [/\bthreatens \$M/, (x, m) => `threatens ${vAMove(m[0])}`],
  [/^The best reply is \$M\./, (x, m) => `The best reply is ${vAMove(m[0])}.`],
  [/^It can be chased with \$M\./, (x, m) => `It can be chased with ${vAMove(m[0])}.`],
  [/^Now \$M takes it\./, "Now it can be taken."],
  [/^Your best answer is \$M\./, (x, m) => `Your best answer is ${vAMove(m[0])}.`],
  [/^Still winning, but \$M was checkmate\./, "Still winning, but there was checkmate in one."],
  // general ones last
  [/, starting with \$M\./, "."],
  [/\b(checkmate|start an attack|attacking it) with \$M\./, "$1."],
  // "wins your knight on e5", "you lose the rook on a1 for a bishop", "threatens to take the queen on d8"
  [new RegExp(`\\b((?:wins?|loses?|take) (?:your|the|their|[A-Z][a-z]+'s|[A-Z][a-z]+ [A-Z][a-z]+'s) (?:${V_PC}|pawn)) on [a-h][1-8]`), "$1"],
].map(([re, to]) => {
  const src = re.source.split("\\$M").join(`(${V_MV})`);
  return [new RegExp(src, re.flags + (re.source.includes("\\$M") ? "i" : "")), to];
});
// ranked opponents' full names ("Abel Ashby"), as one pattern; null until the chess bots have loaded
let vNamesRe;
function vNames() {
  if (vNamesRe === undefined && typeof CC_RK_FIRST !== "undefined" && typeof CC_RK_LAST !== "undefined")
    vNamesRe = new RegExp(`\\b(?:(?:${CC_RK_FIRST.join("|")}) (?:${CC_RK_LAST.join("|")})|${CC_RK_HEAD.map(x => x[0]).join("|")})(?:'s)?\\b`, "g");
  return vNamesRe || null;
}
function vSay(s, names) {
  let t = String(s);
  if (names && names.test) t = t.replace(names, m => (/'s$/.test(m) ? "your opponent's" : "your opponent")).replace(/^your/, "Your");
  // "The turning point was Nf3: Bxc2 was winning." Each part after a colon is its own clause
  return vSayPart(t).split(/(?<=:) /).map((part, i) => (i && !new RegExp(`^${V_MV}[.!]?$`, "i").test(part) ? vSayPart(part) : part)).join(" ");
}
// "attacking your rook and king at once" -> "attacking the king and rook at once": always in the same order, so each pair
// needs one recording. Three pieces or more are only counted.
const V_RANK = ["king", "queen", "rook", "bishop", "knight"], V_HIT = `(?:two |three )?${V_PC}s?`;
const vPair = t => t.replace(new RegExp(`\\b(attacks|attacking) (?:your opponent's|your|their|the|[A-Z]\\w+'s) (${V_HIT}(?:(?:, | and )${V_HIT})*) at once`), (m, verb, list) => {
  const a = list.split(/, | and /).flatMap(x => { const p = V_RANK.find(r => x.includes(r)); return Array(/^two /.test(x) ? 2 : /^three /.test(x) ? 3 : 1).fill(p); })
    .sort((x, y) => V_RANK.indexOf(x) - V_RANK.indexOf(y));
  return `${verb} ${a.length > 2 ? `${a.length === 3 ? "three" : "several"} pieces` : a[0] === a[1] ? `two ${a[0]}s` : `the ${a.join(" and ")}`} at once`;
});
function vSayPart(t) {
  t = vPair(t);
  for (const [re, to] of V_SAY) {
    t = t.replace(re, (...a) => {
      if (typeof to === "string") return a[0].replace(re, to);
      // moves inside the match, in order
      const moves = a[0].match(new RegExp(V_MV, "gi")) || [];
      const groups = a.slice(1, -2).filter(g => g !== undefined && !new RegExp(`^${V_MV}$`, "i").test(g));
      return to(a[0], moves, ...groups);
    });
  }
  return t;
}
// one long line with a move in front becomes two whole sentences, so a small set of recordings covers them all:
// "The turning point was a knight move: it allows checkmate." -> "The turning point was a knight move." "It allows checkmate."
const V_TWO = [
  [/^((?:An? \w+ move|Castling) was better|The turning point was [^:]+|Your costliest move was [^:]+|The game turned on one move): (.+)$/, m => vCap(m)],
  [/^(It allows (?:a \w+ move|castling)), which (.+)$/, m => "That " + m],
  [/^(It allows (?:a \w+ move|castling)), attacking (.+)$/, m => "That attacks " + m],
  [/^((?:It|That) attacks .+ at once),? and ((?:wins|gets) .+)$/, m => "It " + m],
  [/^(It starts a chain of moves) that (.+)$/, m => "That " + m],
  [/^(.+ (?:(?:has|have) a \w+ move|can castle)), ((?:attacking|hitting|opening|and the) .+)$/, m =>
    m.replace(/^attacking/, "It attacks").replace(/^hitting/, "It hits").replace(/^opening/, "It opens").replace(/^and the/, "The")],
];
function vCut(s) {
  for (const [re, rest] of V_TWO) { const m = s.match(re); if (m) return [m[1] + ".", ...vCut(rest(m[2]))]; }
  return [s];
}
if (typeof module !== "undefined") module.exports = { vSay, vNames, vMovePiece, vCut, V_MV };
