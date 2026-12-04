/* ABOUT THIS FILE
   The human move model: how a real player of a given rating picks a move, fitted to Lichess games. Bots under it play like people.
*/
// Fitted on 5,600 positions from Lichess rapid games (Oct + Nov 2026), 800 per rating band 600-2400, by the moves the
// players really chose (app-src/cal3/fit2.py). Each move a player takes one of three looks (as in bot-lapses.js):
// deep (the bot's full search), short (one move plus captures) or blind (one move, no replies). Within a look, a move's
// chance grows with its engine score (weight beta per pawn) and with what people notice (bot-human.js features).
// Every number is a quadratic in x = (rating - 1500) / 900: rows are [constant, x, x squared], columns deep, short, blind.
const CC_HM_B = [[4.236,0.948,-2.455],[1.121,0.421,0.609],[1.779,-0.343,-0.704]];
const CC_HM_P = [[0.581,0.533,-1.551],[1.077,0.216,-1.293],[-0.037,0.202,-0.042]];
const CC_HM_W = [[[0.218,1.389,0.677],[-0.105,0.06,0.109],[0.493,0.965,0.682],[0.437,-0.036,0.769],[1.033,1.689,0.171],[0.282,0.292,0.109],[0.017,-0.363,0.065],[0.027,-0.302,-0.301],[-0.613,-0.338,0.012],[-0.477,-0.174,0.019],[-0.255,-0.805,-0.074],[0.724,0.556,0.153],[-0.412,-0.257,-0.463],[-0.036,-0.274,0.067],[0.033,0.387,0.097],[-0.106,-0.112,-0.023],[-0.079,-0.124,0.136],[0.028,0.835,0.477],[-0.099,0.806,-0.253],[0.158,0.048,-0.14]],[[-0.247,-0.401,-0.112],[-0.198,-0.014,-0.098],[0.103,0.079,-0.149],[-0.506,0.415,-0.145],[0.118,0.045,-0.113],[-0.13,0.055,-0.012],[0.147,-0.021,0.067],[-0.502,0.109,-0.131],[0.185,-0.358,0.197],[-0.014,0.263,-0.118],[0.194,-0.093,0.111],[-0.141,0.145,-0.217],[0.189,-0.033,-0.086],[-0.152,0.021,-0.095],[0.183,-0.527,0.149],[-0.02,-0.035,-0.002],[0.065,-0.12,-0.154],[0.036,-0.199,-0.028],[0.266,0.119,-0.071],[0.015,0.15,0.105]],[[-0.114,-0.034,0.012],[-0.227,-0.253,0.045],[0.103,-0.042,0.023],[0.192,-0.094,0.05],[0.156,0.581,0.096],[-0.121,-0.026,0.021],[-0.089,0.074,-0.303],[0.176,-0.177,0.25],[-0.008,-0.22,-0.135],[-0.21,-0.098,0.089],[0.096,-0.134,-0.017],[-0.057,0.14,0.174],[-0.357,0.16,0.107],[0.255,-0.015,0.177],[-0.049,0.253,0.002],[0.0,-0.024,-0.004],[-0.136,0.007,0.139],[-0.331,-0.245,-0.087],[0.111,0.293,-0.123],[0.164,0.036,-0.108]]];
function ccHumanPar(r) {
  const x = (Math.max(300, Math.min(2500, r)) - 1500) / 900, X = [1, x, x * x], lin = M => [0, 1, 2].map(c => X[0] * M[0][c] + X[1] * M[1][c] + X[2] * M[2][c]);
  const beta = lin(CC_HM_B).map(v => Math.log1p(Math.exp(v))), p = lin(CC_HM_P).map(Math.exp), s = p[0] + p[1] + p[2];
  const w = CC_HM_W[0].map((_, f) => [0, 1, 2].map(c => X[0] * CC_HM_W[0][f][c] + X[1] * CC_HM_W[1][f][c] + X[2] * CC_HM_W[2][f][c]));
  return { beta, pi: p.map(v => v / s), w };
}
// pick a move the way a player of rating r would, from the engine's scores for every move (one look c) and style bonuses
function ccHumanPick(res, game, r, c, bias, sharp) {
  // under 400 there are no real players to fit, so the score weight just fades (more random moves)
  const H = ccHumanPar(r), k = (r < 400 ? Math.max(.25, r / 400) : 1) * (sharp || ccHumanSharp(r)), vb = game.moves({ verbose: true }), F = ccHumanFeats(game, vb), sc = new Map(res.moves.map(m => [m.uci, m.score]));
  const best = Math.max(...res.moves.map(m => m.score)), lg = vb.map((v, i) => {
    const s = sc.get(ccUci(v)); if (s == null) return -1e9;
    return k * H.beta[c] * (Math.max(-1500, s - best) + (bias ? bias(ccUci(v)) : 0)) / 100 + F[i].reduce((a, f, j) => a + f * H.w[j][c], 0);
  });
  const mx = Math.max(...lg), ex = lg.map(v => Math.exp(v - mx)), tot = ex.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot; for (let i = 0; i < vb.length; i++) { x -= ex[i]; if (x <= 0) return ccUci(vb[i]); }
  return ccUci(vb[vb.length - 1]);
}
// Playing straight from the fitted model, bots from about 1500 up blundered more in full games than real players of their
// rating (the quick looks are fitted loosely because they predict human moves less well). The score weight is
// sharpened with rating so full-game mistake rates match real Lichess games (app-src/cal3/spstats.js).
const CC_HM_SHARP = [[1200, 1], [1500, 1.6], [1800, 2.2], [2100, 3], [2400, 3.5]];
function ccHumanSharp(r) {
  const T = CC_HM_SHARP, x = Math.max(T[0][0], Math.min(T[T.length - 1][0], r)); let i = 1; while (i < T.length - 1 && T[i][0] < x) i++;
  return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]);
}
