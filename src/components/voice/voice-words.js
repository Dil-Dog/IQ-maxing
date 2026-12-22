/* ABOUT THIS FILE
   Coach voice, part 1: turns what the coach writes into what the coach says.
   - vSpoken(text): chess notation into words ("Nxe5+" -> "knight takes e5 check", "O-O" -> "castles",
     "1.e4" -> "e4"), numbers into words, HTML tags removed.
   - vWritten(text): the spoken text split into sentences, word for word (squares and moves are said).
   - vSentences(text, has): what the coach really says, each sentence one recording. A sentence recorded word for word
     (has(sentence) is true: lesson lines) is said as written; any other goes through vSay and vCut (voice-say.js),
     which leave the move itself out, so game comments never say a square.
   - vKey(sentence): the sentence in plain lowercase words, used to look up its recording.
   - vPlan(words, has): for a sentence with no recording of its own, the fewest recorded pieces that make it up.
   The recording tool (app-src/voice/) runs this same file, so the app and the recordings always agree.
*/
const V_PIECE = { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight" };
const V_FILE = { a: "ay", b: "bee", c: "see", d: "dee", e: "ee", f: "eff", g: "gee", h: "aitch" }; // a lone file letter, said clearly
const V_ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const V_TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function vNum(n) {
  n = +n;
  if (n < 20) return V_ONES[n];
  if (n < 100) return V_TENS[Math.floor(n / 10)] + (n % 10 ? " " + V_ONES[n % 10] : "");
  if (n < 1000) return V_ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + vNum(n % 100) : "");
  if (n < 10000 && n % 1000 && Math.floor(n / 100) % 10) return vNum(Math.floor(n / 100)) + " " + (n % 100 ? (n % 100 < 10 ? "oh " : "") + vNum(n % 100) : "hundred"); // ratings: 1523 -> fifteen twenty three
  if (n < 10000 && n % 1000 === 0) return V_ONES[n / 1000] + " thousand";
  if (n < 10000) return V_ONES[Math.floor(n / 1000)] + " thousand " + vNum(n % 1000);
  return String(n).split("").map(d => V_ONES[+d]).join(" ");
}
function vSpoken(text) {
  let t = " " + String(text || "") + " ";
  t = t.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, " and ").replace(/&#39;|&apos;|[’‘]/g, "'")
    .replace(/&quot;|[“”]/g, '"').replace(/&lt;|&gt;/g, " ").replace(/[–—]/g, ", ").replace(/…/g, ".");
  const chk = (c, rest) => !c || /^\s*(is|gives|was)?\s*(a\s)?(checks?|checkmate|mate)\b/i.test(rest) ? "" : c === "#" ? " checkmate" : " check";
  // move numbers are left out, the way players say moves out loud: "1.e4 e5 2.Nf3" -> "e4 e5 knight f3"
  t = t.replace(/\b(\d{1,3})\.(?:\.\.)?\s?(?=[KQRBN][a-h1-8x]|O-O|[a-h][1-8x])/g, "").replace(/\be\.p\./g, "en passant");
  t = t.replace(/(\s)\.{1,3}\s?(?=[KQRBN][a-h1-8x]|O-O|[a-h][1-8x])/g, "$1"); // "Against ...d5" -> "Against d5"
  t = t.replace(/\bwritten O-O-O\b/g, "written O O O").replace(/\bwritten O-O\b/g, "written O O");
  // castling
  t = t.replace(/\bO-O-O([+#])?/g, (m, c, i, s) => "castles long" + chk(c, s.slice(i + m.length)))
    .replace(/\bO-O([+#])?/g, (m, c, i, s) => "castles" + chk(c, s.slice(i + m.length)));
  // piece moves: Nf3, Nbd2, R1e2, Qxe7+, Qh7#
  t = t.replace(/\b([KQRBN])([a-h]?[1-8]?)(x?)([a-h][1-8])([+#])?(?![a-z0-9])/g, (m, p, d, x, sq, c, i, s) =>
    `${V_PIECE[p]}${d ? " " + (d.length === 2 ? `from ${d}${x ? "" : " to"}` : V_FILE[d] || d) : ""}${x ? " takes" : ""} ${sq}${chk(c, s.slice(i + m.length))}`);
  // pawn moves: exd5, e8=Q, d5+
  t = t.replace(/\b([a-h])x([a-h][1-8])(?:=?([QRBN]))?([+#])?(?![a-z0-9])/g, (m, f, sq, pr, c, i, s) =>
    `${V_FILE[f]} takes ${sq}${pr ? " promoting to a " + V_PIECE[pr] : ""}${chk(c, s.slice(i + m.length))}`);
  t = t.replace(/\b([a-h][1-8])(?:=([QRBN]))?([+#])?(?![a-z0-9])/g, (m, sq, pr, c, i, s) =>
    `${sq}${pr ? " promoting to a " + V_PIECE[pr] : ""}${chk(c, s.slice(i + m.length))}`);
  // "h-rook", "e-file", "f-pawn"
  t = t.replace(/\b([a-h])-(?=[a-z]{3})/g, (m, f) => V_FILE[f] + " ");
  t = t.replace(/\b([a-h])-(?=\s(?:and|or)\s[a-z])/g, (m, f) => V_FILE[f]); // "the a- and b-files"
  t = t.replace(/\b([a-h][1-8])-([a-h][1-8])\b/g, "$1 to $2"); // "the a2-g8 diagonal"
  // moves in a row get a comma, so the voice pauses between them (a comma doesn't change the recording's name)
  t = t.replace(new RegExp(`\\b(${V_MV}) (?=${V_MV}(?![a-z]))`, "gi"), "$1, ");
  // numbers that aren't squares: 10, 1,500, 12%, 2nd
  t = t.replace(/(\d+)%/g, "$1 percent").replace(/(\d),(\d{3})/g, "$1$2")
    .replace(/(^|[^a-z0-9])(\d+)(st|nd|rd|th)?(?![0-9])/gi, (m, a, n, o) => a + (o ? vOrd(+n) : vNum(n)));
  // a sentence that now starts with a number word ("2 lines" -> "two lines") still starts with a capital
  t = t.replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, a, c) => a + c.toUpperCase());
  return t.replace(/\s+([,.!?;:])/g, "$1").replace(/\s+/g, " ").trim();
}
function vOrd(n) {
  const w = vNum(n), last = w.split(" ").pop(), irr = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
  return w.slice(0, w.length - last.length) + (irr[last] || (last.endsWith("y") ? last.slice(0, -1) + "ieth" : last + "th"));
}
const vWritten = text => vSpoken(text).split(/(?<=[.!?:])\s+(?=["'(]?[A-Z0-9])/).map(s => s.trim()).filter(s => /[a-z0-9]/i.test(s));
function vSentences(text, has) {
  const out = [];
  for (const s of vWritten(text)) {
    if (has && has(s)) { out.push(s); continue; }
    if (s === "It castles." && /castling\.$/.test(out[out.length - 1])) continue; // "Try castling. It castles."
    out.push(...vCut(vSay(s, vNames())).filter(x => /[a-z0-9]/i.test(x)));
  }
  return out;
}
function vKey(s) {
  return String(s).toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}
// a short name for a whole-sentence key (FNV-1a), so the recordings' index stays small
function vHash(k) { let h = 0x811c9dc5; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }
// splits a sentence's words into the fewest recorded pieces. has(key) says whether a piece was recorded.
// Returns [[from, to], ...] word ranges, or null when some word was never recorded.
function vPlan(words, has, maxLen = 14) {
  const n = words.length, cost = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(-1); cost[0] = 0;
  for (let i = 0; i < n; i++) {
    if (cost[i] === Infinity) continue;
    for (let j = i + 1; j <= Math.min(n, i + maxLen); j++) {
      const c = cost[i] + (j - i === 1 ? 1.4 : 1);
      if (c < cost[j] && has(words.slice(i, j).join(" "))) { cost[j] = c; from[j] = i; }
    }
  }
  if (cost[n] === Infinity) return null;
  const out = []; for (let j = n; j > 0; j = from[j]) out.unshift([from[j], j]);
  return out;
}
if (typeof module !== "undefined" && typeof vSay === "undefined") { const vs = require("./voice-say.js"); global.vSay = vs.vSay; global.vNames = vs.vNames; global.vCut = vs.vCut; global.V_MV = vs.V_MV; }
if (typeof module !== "undefined") module.exports = { vSpoken, vWritten, vSentences, vKey, vNum, vPlan, vHash };
