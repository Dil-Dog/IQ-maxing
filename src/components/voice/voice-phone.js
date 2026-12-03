/* ABOUT THIS FILE
   Coach voice, part 2b: the phone's own built-in voice (the Web Speech API), a choice in Settings > Game voice.
   - Says whole sentences with no joins, using a voice that is already on the phone. Costs nothing, needs no files.
   - Picks the best English voice it can find: Premium, then Enhanced, then any British voice (Daniel, Jamie, ...).
     The player can pick another one in Settings (saved as S().voiceName, the voice's id).
   - Better voices are free downloads on iPhone: Settings > Accessibility > Spoken Content > Voices > English.
   VoicePhone.speak(text) says it, after stopping anything being said. VoicePhone.after(text) waits its turn.
   VoicePhone.stop() stops. VoicePhone.unlock() must run on a tap once (phones only start speech after a tap).
*/
const VoicePhone = {
  gen: 0, unlocked: false,
  ok() { return typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined"; },
  // joke and old robot voices that phones and Macs also list
  JUNK: /eloquence|speech\.synthesis\.voice|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Rocko|Shelley|Sandy|Flo|Eddy|Reed/i,
  quality(v) { const s = v.name + " " + v.voiceURI; return /premium/i.test(s) ? "Premium" : /enhanced|neural|natural/i.test(s) ? "Enhanced" : ""; },
  score(v) {
    const q = this.quality(v), gb = /^en[-_]GB/i.test(v.lang);
    return (q === "Premium" ? 40 : q === "Enhanced" ? 30 : 0) + (gb ? 10 : 0) + (/Daniel|Jamie/i.test(v.name) ? 3 : 0) + (v.localService ? 1 : 0);
  },
  // English voices, best first
  list() {
    if (!this.ok()) return [];
    const seen = new Set();
    return speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) && !this.JUNK.test(v.name + " " + v.voiceURI))
      .filter(v => { const k = v.voiceURI || v.name; if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => this.score(b) - this.score(a) || a.name.localeCompare(b.name));
  },
  // how a voice is named in the picker: "Daniel · Enhanced · UK"
  label(v) {
    const reg = { GB: "UK", US: "US", AU: "Australia", IE: "Ireland", IN: "India", ZA: "South Africa", NZ: "New Zealand", SC: "Scotland" };
    const r = (v.lang.split(/[-_]/)[1] || "").toUpperCase(), q = this.quality(v);
    return [v.name.replace(/\s*\((enhanced|premium)\)/i, ""), q, reg[r] || r].filter(Boolean).join(" · ");
  },
  voice() { const L = this.list(), id = S().voiceName; return (id && L.find(v => v.voiceURI === id || v.name === id)) || L[0] || null; },
  unlock() {
    if (this.unlocked || !this.ok()) return; this.unlocked = true;
    try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  },
  stop() { this.gen++; if (this.ok()) try { speechSynthesis.cancel(); } catch (e) {} },
  busy() { return this.ok() && (speechSynthesis.speaking || speechSynthesis.pending); },
  // one utterance per sentence: long utterances get cut off on some phones, and sentences keep their natural pauses
  queue(text) {
    const v = this.voice(), g = this.gen;
    vSentences(text).forEach(s => {
      const u = new SpeechSynthesisUtterance(s);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = 1; u.pitch = 1;
      if (g === this.gen) speechSynthesis.speak(u);
    });
  },
  speak(text) {
    this.stop(); if (!this.ok()) return;
    const g = this.gen;
    // a short wait after cancel(): some browsers drop a line spoken in the same moment
    setTimeout(() => { if (g === this.gen) this.queue(text); }, 60);
  },
  after(text) { if (!this.ok()) return; if (this.busy()) this.queue(text); else this.speak(text); }
};
// the voice list arrives a moment after the page loads on some browsers
if (VoicePhone.ok()) try { speechSynthesis.getVoices(); speechSynthesis.addEventListener("voiceschanged", () => { if (!Chrome.els || Chrome.els.sheet.hidden || !document.getElementById("vpick")) return; Chrome.openSheet(); }); } catch (e) {}
