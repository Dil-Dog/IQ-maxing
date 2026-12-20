/* ABOUT THIS FILE
   Loads the one-for-all-ratings human move network (hm-one-net.js) and runs it in a background worker, so the board never
   freezes while a bot thinks. Falls back to running on the page if a worker can't start.
*/
@include pages/games/chess-coach/human-net/hm-one-net.js
const HM1 = { wait: null, ok: false, w: null, brain: null, seq: 0, cbs: new Map() };
function hm1Load() {
  if (!HM1.wait) HM1.wait = fetch(HM1_FILE).then(r => { if (!r.ok) throw new Error("hm one"); return r.json(); })
    .then(j => Uint8Array.from(atob(j.b64), c => c.charCodeAt(0)).buffer) // weights are base64 in JSON (artifact-safe)
    .then(hm1Start).then(() => { HM1.ok = true; }).catch(e => { HM1.wait = null; throw e; });
  return HM1.wait;
}
// hand the weights to a worker; if it can't start (or dies later), keep going on the page itself
function hm1Start(buf) {
  const local = () => { if (!HM1.brain) { HM1.brain = hmBrain(); HM1.brain.load(buf); } HM1.w = null; for (const [, c] of HM1.cbs) c.res(HM1.brain.forward(c.x, c.cv)); HM1.cbs.clear(); };
  return new Promise(done => {
    try {
      const src = hmBrain.toString() + "\nconst B = hmBrain(); onmessage = e => { const d = e.data; if (d.buf) { B.load(d.buf); postMessage({ up: 1 }); } else { const t = performance.now(), y = B.forward(d.x, d.cv); postMessage({ id: d.id, y, ms: performance.now() - t, fast: B.fast() }); } };";
      const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      const t = setTimeout(() => { w.terminate(); local(); done(); }, 4000);
      w.onmessage = e => { if (e.data.up) { clearTimeout(t); HM1.w = w; done(); return; } const c = HM1.cbs.get(e.data.id); if (c) { HM1.cbs.delete(e.data.id); HM1.ms = e.data.ms; HM1.fast = e.data.fast; c.res(e.data.y); } };
      w.onerror = () => { clearTimeout(t); local(); done(); };
      w.postMessage({ buf });
    } catch (e) { local(); done(); }
  });
}
function hm1Run(x, cv) {
  if (!HM1.w) return Promise.resolve(HM1.brain.forward(x, cv));
  return new Promise(res => { const id = ++HM1.seq; HM1.cbs.set(id, { res, x, cv }); HM1.w.postMessage({ id, x, cv }); });
}
// the 10 numbers the network hears besides the board: both ratings, both clocks (seconds), the time control, the half-move
// number. Same formula as the training data (app-src/hm2/data.py, cond): change both or neither.
function hmCond(me, op, myc, opc, base, inc, ply) {
  return Float32Array.of((me - 1500) / 500, (op - 1500) / 500, (me - op) / 400, Math.log1p(myc) / 6.5, Math.log1p(opc) / 6.5,
    myc / Math.max(base, 1), opc / Math.max(base, 1), Math.log1p(base) / 7, inc / 10, Math.min(ply, 200) / 100);
}