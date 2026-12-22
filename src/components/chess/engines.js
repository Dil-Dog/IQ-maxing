/* ABOUT THIS FILE
   Talks to the built-in engine and to Stockfish (used for analysis).
*/
const Eng = {
  pool: [], local: null, ready: null, seq: 0, cbs: new Map(),
  init() {
    if (this.ready) return this.ready;
    this.ready = new Promise(done => {
      let n = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1));
      try {
        const src = LabEngine.toString() + "\n" + LabEngineHost.toString() + "\nLabEngineHost(self);";
        const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
        for (let i = 0; i < n; i++) {
          const w = new Worker(url); const slot = { w, busy: 0, q: [], ok: false };
          w.onmessage = e => this.reply(slot, e.data);
          w.onerror = () => { slot.dead = true; };
          this.pool.push(slot);
        }
      } catch (e) { this.pool = []; }
      if (!this.pool.length) { this.goLocal(); done(); return; }
      const t = setTimeout(() => { if (!this.pool.some(s => s.ok)) { this.pool.forEach(s => { try { s.w.terminate(); } catch (e) {} }); this.pool = []; this.goLocal(); } else this.pool = this.pool.filter(s => s.ok); done(); }, 3000);
      let back = 0;
      this.pool.forEach(s => this.post(s, { op: "eval", fen: "8/8/8/8/8/8/8/K6k w - - 0 1" }).then(() => { s.ok = true; if (++back === this.pool.length) { clearTimeout(t); done(); } }));
    });
    return this.ready;
  },
  goLocal() { this.local = LabEngine(); this.mode = "main"; },
  post(slot, q) { return new Promise((res, rej) => { const id = ++this.seq; this.cbs.set(id, { res, rej }); slot.busy++; slot.w.postMessage(Object.assign({ id }, q)); }); },
  reply(slot, d) { slot.busy--; slot.ok = true; const cb = this.cbs.get(d.id); if (!cb) return; this.cbs.delete(d.id); d.err ? cb.rej(new Error(d.err)) : cb.res(d.res); },
  lq: Promise.resolve(),
  runLocal(q) {
    const E = this.local;
    this.lq = this.lq.then(() => new Promise(r => setTimeout(r, 16))).then(() => {
      E.setHistory(q.hist || []); E.setFen(q.fen);
      if (q.op === "think") return E.think(Object.assign({}, q, { ms: Math.min(q.ms, 900) }));
      if (q.op === "motifs") return E.motifs(q.move);
      if (q.op === "hanging") return E.hanging(q.color);
      return E.evaluate();
    });
    return this.lq;
  },
  // slot: index of a preferred worker (keeps one worker for the live game)
  async run(q, slot) {
    // a finished game (mate or stalemate) has no move to find, and Stockfish never answers: answer here (v178)
    if (q.op === "think") { const g = new Chess(q.fen); if (!g.moves().length) return { best: null, score: g.in_check() ? -30000 : 0, pv: [], depth: 0 }; }
    if (q.op === "think" && (q.an || q.sf) && await SFE.init()) { try { return await SFE.go(q, slot); } catch (e) {} }
    await this.init();
    if (this.local) return this.runLocal(q);
    const s = slot != null ? this.pool[slot % this.pool.length] : this.pool.reduce((a, b) => b.busy < a.busy ? b : a);
    return this.post(s, q);
  },
  get width() { return this.local ? 1 : Math.max(1, this.pool.length); }
};

