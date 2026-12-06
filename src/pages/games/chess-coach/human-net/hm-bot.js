/* ABOUT THIS FILE
   Human-style bot moves: loads the rating-band networks (hm-net.js) and picks a move the way a player of that rating would.
*/
// One network per Lichess rating band, 400 to 2400 in steps of 200, each trained on that band's rapid games (Nov 2026,
// tools in app-src/hm/). A rating between two bands mixes the two networks. The files (hm-files.js) are fetched the first
// time a bot needs them and kept on the phone by the Home Screen app's offline worker (home-app/sw.js).
// The network alone doesn't calculate, so stronger players also weigh what the bot's engine sees (its deep look):
// chance ~ exp(K * (a * network log-chance + beta * engine score drop in pawns)), a and beta fitted per band to the moves
// real players chose (app-src/hm/fithyb.py), K set so whole games have real players' mistake rates (HM_SHARP).
const HM_BANDS = [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400];
const HM = { nets: {}, wait: {} };
function hmNet(b) {
  if (HM.nets[b]) return Promise.resolve(HM.nets[b]);
  if (!HM.wait[b]) HM.wait[b] = fetch(HM_FILES[b]).then(r => { if (!r.ok) throw new Error("hm " + b); return r.json(); })
    .then(j => Uint8Array.from(atob(j.b64), c => c.charCodeAt(0)).buffer) // weights are base64 in JSON (artifact-safe)
    .then(buf => (HM.nets[b] = hmLoad(buf, 6, 64))).catch(e => { delete HM.wait[b]; throw e; });
  return HM.wait[b];
}
// the two bands around rating r and how much of the upper one to use
function hmBands(r) {
  const x = Math.max(400, Math.min(2400, r)), i = Math.min(HM_BANDS.length - 2, Math.floor((x - 400) / 200));
  return [HM_BANDS[i], HM_BANDS[i + 1], (x - HM_BANDS[i]) / 200];
}
// start loading a bot's networks when a game opens, so its first move isn't held up; false if they can't load (offline)
function hmPreload(r) { const [a, b] = hmBands(r); return Promise.all([hmNet(a), hmNet(b)]).then(() => true, () => false); }
const hmReady = r => { const [a, b] = hmBands(r); return !!(HM.nets[a] && HM.nets[b]); };
const hmMix = (T, r) => { const [a, b, t] = hmBands(r); return (1 - t) * T[a] + t * T[b]; };
// network log-chance for every legal move (chess.js verbose moves) for a player of rating r
function hmLogChances(game, vb, r) {
  const [a, b, t] = hmBands(r), black = game.turn() === "b", h = game.history({ verbose: true }), x = hmPlanes(game, h[h.length - 1]);
  const ya = hmForward(HM.nets[a], x), yb = t > 0 ? hmForward(HM.nets[b], x) : ya;
  const lg = vb.map(m => { const i = hmIndex(m, black); return (1 - t) * ya[i] + t * yb[i]; });
  const mx = Math.max(...lg), z = mx + Math.log(lg.reduce((s, v) => s + Math.exp(v - mx), 0));
  return lg.map(v => v - z);
}
// pick a move (uci) for rating r from the engine's deep-look scores (res.moves); a bot's style bonus (bias, centipawns)
// adds one unit of log-chance per pawn
function hmPick(res, game, r, bias) {
  const vb = game.moves({ verbose: true }), lp = hmLogChances(game, vb, r), sc = new Map(res.moves.map(m => [m.uci, m.score]));
  const best = Math.max(...res.moves.map(m => m.score)), A = hmMix(HM_FIT_A, r), B = hmMix(HM_FIT_B, r), K = hmMix(HM_SHARP, r);
  const L = vb.map((m, i) => { const s = sc.get(ccUci(m)); return K * (A * lp[i] + B * Math.max(-1500, (s == null ? best - 1500 : s) - best) / 100) + (bias ? bias(ccUci(m)) : 0) / 100; });
  const mx = Math.max(...L), ex = L.map(v => Math.exp(v - mx)), tot = ex.reduce((p, q) => p + q, 0);
  let x = Math.random() * tot; for (let i = 0; i < vb.length; i++) { x -= ex[i]; if (x <= 0) return ccUci(vb[i]); }
  return ccUci(vb[vb.length - 1]);
}
