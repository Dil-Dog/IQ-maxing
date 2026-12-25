/* ABOUT THIS FILE
   Each game's own sounds.
*/
/* ---------- game sounds: each game has its own voice ---------- */
const SFX = {
  last: {},
  _nb: null,
  noiseBuf(a) { if (!this._nb) { const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this._nb = b; } return this._nb; },
  env(g, t, peak, att, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); },
  // tone: optional pitch glide (to) and low-pass (lp)
  O(f, at, dur, o = {}) {
    const a = Sound.ctx(); if (!a) return; const t = a.currentTime + at + 0.005;
    const osc = a.createOscillator(), g = a.createGain(); osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    this.env(g, t, o.vol ?? 0.05, o.att ?? 0.006, dur);
    let n = osc; if (o.lp) { const fl = a.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = o.lp; osc.connect(fl); n = fl; }
    n.connect(g); g.connect(a.destination); osc.start(t); osc.stop(t + dur + 0.05);
  },
  // filtered noise: scratches, swishes, clicks, rattles
  N(at, dur, o = {}) {
    const a = Sound.ctx(); if (!a) return; const t = a.currentTime + at + 0.005;
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noiseBuf(a); fl.type = o.type || "bandpass"; fl.Q.value = o.q ?? 1;
    fl.frequency.setValueAtTime(o.f || 1000, t); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    this.env(g, t, o.vol ?? 0.04, o.att ?? 0.003, dur);
    s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  },
  bell(f, at, dur = 1, vol = 0.04) { [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.93, 0.1]].forEach(([m, v], k) => this.O(f * m, at, dur / (1 + k * 0.6), { vol: vol * v, att: 0.003 })); },
  wood(f, at, vol = 0.07) { this.O(f * 2.4, at, 0.045, { vol, to: f }); this.O(f, at, 0.11, { vol: vol * 0.7 }); this.N(at, 0.02, { f: 2600, q: 2, vol: vol * 0.5 }); },
  marimba(f, at, vol = 0.06) { this.O(f, at, 0.42, { vol, att: 0.004 }); this.O(f * 4, at, 0.07, { vol: vol * 0.35 }); },
  pluck(f, at, vol = 0.05) { this.O(f, at, 0.26, { type: "triangle", vol }); this.O(f * 2, at, 0.09, { vol: vol * 0.4 }); },
  click(at, vol = 0.04, f = 3200) { this.N(at, 0.014, { type: "highpass", f, vol }); },
  whoosh(at, up, vol = 0.03) { this.N(at, 0.26, { f: up ? 380 : 2400, to: up ? 2600 : 340, q: 0.8, vol, att: 0.06 }); },
  pent: k => [261.6, 293.7, 329.6, 392, 440][k % 5] * Math.pow(2, Math.floor(k / 5)),
  semi: (base, k) => base * Math.pow(2, k / 12),
  arp(notes, gap, fn) { notes.forEach((f, k) => fn(f, k * gap)); },
  P: {
    // menus
    "ui.open": s => s.whoosh(0, true), "ui.close": s => s.whoosh(0, false),
    // Mate Finder: wooden pieces on a board, a low bell for checkmate
    "mate.select": s => s.click(0, 0.035, 2400),
    "mate.move": s => s.wood(210, 0, 0.09),
    "mate.capture": s => { s.wood(190, 0, 0.1); s.wood(150, 0.06, 0.08); s.N(0.02, 0.09, { f: 700, q: 0.8, vol: 0.05 }); },
    "mate.check": s => { s.O(659, 0.16, 0.12, { type: "triangle", vol: 0.045 }); s.O(698, 0.29, 0.18, { type: "triangle", vol: 0.045 }); },
    "mate.mate": s => { s.O(98, 0.22, 1.4, { vol: 0.07 }); s.bell(196, 0.22, 1.8, 0.05); s.bell(392, 0.3, 1.2, 0.025); },
    "mate.wrong": s => s.O(150, 0, 0.28, { type: "triangle", vol: 0.06, to: 105 }),
    "mate.hint": s => s.bell(1320, 0, 0.5, 0.03),
    // Trail: a plucked string that climbs as the line grows
    "trail.step": (s, r) => s.pluck(s.pent(Math.round(r * 14)), 0, 0.045),
    "trail.num": (s, r) => { s.pluck(s.pent(Math.round(r * 14)), 0, 0.05); s.bell(s.pent(Math.round(r * 14)) * 2, 0.02, 0.6, 0.03); },
    "trail.back": s => s.O(620, 0, 0.07, { type: "triangle", to: 420, vol: 0.03 }),
    "trail.done": s => s.arp([...Array(12).keys()].map(k => s.pent(k + 3)), 0.035, (f, t) => s.pluck(f, t, 0.04)),
    // Crowns: pencil marks, a metal crown, a small fanfare
    "crowns.x": s => s.N(0, 0.05, { type: "highpass", f: 4200, to: 2600, vol: 0.05 }),
    "crowns.clear": s => s.N(0, 0.09, { f: 1600, to: 500, q: 0.9, vol: 0.03 }),
    "crowns.crown": s => { s.bell(1568, 0, 0.7, 0.035); s.bell(2093, 0.05, 0.55, 0.018); },
    "crowns.clash": s => { s.O(110, 0, 0.24, { type: "square", vol: 0.025, lp: 700 }); s.O(117, 0, 0.24, { type: "square", vol: 0.025, lp: 700 }); },
    "crowns.solve": s => s.arp([392, 523, 659, 784], 0.11, (f, t) => s.O(f, t, t > 0.3 ? 0.7 : 0.22, { type: "sawtooth", vol: 0.03, lp: 1800, att: 0.02 })),
    // Sudoku: a typewriter on paper, pencil notes, chimes for finished lines
    "sudoku.select": s => s.click(0, 0.02, 4000),
    "sudoku.place": s => { s.click(0, 0.06, 1800); s.O(170, 0, 0.06, { vol: 0.05, to: 120 }); },
    "sudoku.note": s => s.N(0, 0.03, { type: "highpass", f: 5200, vol: 0.035 }),
    "sudoku.erase": s => s.N(0, 0.1, { f: 1400, to: 450, q: 0.9, vol: 0.03 }),
    "sudoku.undo": s => s.O(520, 0, 0.09, { type: "triangle", to: 340, vol: 0.03 }),
    "sudoku.wrong": s => { s.click(0, 0.05, 1800); s.O(196, 0.01, 0.2, { type: "triangle", vol: 0.05, to: 150 }); },
    "sudoku.hint": s => { s.click(0, 0.05, 1800); s.bell(1320, 0.02, 0.5, 0.03); },
    "sudoku.unit": s => { s.click(0, 0.05, 1800); s.arp([784, 988, 1175], 0.07, (f, t) => s.marimba(f, t + 0.03, 0.05)); },
    "sudoku.box": s => { s.click(0, 0.05, 1800); s.O(150, 0.19, 0.2, { vol: 0.13, to: 52, att: 0.003 }); s.N(0.19, 0.06, { type: "lowpass", f: 520, vol: 0.09 }); s.arp([784, 988, 1175], 0.07, (f, t) => s.marimba(f, t + 0.27, 0.045)); },
    "sudoku.digit": s => s.bell(2349, 0.12, 0.5, 0.02),
    "sudoku.solve": s => { s.arp([523, 659, 784, 1047, 1319, 1568], 0.06, (f, t) => s.marimba(f, t, 0.05)); s.bell(1047, 0.4, 1.2, 0.03); },
    // Matrix: glass
    "matrix.deal": s => s.N(0, 0.18, { f: 3000, to: 6500, q: 5, vol: 0.012, att: 0.05 }),
    "matrix.ok": s => { s.O(1760, 0, 0.5, { vol: 0.03 }); s.O(2637, 0.05, 0.6, { vol: 0.022 }); s.O(3520, 0.1, 0.5, { vol: 0.012 }); },
    "matrix.no": s => { s.O(233, 0, 0.32, { vol: 0.06, to: 196 }); s.O(349, 0, 0.2, { vol: 0.02 }); },
    // Series: a counter ticking through the numbers
    "series.deal": (s, n) => { for (let k = 0; k < n; k++) s.O(900 + k * 110, 0.05 + k * 0.05, 0.03, { type: "square", vol: 0.012, lp: 3000 }); },
    "series.ok": s => s.arp([880, 1175, 1568], 0.07, (f, t) => s.O(f, t, t > 0.1 ? 0.14 : 0.06, { type: "square", vol: 0.02, lp: 2600 })),
    "series.no": s => { s.O(440, 0, 0.12, { type: "triangle", vol: 0.04 }); s.O(330, 0.12, 0.24, { type: "triangle", vol: 0.04 }); },
    // Unscramble: wooden letter tiles
    "anagram.tile": (s, k) => s.wood(560 + (k % 7) * 45, 0, 0.06),
    "anagram.back": s => s.wood(340, 0, 0.05),
    "anagram.ok": (s, len) => { for (let k = 0; k < len; k++) s.wood(520 + k * 60, k * 0.04, 0.05); s.bell(1568, len * 0.04 + 0.02, 0.6, 0.03); },
    "anagram.no": s => { for (let k = 0; k < 5; k++) s.wood(260 + Math.random() * 220, k * 0.028, 0.035); },
    "anagram.hint": s => s.bell(1046, 0, 0.4, 0.03),
    "anagram.skip": s => s.whoosh(0, false, 0.025),
    // N-Back: sonar
    "nback.ping": s => { s.O(1180, 0, 0.9, { vol: 0.045, to: 1100 }); s.O(2360, 0, 0.25, { vol: 0.01 }); s.O(1180, 0.28, 0.5, { vol: 0.012, to: 1120 }); },
    "nback.ok": s => { s.O(1046, 0, 0.07, { type: "square", vol: 0.02, lp: 2400 }); s.O(1568, 0.07, 0.13, { type: "square", vol: 0.02, lp: 2400 }); },
    "nback.no": s => s.O(98, 0, 0.26, { type: "square", vol: 0.03, lp: 600 }),
    // Echo Grid: every square is its own marimba note
    "sequence.note": (s, k) => s.marimba([262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1568, 1760][k % 16], 0, 0.06),
    "sequence.ok": s => s.arp([523, 659, 784], 0.05, (f, t) => s.marimba(f, t, 0.045)),
    "sequence.no": s => [233, 247, 262].forEach(f => s.O(f, 0, 0.45, { type: "sawtooth", vol: 0.018, lp: 900 })),
    // Digit Span: a mechanical split-flap board
    "span.flap": s => { s.click(0, 0.07, 2600); s.click(0.03, 0.05, 2000); s.click(0.055, 0.03, 2200); },
    "span.ok": s => { s.bell(1760, 0, 0.6, 0.035); s.bell(2637, 0.07, 0.5, 0.02); },
    "span.no": s => s.O(180, 0, 0.3, { type: "triangle", to: 140, vol: 0.05 }),
    // Pairs: card swishes and a matching two-note chime
    "pairs.flip": s => s.N(0, 0.12, { f: 1200, to: 3200, q: 1.2, vol: 0.045 }),
    "pairs.flipback": s => s.N(0, 0.1, { f: 2600, to: 1000, q: 1.2, vol: 0.03 }),
    "pairs.match": s => { s.marimba(784, 0, 0.055); s.marimba(1175, 0.08, 0.055); },
    "pairs.miss": s => { s.marimba(392, 0, 0.04); s.marimba(370, 0.09, 0.04); },
    "pairs.win": s => s.arp([523, 659, 784, 1047, 1319], 0.07, (f, t) => s.marimba(f, t, 0.05)),
    // Quick Math: a calculator that beeps higher as the streak grows
    "math.ok": (s, n) => { const f = s.semi(880, Math.min(n, 14)); s.O(f, 0, 0.06, { type: "square", vol: 0.02, lp: 2600 }); s.O(f * 1.5, 0.06, 0.09, { type: "square", vol: 0.018, lp: 2600 }); },
    "math.no": s => { s.O(220, 0, 0.09, { type: "square", vol: 0.03, lp: 800 }); s.O(220, 0.12, 0.09, { type: "square", vol: 0.03, lp: 800 }); },
    "math.skip": s => s.whoosh(0, false, 0.025),
    // Ink: each colour has its own marimba note
    "stroop.ok": (s, v) => s.marimba([523, 659, 784, 880][v.c] * (v.n >= 10 ? 2 : 1), 0, 0.06),
    "stroop.no": s => { s.O(90, 0, 0.16, { vol: 0.09, to: 60 }); s.N(0, 0.05, { type: "lowpass", f: 500, vol: 0.05 }); },
    // Number Hunt: a ladder that climbs a semitone with every number found
    "schulte.hit": (s, v) => s.pluck(s.semi(220, v - 1), 0, 0.05),
    "schulte.no": s => s.O(150, 0, 0.08, { type: "square", vol: 0.025, lp: 700 }),
    // Word Logic: a page turning, warm vibraphone chimes
    "verbal.deal": s => s.N(0, 0.16, { f: 900, to: 2400, q: 0.7, vol: 0.022, att: 0.04 }),
    "verbal.ok": (s, t) => { s.O(587, 0, 0.4, { type: "triangle", vol: 0.04 }); s.O(740, 0.07, 0.45, { type: "triangle", vol: 0.034 }); if (t >= 3) s.O(880, 0.14, 0.5, { type: "triangle", vol: 0.028 }); },
    "verbal.no": s => s.O(294, 0, 0.26, { type: "triangle", vol: 0.045, to: 247 }),
    "verbal.up": s => s.arp([587, 740, 880, 1175], 0.06, (f, t) => s.O(f, t, 0.3, { type: "triangle", vol: 0.026 })),
    // Rotation: a turntable whir, a ratchet click into place
    "rotate.deal": s => s.N(0, 0.22, { f: 500, to: 1900, q: 3, vol: 0.02, att: 0.08 }),
    "rotate.ok": (s, l) => { for (let k = 0; k < 3; k++) s.click(k * 0.035, 0.045, 2200 + k * 400); s.bell(s.semi(1047, (l - 1) * 2), 0.11, 0.6, 0.03); },
    "rotate.no": s => { s.O(130, 0, 0.2, { type: "square", vol: 0.03, lp: 500, to: 98 }); s.N(0, 0.06, { type: "lowpass", f: 400, vol: 0.04 }); },
    "rotate.tick": (s, k) => s.click(0, 0.03, 2600 + k * 300),
    "rotate.up": s => s.arp([784, 988, 1319], 0.07, (f, t) => s.bell(f, t, 0.5, 0.025)),
    // Cube Fold: paper creasing, a cardboard box closing
    "fold.deal": s => { for (let k = 0; k < 3; k++) s.N(k * 0.07, 0.07, { f: 1800 - k * 300, to: 900, q: 1.5, vol: 0.03 }); },
    "fold.ok": (s, l) => { s.N(0, 0.05, { type: "lowpass", f: 700, vol: 0.07 }); s.O(160, 0, 0.09, { vol: 0.05, to: 110 }); s.marimba(s.semi(659, (l - 1) * 2), 0.08, 0.05); s.marimba(s.semi(988, (l - 1) * 2), 0.16, 0.04); },
    "fold.no": s => { s.N(0, 0.14, { f: 600, to: 280, q: 1, vol: 0.04 }); s.O(175, 0.02, 0.26, { type: "triangle", vol: 0.04, to: 140 }); },
    "fold.up": s => s.arp([523, 659, 784, 1047], 0.06, (f, t) => s.marimba(f, t, 0.045)),
    // Symbol Code: a telegraph key, one pitch per digit
    "coding.ok": (s, v) => { const d = (v && v.d) || 1, n = (v && v.n) || 0; s.click(0, 0.03, 3000); s.O([523, 587, 659, 698, 784, 880, 988, 1047, 1175][(d - 1) % 9] * (n >= 15 ? 2 : 1), 0, 0.075, { vol: 0.04 }); },
    "coding.no": s => s.O(110, 0, 0.15, { type: "sawtooth", vol: 0.025, lp: 600 }),
    "coding.shuffle": s => { for (let k = 0; k < 7; k++) s.N(k * 0.028, 0.025, { f: 2600, q: 2, vol: 0.03 }); },
    "coding.hide": s => s.O(880, 0, 0.45, { vol: 0.03, to: 440 }),
    "fold.crease": s => { for (let k = 0; k < 4; k++) s.N(k * 0.09, 0.08, { f: 2200 - k * 250, to: 900, q: 1.4, vol: 0.026 }); },
    "fold.close": s => { s.N(0, 0.06, { type: "lowpass", f: 600, vol: 0.07 }); s.O(140, 0, 0.12, { vol: 0.05, to: 95 }); },
    "series.hint": (s, n) => { s.O(1320 + n * 160, 0, 0.05, { type: "square", vol: 0.012, lp: 3000 }); s.bell(1760 + n * 220, 0.04, 0.4, 0.02); },
    "schulte.done": s => { s.bell(880, 0.05, 1, 0.035); s.bell(1109, 0.1, 0.9, 0.025); s.bell(1319, 0.15, 0.9, 0.025); },
  },
  buzz(kind) {
    const k = kind.split(".")[1];
    if (/^(no|wrong|clash|miss)$/.test(k)) return [30, 40, 30];
    if (/^(solve|done|mate|win)$/.test(k)) return [20, 40, 20, 40, 60];
    if (/^(ok|match|hit|num|crown|place|unit|check|capture)$/.test(k)) return 12;
    return 0;
  },
  p(kind, n = 0) {
    if (!Sound.on()) return; const now = performance.now();
    if (this.last[kind] && now - this.last[kind] < 28) return; this.last[kind] = now;
    try { const f = this.P[kind]; if (f) f(this, n); } catch (e) {}
    const v = this.buzz(kind); if (v && navigator.vibrate) { try { navigator.vibrate(v); } catch (e) {} }
  }
};
// unlock audio on the first touch (iOS needs a gesture), and resume it if the phone suspended it
addEventListener("pointerdown", () => { if (Sound.on()) Sound.ctx(); }, { capture: true, passive: true });

