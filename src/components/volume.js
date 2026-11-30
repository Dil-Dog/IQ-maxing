/* ABOUT THIS FILE
   Master volume, and '1 steps' -> '1 step' wording fix.
*/
/* v73: volume slider, UI sounds, hierarchical Progress */
(() => {
  /* ---------- "1 steps" -> "1 step" on results and Progress ---------- */
  [["sequence", "step"], ["span", "digit"], ["pairs", "move"]].forEach(([id, w]) => { const g = gameById(id); if (g) g.fmt = s => s + " " + w + (s === 1 ? "" : "s"); });

  /* ---------- volume: one master gain in front of the speakers ---------- */
  const volOf = () => { const v = S().vol; return typeof v === "number" && v >= 0 && v <= 1 ? v : 1; };
  const gainOf = v => v * v; // feels even across the slider
  const ctx0 = Sound.ctx.bind(Sound);
  Sound.ctx = function () {
    const a = ctx0(); if (!a) return a;
    if (!this.master) {
      try {
        const real = a.destination, g = a.createGain();
        g.gain.value = gainOf(volOf()); g.connect(real);
        Object.defineProperty(a, "destination", { value: g, configurable: true });
        this.master = g;
      } catch (e) { this.master = null; }
    }
    return a;
  };
  Sound.setVol = function (v, save) {
    S().vol = Math.round(Math.max(0, Math.min(1, v)) * 100) / 100;
    if (this.master) try { this.master.gain.setTargetAtTime(gainOf(S().vol), this.ac.currentTime, 0.015); } catch (e) { this.master.gain.value = gainOf(S().vol); }
    if (save) Store.commit();
  };

