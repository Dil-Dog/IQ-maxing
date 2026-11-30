/* ABOUT THIS FILE
   Sound and vibration basics.
*/
/* ---------- sound and vibration ---------- */
const Sound = {
  ac: null,
  on() { return !S().muted; },
  ctx() {
    if (!this.ac) { try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { this.ac = new A(); } catch (e) { return null; } }
    if (this.ac.state !== "running" && this.ac.state !== "closed") { try { if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback"; } catch (e) {} this.ac.resume(); }
    return this.ac;
  },
  tone(f, at, dur, type = "sine", vol = 0.07) {
    const a = this.ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
  },
  play(kind, n = 0) {
    if (!this.on()) return;
    try {
      if (kind === "tap") this.tone(700, 0, 0.05, "triangle", 0.035);
      else if (kind === "good") { this.tone(660, 0, 0.09); this.tone(990, 0.07, 0.13, "sine", 0.06); }
      else if (kind === "bad") this.tone(150, 0, 0.2, "square", 0.03);
      else if (kind === "combo") this.tone(523 * Math.pow(1.0595, Math.min(n, 24)), 0, 0.1, "sine", 0.06);
      else if (kind === "level") [523, 784, 1047].forEach((f, i) => this.tone(f, i * 0.07, 0.16, "triangle", 0.06));
      else if (kind === "win") [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, i * 0.08, 0.24, "triangle", 0.06));
      else if (kind === "end") [784, 659, 523].forEach((f, i) => this.tone(f, i * 0.1, 0.22, "triangle", 0.05));
      else if (kind === "note") this.tone([262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1568, 1760][n % 16], 0, 0.22, "sine", 0.06);
    } catch (e) {}
    if (navigator.vibrate) { const p = { tap: 8, good: 15, bad: [40, 40, 40], combo: 10, level: [15, 30, 15], win: [20, 30, 20, 30, 60], end: 25, note: 6 }[kind]; try { navigator.vibrate(p); } catch (e) {} }
  },
  paint() {
    const b = document.getElementById("snd"); if (!b) return;
    const on = this.on();
    b.innerHTML = on ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>` : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`;
    b.setAttribute("aria-label", on ? "Mute sound" : "Turn sound on"); b.title = b.getAttribute("aria-label");
  },
  // listen for the visual feedback games already give and voice it
  watch() {
    const app = document.getElementById("app");
    new MutationObserver(list => {
      for (const m of list) {
        const el = m.target; if (!(el instanceof Element)) continue;
        const was = (m.oldValue || "").split(/\s+/), got = c => el.classList.contains(c) && !was.includes(c);
        if (got("flash-bad")) this.play("bad");
        else if (el.classList.contains("status")) { if (got("good")) this.play("good"); else if (got("bad")) this.play("bad"); }
        else if (got("lit") && el.parentElement) this.play("note", Array.prototype.indexOf.call(el.parentElement.children, el));
        else if (got("up")) this.play("tap");
        else if (got("got")) this.play("good");
        else if (got("done") && el.closest(".sch")) this.play("tap");
      }
    }).observe(app, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
    app.addEventListener("pointerdown", e => { if (e.target.closest(".pad button,.opts button,.mode,.crowns .cell,.sd .c,.tiles span")) this.play("tap"); }, { passive: true });
  }
};