/* Stockfish (WebAssembly, then asm.js) for analysis: much stronger than the built-in engine. Falls back to it if it can't load. */
const SFE = {
  pool: [], ready: null, ok: false,
  init() {
    if (this.ready) return this.ready;
    const B = "https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/", A = "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js";
    const wasm = `var B="${B}";var _f=self.fetch;self.fetch=function(u,o){if(typeof u==="string"&&/stockfish\\.wasm$/.test(u))u=B+"stockfish.wasm";return _f.call(self,u);};importScripts(B+"stockfish.wasm.js");`;
    const asm = `try{importScripts("${A}")}catch(e){importScripts("${B}stockfish.js")}`;
    let L0 = ""; try { L0 = new URL("sf/", document.baseURI).href; } catch (e) {}
    const local = /^https?:/.test(L0) ? wasm.split(B).join(L0) : null;
    const start = src => new Promise(res => {
      let w; try { w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" }))); } catch (e) { res(null); return; }
      const slot = { w, busy: 0, on: null, q: Promise.resolve() }; let done = false;
      const t = setTimeout(() => { if (!done) { done = true; try { w.terminate(); } catch (e) {} res(null); } }, 12000);
      w.onmessage = e => { const l = String(e.data); if (!done && l === "uciok") { done = true; clearTimeout(t); w.postMessage("setoption name Hash value 64"); res(slot); } if (slot.on) slot.on(l); };
      w.onerror = () => { if (!done) { done = true; clearTimeout(t); res(null); } };
      w.postMessage("uci");
    });
    this.ready = (async () => {
      const n = Math.max(1, Math.min(2, (navigator.hardwareConcurrency || 2) - 1));
      let first = local ? await start(local) : null, src = local;
      if (!first) { first = await start(wasm); src = wasm; }
      if (!first) { first = await start(asm); src = asm; }
      if (!first) return false;
      this.pool.push(first); this.slow = src === asm; this.src = src === local ? "app" : src === wasm ? "cdn" : "asm";
      for (let i = 1; i < n; i++) { const s = await start(src); if (s) this.pool.push(s); }
      this.ok = true; return true;
    })();
    return this.ready;
  },
  go(q, slot) {
    const s = slot != null ? this.pool[slot % this.pool.length] : this.pool.reduce((a, b) => b.busy < a.busy ? b : a); s.busy++;
    const run = () => new Promise(res => {
      let out = { best: null, score: 0, pv: [], depth: 0 }; const lines = {}, multi = q.multi || 1, mp = {};
      s.on = l => {
        if (multi > 1 && l.startsWith("info") && l.includes(" pv ") && !/bound/.test(l)) {
          const k = l.match(/ multipv (\d+)/), m = l.match(/ score (cp|mate) (-?\d+)/);
          if (k && m) { const v = +m[2]; mp[k[1]] = { uci: l.split(" pv ")[1].trim().split(/\s+/)[0], score: m[1] === "cp" ? Math.round(v * 0.65) : v > 0 ? 30000 - (2 * v - 1) : -30000 + (-2 * v) }; }
        }
        if (l.startsWith("info") && l.includes(" pv ")) { const v = l.split(" pv ")[1].trim().split(/\s+/); lines[v[0]] = v; } // the last line seen for each first move
        if (l.startsWith("info") && l.includes(" pv ") && !/bound/.test(l) && (!/ multipv /.test(l) || / multipv 1 /.test(l))) {
          const m = l.match(/ score (cp|mate) (-?\d+)/), d = l.match(/ depth (\d+)/); if (!m) return;
          const v = +m[2]; out.score = m[1] === "cp" ? Math.round(v * 0.65) : v > 0 ? 30000 - (2 * v - 1) : -30000 + (-2 * v);
          out.pv = l.split(" pv ")[1].trim().split(/\s+/); out.depth = d ? +d[1] : 0;
        }
        if (l.startsWith("bestmove")) { s.on = null; const b = l.split(" ")[1]; out.best = b && b !== "(none)" ? b : null; if (out.best && out.pv[0] !== out.best) out.pv = lines[out.best] || [out.best]; if (multi > 1) { out.moves = Object.values(mp).sort((a, b) => b.score - a.score); if (!out.moves.length && out.best) out.moves = [{ uci: out.best, score: out.score }]; } res(out); }
      };
      s.w.postMessage(q.root && q.moves && q.moves.length ? "position fen " + q.root + " moves " + q.moves.join(" ") : "position fen " + q.fen);
      let sm = "";
      if (q.exclude && q.exclude.length) { const g = new Chess(q.fen); const ms = g.moves({ verbose: true }).map(ccUci).filter(u => !q.exclude.includes(u)); if (ms.length) sm = " searchmoves " + ms.join(" "); }
      s.w.postMessage("setoption name MultiPV value " + multi);
      s.w.postMessage(q.sfDepth ? "go depth " + q.sfDepth + " movetime " + Math.round(q.ms || 3000) + sm : "go movetime " + Math.round((q.ms || 500) * (this.slow ? 1.6 : 1)) + sm);
    });
    const p = s.q.then(run); s.q = p.catch(() => {}); return p.finally(() => s.busy--);
  },
  get width() { return Math.max(1, this.pool.length); }
};

