/* ABOUT THIS FILE
   Settings: the "Reminder" On/Off row for the evening streak reminder (data/reminder.js does the work).
   Shown only in the Home Screen app, where phones allow notifications. On by default (asks after the first round).
*/
(() => {
  const o = Chrome.openSheet;
  Chrome.openSheet = function () {
    const r = o.apply(this, arguments);
    try {
      if (!Reminder.can()) return r;
      const sh = this.els.sheet, hap = sh.querySelector("[data-hap-set]"), after = hap && hap.closest(".srow"); if (!after || sh.querySelector("#remrow")) return r;
      const on = Reminder.shown() || Reminder.busy() ? "on" : "off", n = Reminder.note();
      const b = (v, label) => `<button data-rem-set="${v}" aria-pressed="${v === on}">${label}</button>`;
      after.insertAdjacentHTML("afterend", `<div class="srow" id="remrow"><span>Reminder</span><div class="seg2">${b("on", "On")}${b("off", "Off")}</div><small class="remn${n ? " warn" : ""}" aria-live="polite">${n || "8 PM, only if your streak needs it"}</small></div>`);
      sh.querySelectorAll("[data-rem-set]").forEach(x => x.addEventListener("click", ev => { ev.stopPropagation(); if (x.dataset.remSet === "on") { if (!Reminder.on()) Reminder.turnOn(); } else Reminder.turnOff(); }));
    } catch (e) {}
    return r;
  };
})();
