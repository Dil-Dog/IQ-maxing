/* ABOUT THIS FILE
   Chess Coach's named practice bots and the clock choices.
*/
const CC_BOTS = [
  { id: "pip", name: "Pip", r: 400, tag: "Just learned how the pieces move. Loves pushing pawns.", d: 1, ms: 150, noise: 260, blunder: 0.3, cap: 3000, style: "pawns", book: 0.2 },
  { id: "bram", name: "Bram", r: 650, tag: "Grabs anything you leave loose, and leaves things loose too.", d: 1, ms: 200, noise: 170, blunder: 0.16, cap: 700, style: "greedy", book: 0.35 },
  { id: "juno", name: "Juno", r: 900, tag: "Goes after your king early. Sometimes too early.", d: 2, ms: 250, noise: 110, blunder: 0.1, cap: 500, style: "attack", book: 0.5 },
  { id: "otto", name: "Otto", r: 1150, tag: "Solid and patient. Happy to trade pieces.", d: 3, ms: 350, noise: 70, blunder: 0.06, cap: 350, style: "solid", book: 0.65 },
  { id: "mira", name: "Mira", r: 1400, tag: "Sharp tactician. Watch out for forks.", d: 4, ms: 450, noise: 45, blunder: 0.035, cap: 300, style: "", book: 0.8 },
  { id: "wren", name: "Wren", r: 1650, tag: "Squeezes you slowly. Rarely gives anything away.", d: 5, ms: 650, noise: 25, blunder: 0.015, cap: 220, style: "solid", book: 0.9 },
  { id: "vale", name: "Vale", r: 1900, tag: "Club champion. Plays real openings and punishes slips.", d: 7, ms: 1000, noise: 12, blunder: 0.005, cap: 150, style: "", book: 0.95 },
  { id: "atlas", name: "Atlas", r: 2200, tag: "The engine at full stretch on your phone.", d: 64, ms: 2200, noise: 0, blunder: 0, cap: 0, style: "", book: 1 },
];
// Bots stay on the built-in engine: tested against rating-limited Stockfish 16, Vale scored 1944 and Atlas 2200, right on their labels, while Stockfish-driven Vale beat a 2500 level 8-0. Lower this to let bots use Stockfish.
const CC_SF_BOTS = Infinity;
const CC_MIRROR = { id: "mirror", name: "Mirror", tag: "Plays at your rating and shifts with the game to keep it close.", style: "" };
const ccBot = id => id === "mirror" ? CC_MIRROR : /^rk/.test(id) ? ccRkBot(id) || CC_BOTS[2] : ccHuman(CC_BOTS.find(b => b.id === id) || CC_BOTS[2]);
// practice bots under 1900 play with the measured settings for their rating (the numbers above stay as the engine table)
const ccHuman = b => b.r >= 1900 ? b : Object.assign({}, b, ccRkParams(b.r), { id: b.id, name: b.name, tag: b.tag, style: b.style, r: b.r });
// strength settings for any rating, blended between neighbouring bots
function ccParams(R) {
  const L = CC_BOTS; if (R <= L[0].r) return Object.assign({}, L[0], { r: R });
  if (R >= L[L.length - 2].r) { const a = L[L.length - 2]; return Object.assign({}, a, { r: R, d: R >= 2100 ? 9 : a.d, ms: R >= 2100 ? 1500 : a.ms }); }
  let i = 0; while (L[i + 1].r < R) i++;
  const a = L[i], b = L[i + 1], t = (R - a.r) / (b.r - a.r), m = (x, y) => x + (y - x) * t;
  return { r: R, d: Math.round(m(a.d, b.d)), ms: m(a.ms, b.ms), noise: m(a.noise, b.noise), blunder: m(a.blunder, b.blunder), cap: m(a.cap, b.cap), style: "", book: m(a.book, b.book) };
}
const CC_CLOCKS = [{ k: "off", label: "No clock" }, { k: "10", label: "10 min", t: 600, inc: 0 }, { k: "5+3", label: "5 + 3", t: 300, inc: 3 }, { k: "3+2", label: "3 + 2", t: 180, inc: 2 }];
