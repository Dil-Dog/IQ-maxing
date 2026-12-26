/* ABOUT THIS FILE
   Coach voice, part 3: when the coach speaks.
   - Watches the Chess Coach's speech boxes (games, lessons, review). Whenever their words change, the coach says
     the new words out loud, cutting off whatever it was saying before. An emptied box stops the voice.
   - Voice.on(): the voice is on unless the player turned it off (S().voiceOff) or turned all sound off.
   - Voice.set(on): the switch in Settings and the speaker key it puts on every coach card.
*/
const Voice = {
  // the boxes the coach talks in: game bubble, lesson card, review move card, review summary
  SEL: "#cctxt, #lest, #ccds, .ccoach.rv .ctxt > p:not(.hd):not(.ln):not(.dim), .coachcard .ctxt p, .coachcard > div > p:not([data-told]):not(.gksay)",
  // what each box last said. Keyed by the box's place, not the element, because screens often redraw the same words.
  PLACE: { cctxt: "play", lest: "lesson", rv: "review" }, // any other box is a "card" (voice-habits.js)
  last: new Map(), cur: null, t: 0, tap: 0,
  on() { return !S().voiceOff && Sound.on(); },
  set(on) {
    S().voiceOff = !on; Store.commit();
    if (!on) VoicePlayer.stop(); else if (this.on()) { if (this.cur && this.cur.isConnected) VoicePlayer.speak(this.cur.textContent); }
    document.querySelectorAll("[data-voice-tgl]").forEach(b => this.paintBtn(b));
  },
  paintBtn(b) { const on = this.on(); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Coach voice on. Turn it off" : "Coach voice off. Turn it on"); b.innerHTML = on ? VOICE_ICO.on : VOICE_ICO.off; },
  // the speaker key shown on Chess Coach screens
  btn() { const on = this.on(); return `<button type="button" class="vtgl" data-voice-tgl aria-pressed="${on}" aria-label="${on ? "Coach voice on. Turn it off" : "Coach voice off. Turn it on"}">${on ? VOICE_ICO.on : VOICE_ICO.off}</button>`; },
  check() {
    this.t = 0;
    // a small speaker key on every coach card
    document.querySelectorAll(".ccoach, .ccard.coachcard").forEach(c => { if (!c.querySelector(":scope > .vtgl")) c.insertAdjacentHTML("beforeend", this.btn()); });
    if (this.cur && !this.cur.isConnected) { this.cur = null; VoicePlayer.stop(); }
    let said = null; const here = new Set();
    document.querySelectorAll(this.SEL).forEach(el => {
      if (el.closest("[hidden]")) return;
      const slot = el.id || (el.closest(".rv") ? "rv" : "card"), txt = el.textContent.replace(/\s+/g, " ").trim();
      here.add(slot);
      if (this.last.get(slot) === txt) return;
      this.last.set(slot, txt); if (txt || !said) said = [el, txt]; // a box that was just emptied never hides another one's new words
    });
    [...this.last.keys()].forEach(k => { if (!here.has(k)) { this.last.delete(k); if (k !== "rv" || !document.querySelector(".cc-step")) vReset(this.PLACE[k] || "card"); } });
    if (!said) return;
    const [el, txt] = said; this.cur = el;
    if (!txt) { VoicePlayer.stop(); return; }
    if (!this.on()) return;
    // lesson lines that come by themselves wait for the coach to finish; your taps, games and reviews cut in at once
    const place = this.PLACE[el.id || (el.closest(".rv") ? "rv" : "")] || "card";
    const tapped = Date.now() - this.tap < 4000; this.tap = 0;
    if (el.id === "lest" && !tapped) VoicePlayer.after(txt, place); else VoicePlayer.speak(txt, place);
  },
  init() {
    new MutationObserver(() => { if (!this.t) this.t = setTimeout(() => this.check(), 80); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener("click", e => { const b = e.target.closest("[data-voice-tgl]"); if (b) { e.preventDefault(); e.stopPropagation(); const on = !this.on(); if (on && !Sound.on()) { S().muted = false; Sound.paint(); } this.set(on); } }, true); // while the app is muted, the key turns the sound back on too
    // the first new lesson line after your tap cuts in (the answer to your move may take the coach a moment); later ones wait their turn
    document.addEventListener("click", () => { this.tap = Date.now(); }, true);
    // sound turned off anywhere (Settings, the header key): stop talking at once
    document.addEventListener("click", () => setTimeout(() => { if (!Sound.on() && VoicePlayer.nodes.length) VoicePlayer.stop(); document.querySelectorAll("[data-voice-tgl]").forEach(b => { if (b.getAttribute("aria-pressed") !== String(this.on())) this.paintBtn(b); }); }, 0));
    // wake the audio engine on a tap, so the line that follows the tap can be heard (phones only allow sound after a tap)
    document.addEventListener("pointerdown", () => { if (this.on() && document.querySelector(this.SEL)) Sound.ctx(); }, true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) VoicePlayer.stop(); });
  }
};
const VOICE_ICO = {
  on: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  off: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
};
Voice.init();
