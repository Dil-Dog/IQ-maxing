/* ABOUT THIS FILE
   Ranked rating (Glicko, like chess.com).
*/
// v104 Glicko rating for ranked (like chess.com): a rating deviation (RD) says how sure the app is of your rating.
// New players start at RD 350 so early results move the rating a lot; each game lowers RD toward 50 (about +-8 a game).
// RD drifts back up while you don't play ranked (50 -> 350 over about two years).
const CC_GL = { q: Math.LN10 / 400, max: 350, min: 50, bot: 50, c2: (350 * 350 - 50 * 50) / 730, prov: 110 };
const ccGlG = rd => 1 / Math.sqrt(1 + 3 * CC_GL.q * CC_GL.q * rd * rd / (Math.PI * Math.PI));
function ccGlRd(R, now) { // RD now, after any idle time
  if (R.rd == null) R.rd = Math.max(CC_GL.min, Math.min(CC_GL.max, 1 / Math.sqrt(1 / (CC_GL.max * CC_GL.max) + (R.n || 0) * 8.2e-6)));
  const days = R.lt ? Math.max(0, ((now || Date.now()) - R.lt) / 864e5) : 0;
  return Math.min(CC_GL.max, Math.sqrt(R.rd * R.rd + CC_GL.c2 * days));
}
function ccGlUpd(r, rd, oppR, s) { // one game against a bot
  const g = ccGlG(CC_GL.bot), E = 1 / (1 + Math.pow(10, -g * (r - oppR) / 400)), d2 = 1 / (CC_GL.q * CC_GL.q * g * g * E * (1 - E)), v = 1 / (1 / (rd * rd) + 1 / d2);
  return { r: r + CC_GL.q * v * g * (s - E), rd: Math.max(CC_GL.min, Math.sqrt(v)) };
}
const ccGlLeft = rd => rd <= CC_GL.prov ? 0 : Math.ceil((1 / (CC_GL.prov * CC_GL.prov) - 1 / (rd * rd)) / 8.2e-6);
