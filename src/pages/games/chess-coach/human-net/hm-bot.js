/* ABOUT THIS FILE
   Human-style bot moves: asks the one-for-all-ratings network (hm-one.js) and picks a move the way a player of that rating would.
   Also loads the older per-band networks (hm-net.js) for the review's game rating.
*/
// v173: one network for every rating, trained on 2026 Lichess rapid games (tools in app-src/hm2/), which also hears both
// clocks. Bots from 400 to 2400 use it. The file (hm-files.js) is fetched the first time a bot needs it and kept on the
// phone by the Home Screen app's offline worker (home-app/sw.js).
// The network alone doesn't calculate, so stronger players also weigh what the bot's engine sees (its deep look):
// chance ~ exp(K * (a * network log-chance + beta * engine score drop in pawns)); a, beta and K are in hm-fit.js.
@include pages/games/chess-coach/human-net/hm-one.js
const HM_BANDS = [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400];
const HM = { nets: {}, wait: {} };
function hmNet(b) {
  if (HM.nets[b]) return Promise.resolve(HM.nets[b]);
  if (!HM.wait[b]) HM.wait[b] = fetch(HM_FILES[b]).then(r => { if (!r.ok) throw new Error("hm " + b); return r.json(); })
    .then(j => Uint8Array.from(atob(j.b64), c => c.charCodeAt(0)).buffer) // weights are base64 in JSON (artifact-safe)
    .then(buf => (HM.nets[b] = hmLoad(buf, 6, 64))).catch(e => { delete HM.wait[b]; throw e; });
  return HM.wait[b];
}
// the two bands around rating r and how much of the upper one to use (the fitted numbers in hm-fit.js are per band)
function hmBands(r) {
  const x = Math.max(400, Math.min(2400, r)), i = Math.min(HM_BANDS.length - 2, Math.floor((x - 400) / 200));
  return [HM_BANDS[i], HM_BANDS[i + 1], (x - HM_BANDS[i]) / 200];
}
const hmMix = (T, r) => { const [a, b, t] = hmBands(r); return (1 - t) * T[a] + t * T[b]; };
// start loading the bots' network when a game opens, so the first move isn't held up; false if it can't load (offline)
const hmPreload = () => hm1Load().then(() => true, () => false);
const hmReady = () => HM1.ok;
// the network's log-chance for every legal move (same order as chess.js verbose moves) for a player of rating r, from the
// background worker, or null if it failed. clock: the game's { w, b } in ms, or null. The network learned from rapid games,
// so any clock is passed on as the same share of a 10-minute one; with no clock it gets the time players usually have left.
function hmAsk(game, r, clock, start) {
  const vb = game.moves({ verbose: true }), black = game.turn() === "b", h = game.history({ verbose: true }), ply = h.length;
  const usual = 600 * Math.max(.25, 1 - ply / 130), left = c => clock ? Math.max(30, 600 * Math.min(1, clock[c] / start)) : usual;
  const R = Math.max(400, Math.min(2400, r)), cv = hmCond(R, R, left(black ? "b" : "w"), left(black ? "w" : "b"), 600, 0, ply);
  return hm1Run(hmPlanes(game, h[ply - 1]), cv).then(y => {
    const lg = vb.map(m => y[hmIndex(m, black)]), mx = Math.max(...lg), z = mx + Math.log(lg.reduce((s, v) => s + Math.exp(v - mx), 0));
    return lg.map(v => v - z);
  }).catch(() => null);
}
// pick a move (uci) for rating r from the network's log-chances (lp, from hmAsk) and the engine's deep-look scores (res.moves); a bot's style bonus (bias, centipawns)
// adds one unit of log-chance per pawn
function hmPick(res, game, r, lp, bias) {
  const vb = game.moves({ verbose: true }), sc = new Map(res.moves.map(m => [m.uci, m.score]));
  const best = Math.max(...res.moves.map(m => m.score)), A = hmMix(HM_FIT_A, r), B = hmMix(HM_FIT_B, r), K = hmMix(HM_SHARP, r) * (r < 400 ? 1 - HM_WEAK * (400 - r) / 300 : 1);
  const L = vb.map((m, i) => { const s = sc.get(ccUci(m)); return K * (A * lp[i] + B * Math.max(-1500, (s == null ? best - 1500 : s) - best) / 100) + (bias ? bias(ccUci(m)) : 0) / 100; });
  const mx = Math.max(...L), ex = L.map(v => Math.exp(v - mx)), tot = ex.reduce((p, q) => p + q, 0);
  let x = Math.random() * tot; for (let i = 0; i < vb.length; i++) { x -= ex[i]; if (x <= 0) return ccUci(vb[i]); }
  return ccUci(vb[vb.length - 1]);
}
