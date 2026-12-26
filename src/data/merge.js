/* ABOUT THIS FILE
   Combines two copies of a player's progress (this device's and the cloud's), so neither one wipes out the other.
   Used by store.js. mergeProgress(local, cloud, since) returns a new copy: the cloud's, plus every round this device
   has played after `since` (the last time the two copies agreed; null if they never did).
*/
const lastT = st => st && st.hist && st.hist.length ? st.hist[st.hist.length - 1][0] : 0;
const unionBy = (a, b, id) => { const m = new Map(); (b || []).concat(a || []).forEach(x => m.set(id(x), x)); return [...m.values()]; }; // a's version wins
const newestFirst = a => a.sort((x, y) => (y.t || 0) - (x.t || 0));
// is score a better than b in this game? A game can rank its scores its own way (N-Back does)
function betterScore(key, a, b, dir) {
  if (b == null) return a != null; if (a == null) return false;
  const g = gameById(String(key).split(".")[0]), rk = g && g.rank || (x => x), lo = (dir || g && g.dir) === "lo";
  return lo ? rk(a) < rk(b) : rk(a) > rk(b);
}
// the chess game in progress: the same game keeps the copy with more moves; a game already finished on either device is gone;
// of two different games the newer one stays (v178: moves are saved on the device only, so the cloud's copy can be behind)
function mergeCur(a, b, done) {
  const open = c => c && !done.has(c.id) ? c : null, x = open(a), y = open(b), n = c => (c.moves || []).length;
  if (!x || !y) return x || y || null;
  return x.id === y.id ? (n(x) >= n(y) ? x : y) : x.id > y.id ? x : y;
}
function mergeCoach(a, b, aNewer) {
  if (!a || !Object.keys(a).length) return b; if (!b || !Object.keys(b).length) return a;
  const [hi, lo] = aNewer ? [a, b] : [b, a], out = Object.assign({}, lo, hi), n = x => x.rk && x.rk.n || 0;
  out.games = newestFirst(unionBy(hi.games, lo.games, g => g.id)).slice(0, 30);
  if (n(a) || n(b)) { const top = n(a) === n(b) ? hi : n(a) > n(b) ? a : b, other = top === a ? b : a; // more ranked games = further along
    out.rk = Object.assign({}, top.rk, { hist: newestFirst(unionBy(top.rk.hist, other.rk && other.rk.hist, g => g.id)).slice(0, 200) }); }
  if (a.gone || b.gone) out.gone = [...new Set((a.gone || []).concat(b.gone || []))].sort((x, y) => y - x).slice(0, 100); // games over or dropped
  out.cur = mergeCur(a.cur, b.cur, new Set(out.games.concat(out.rk && out.rk.hist || []).map(g => g.id).concat(out.gone || [])));
  if (a.les || b.les) { out.les = {}; // lessons: keep every pass, whichever device it was on
    new Set(Object.keys(a.les || {}).concat(Object.keys(b.les || {}))).forEach(k => { const x = (hi.les || {})[k], y = (lo.les || {})[k], z = Object.assign({}, y, x);
      if (x && y) ["s", "t", "p", "n", "b", "w"].forEach(f => { if (x[f] != null || y[f] != null) z[f] = Math.max(+x[f] || 0, +y[f] || 0); }); out.les[k] = z; }); }
  return out;
}
// Mate Finder: w's rating counts, and the puzzles seen on either device stay seen (v185; pv 2 = the list is about today's puzzles)
function mergeChess(w, o) {
  const list = c => c && c.pv === 2 && c.seen || [], mine = new Set(list(w)), rest = list(o).filter(i => !mine.has(i));
  return rest.length ? Object.assign({}, w, { pv: 2, seen: rest.concat(list(w)).slice(-MATE_KEEP) }) : w;
}
// recheck (v178): two devices can write to the cloud at the same moment, and the later one wipes the earlier one's round. So every single
// round this device still has is compared with the cloud's list, also the ones it had already sent
function mergeProgress(local, cloud, since, recheck) {
  const copy = o => JSON.parse(JSON.stringify(o)), L = copy(local), C = copy(cloud), ep = d => d.epoch || 0;
  // an older copy is brought up to date first (migrations.js), so joining it can't undo or repeat a one-time change
  if (L.rs128 || C.rs128) { fixRules128(L); fixRules128(C); }
  fixSdmt(L); fixSdmt(C);
  // epoch = the last time a player erased or restored everything: that copy is the base, and older rounds stay gone
  const flip = ep(L) > ep(C), base = flip ? L : C, add = flip ? C : L;
  const from = Math.max(flip ? 0 : since || 0, ep(base)), played = Object.keys(add.stats || {}).length > 0;
  const addWins = !flip && (add.updated || 0) > (base.updated || 0) && (since != null || played) && ep(L) === ep(C);
  // settings and small things: the copy changed last wins, but a brand-new device never overrules the account
  const KEEP = ["stats", "days", "act", "chess", "coach", "levels", "trials", "rs128", "sdmt", "epoch"], out = Object.assign({}, base);
  if (addWins) Object.keys(add).forEach(k => { if (!KEEP.includes(k)) out[k] = k === "modes" ? Object.assign({}, base.modes, add.modes) : add[k]; });
  // Mate Finder: the copy with more rated puzzles is further along, so its rating stays (a tie: the one played last)
  const rated = d => ((d.stats || {}).mate || {}).plays || 0, ahead = rated(add) - rated(base);
  out.stats = base.stats || {}; out.act = base.act || (Object.keys(out.stats).length ? undefined : {}); const newer = {}, back = []; // back: the days of the rounds that are added
  Object.entries(add.stats || {}).forEach(([k, st]) => {
    const B = out.stats[k], have = new Set(((B && B.hist) || []).map(e => e[0]));
    // is this round already in the cloud, inside a merged block? (a device that never synced has no "since", so every round is checked)
    const inBlock = e => ((B && B.hist) || []).some(h => h[2] && e[0] >= (h[4] || h[0]) && e[0] <= h[0]);
    // (an empty cloud copy without an epoch was erased by an old version: nothing goes back in)
    const old = recheck && !flip && (ep(C) > 0 || Object.keys(C.stats || {}).length > 0);
    const fresh = (st.hist || []).filter(e => !have.has(e[0]) && ((e[4] || e[0]) > from ? since != null || !inBlock(e) : old && !e[2] && e[0] > ep(base) && !inBlock(e))); if (!fresh.length) return;
    newer[k] = lastT(st) > lastT(B);
    const T = out.stats[k] = B || { plays: 0, best: null, hist: [] }, dir = (gameById(k.split(".")[0]) || {}).dir;
    fresh.forEach(e => { T.plays += histN(e); if (betterScore(k, histBest(e), T.best)) T.best = histBest(e);
      const d = todayKey(new Date(e[0])); back.push(d); if (out.act) { out.act[d] = (out.act[d] || 0) + histN(e); } });
    T.hist = compactHist(T.hist.concat(fresh).sort((x, y) => x[0] - y[0]), dir, k);
  });
  out.days = [...new Set((base.days || []).concat(back, ep(L) !== ep(C) ? [] : (add.days || []).filter(d => d >= todayKey(new Date(from)))))].sort();
  if (ep(L) !== ep(C)) { out.updated = Math.max(L.updated || 0, C.updated || 0); return out; }
  out.chess = ahead > 0 || (!ahead && newer.mate) ? mergeChess(add.chess, base.chess) : mergeChess(base.chess, add.chess);
  if (newer.nback) out.levels = add.levels;
  out.coach = mergeCoach(add.coach, base.coach, addWins || !!newer.coach);
  const a = add.trials || {}, b = base.trials || {}, t = Object.assign({}, b, addWins ? a : {});
  if (addWins && !a.run) delete t.run;
  if (a.g1open || b.g1open) t.g1open = Math.min(a.g1open || Infinity, b.g1open || Infinity);
  if (a.g1 || b.g1) t.g1 = b.g1 || a.g1; // a cleared Trial stays cleared
  if (Object.keys(t).length) out.trials = t;
  out.updated = Math.max(L.updated || 0, C.updated || 0);
  return out;
}
