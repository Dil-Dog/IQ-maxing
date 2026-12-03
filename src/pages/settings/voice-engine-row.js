/* ABOUT THIS FILE
   Settings: "Game voice" (Recorded or Phone) and, for Phone, which of the phone's voices to use, with a Test key.
   Saved as S().voiceEngine ("phone", or unset for the recordings) and S().voiceName (a voice id, unset = best one).
   Shown only where the browser can speak (components/voice/voice-phone.js does the speaking).
*/
(() => {
  const SAMPLE = "Good move. Your knight on f3 now guards e5 and gets ready to castle.";
  const o = Chrome.openSheet;
  Chrome.openSheet = function () {
    const r = o.apply(this, arguments);
    try {
      if (!VoicePhone.ok()) return r;
      const sh = this.els.sheet, vb = sh.querySelector("[data-voice-set]"), after = vb && vb.closest(".srow"); if (!after || sh.querySelector("#vengrow")) return r;
      const cur = S().voiceEngine === "phone" ? "phone" : "rec";
      const b = (v, label) => `<button data-veng-set="${v}" aria-pressed="${v === cur}">${label}</button>`;
      let html = `<div class="srow" id="vengrow"><span>Game voice</span><div class="seg2">${b("rec", "Recorded")}${b("phone", "Phone")}</div></div>`;
      if (cur === "phone") {
        const L = VoicePhone.list(), v = VoicePhone.voice(), id = v ? v.voiceURI || v.name : "";
        const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
        const opts = L.length ? L.map(x => { const k = x.voiceURI || x.name; return `<option value="${esc(k)}"${k === id ? " selected" : ""}>${esc(VoicePhone.label(x))}</option>`; }).join("") : `<option>Loading voices</option>`;
        html += `<div class="srow" id="vpickrow"><span>Voice</span><div class="vpick"><select id="vpick" aria-label="Phone voice">${opts}</select><button type="button" class="vtest">Test</button></div></div>`;
      }
      after.insertAdjacentHTML("afterend", html);
      sh.querySelectorAll("[data-veng-set]").forEach(x => x.addEventListener("click", ev => {
        ev.stopPropagation(); const ph = x.dataset.vengSet === "phone";
        if (ph === (S().voiceEngine === "phone")) return;
        Voice.stop(); if (ph) { S().voiceEngine = "phone"; VoicePhone.unlock(); } else delete S().voiceEngine;
        Store.commit(); Chrome.openSheet();
      }));
      const sel = sh.querySelector("#vpick"), test = sh.querySelector(".vtest");
      if (sel) sel.addEventListener("change", () => { S().voiceName = sel.value; Store.commit(); VoicePhone.unlock(); VoicePhone.speak(SAMPLE); });
      if (test) test.addEventListener("click", ev => { ev.stopPropagation(); VoicePhone.unlock(); VoicePhone.speak(SAMPLE); });
    } catch (e) {}
    return r;
  };
})();
