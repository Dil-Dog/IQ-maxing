/* ABOUT THIS FILE
   In-game effects (skipped with reduced motion).
*/
/* ---------- in-game effects (all skipped with reduced motion) ---------- */
const FX = {
  ok() { return !reduced && !!Element.prototype.animate; },
  E: "cubic-bezier(.2,.8,.2,1)",
  a(el, kf, o) {
    if (!el || !this.ok()) return null;
    if (kf && kf.tint) return this.glow(el, kf, o);
    try { return el.animate(kf, Object.assign({ duration: 300, easing: this.E }, o)); } catch (e) { return null; }
  },
  // one transform effect per element at a time, so rapid taps restart cleanly instead of fighting
  solo(el, kf, o) { if (!el) return null; if (el._fx) { try { el._fx.cancel(); } catch (e) {} } const an = this.a(el, kf, o); if (an) { el._fx = an; an.finished.then(() => { if (el._fx === an) el._fx = null; }, () => {}); } return an; },
  pop(el, s = 1.15, d = 260) { return this.solo(el, [{ transform: "scale(1)" }, { transform: `scale(${s})`, offset: 0.4 }, { transform: "scale(1)" }], { duration: d }); },
  shake(el) { return this.solo(el, [0, -7, 6, -4, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: "ease-out" }); },
  // a colour wash drawn as a fading overlay (opacity only, so it stays on the GPU)
  tint: (rgb, a = 0.3) => ({ tint: rgb, a }),
  glow(el, t, o) {
    const ov = document.createElement("i"); ov.className = "fxtint"; ov.setAttribute("aria-hidden", "true"); ov.style.background = `rgba(${t.tint},${t.a})`;
    if (el._glow) el._glow.remove(); el._glow = ov; el.appendChild(ov);
    const an = ov.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], Object.assign({ duration: 420, easing: "ease-out" }, o, { fill: "backwards" }));
    const done = () => { ov.remove(); if (el._glow === ov) el._glow = null; }; an.finished.then(done, done); return an;
  },
  accent: () => getComputedStyle(document.documentElement).getPropertyValue("--red-rgb").trim() || FX.RED, // the accent color picked in Settings
  RED: "229,36,43", GOOD: "31,170,105",
  ring(el, color = "var(--red)", size = 1.7, dur = 560) {
    if (!el || !this.ok()) return; const r = el.getBoundingClientRect(); if (!r.width) return;
    const d = document.createElement("i"); d.className = "fxring"; d.setAttribute("aria-hidden", "true");
    const s = Math.max(r.width, r.height);
    d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:${s}px;height:${s}px;border-color:${color}`;
    document.body.appendChild(d);
    const an = d.animate([{ transform: "translate(-50%,-50%) scale(.55)", opacity: 0.95 }, { transform: `translate(-50%,-50%) scale(${size})`, opacity: 0 }], { duration: dur, easing: "cubic-bezier(.2,.8,.2,1)" });
    an.finished.then(() => d.remove(), () => d.remove()); setTimeout(() => d.remove(), dur + 120); // also when the page stood still meanwhile and the animation never says it is over
  },
  // the display's edge lights up green once: a right answer
  lit(el) {
    if (!el || !this.ok()) return; if (el._lit) el._lit.remove();
    const d = el._lit = document.createElement("i"); d.className = "fxedge"; d.setAttribute("aria-hidden", "true"); el.appendChild(d);
    const off = () => d.remove(); d.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 340 }).finished.then(off, off);
  },
  // the key you pressed turns green for a blink, in games where the next question is already up
  yes(el, ms = 220) { if (!el) return; el.classList.add("gotit"); clearTimeout(el._yes); el._yes = setTimeout(() => el.classList.remove("gotit"), ms); },
  // cascade a keyframe set across elements by distance from an origin element
  wave(els, origin, step = 26, kf, o) {
    if (!this.ok() || !origin) return; const R = origin.getBoundingClientRect(), ox = R.left + R.width / 2, oy = R.top + R.height / 2;
    const rs = els.map(el => el.getBoundingClientRect()); // read all positions first, then write, to avoid layout thrash
    els.forEach((el, k) => { const r = rs[k]; const dist = Math.hypot(r.left + r.width / 2 - ox, r.top + r.height / 2 - oy) / Math.max(1, r.width); this.a(el, kf || this.tint(this.RED), Object.assign({ duration: 460, delay: dist * step, easing: "ease-out" }, o)); });
  },
  sparks(el, n = 12, color = "var(--red)") {
    if (!el || !this.ok()) return; const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let k = 0; k < n; k++) {
      const p = document.createElement("i"); p.className = "fxspark"; p.style.cssText = `left:${cx}px;top:${cy}px;background:${color}`; document.body.appendChild(p);
      const ang = (k / n) * Math.PI * 2 + Math.random() * 0.4, dist = r.width * (0.6 + Math.random() * 0.6);
      p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px),calc(-50% + ${Math.sin(ang) * dist}px)) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 200, easing: "cubic-bezier(.1,.7,.3,1)" }).finished.then(() => p.remove(), () => p.remove());
    }
  },
  // slide an element in from where another element sits
  flyFrom(el, fromEl, d = 380, o = 0.6) {
    if (!el || !fromEl || !this.ok()) return; const a = fromEl.getBoundingClientRect(), b = el.getBoundingClientRect();
    this.a(el, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, opacity: o }, { transform: "none", opacity: 1 }], { duration: d, easing: "cubic-bezier(.3,1.25,.5,1)" });
  }
};

