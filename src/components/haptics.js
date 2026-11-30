/* ABOUT THIS FILE
   iPhone haptics.
   iPhones give web pages no vibrate. The one thing that makes a haptic tick is the
   player's own finger tapping an on/off switch (iOS 18+; tapping it from code no longer
   works on iOS 26). So when a finger lands on a game control, we slip a see-through
   switch under it. The tap toggles that switch (tick), and we pass the click on to the
   control underneath, with the same position, so the game never notices.
   Only on iPhone/iPad, and only when sound is on (mute turns haptics off too).
*/
(function () {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!ios) return;
  // what counts as a game control worth a tick
  const TAPPABLE = "button,[role=button],a[href],.sq,.crowns .cell,.sd .c,.tiles span,.pk,.card";
  const TYPING = "input,textarea,select,[contenteditable]";
  const fly = document.createElement("label"), sw = document.createElement("input");
  fly.setAttribute("aria-hidden", "true");
  fly.style.cssText = "position:fixed;width:56px;height:56px;opacity:0;z-index:2147483647;margin:0;padding:0;overflow:hidden";
  sw.type = "checkbox"; sw.setAttribute("switch", ""); sw.tabIndex = -1;
  sw.style.cssText = "position:absolute;inset:0;width:100%;height:100%;margin:0";
  fly.appendChild(sw);
  let under = null, gone = 0;
  const away = () => { clearTimeout(gone); under = null; fly.remove(); };
  addEventListener("pointerdown", e => {
    away();
    if (e.pointerType !== "touch" || !e.isPrimary) return;
    try { if (!Sound.on()) return; } catch (x) {}
    const t = e.target instanceof Element ? e.target : null;
    if (!t || t.closest(TYPING) || !t.closest(TAPPABLE) || t.closest("[disabled]")) return;
    under = t;
    fly.style.left = (e.clientX - 28) + "px"; fly.style.top = (e.clientY - 28) + "px";
    document.body.appendChild(fly);
  }, { capture: true, passive: true });
  // the finger slid away or lifted without a tap: take the switch away
  addEventListener("pointercancel", away, { capture: true, passive: true });
  addEventListener("pointerup", () => { clearTimeout(gone); gone = setTimeout(away, 600); }, { capture: true, passive: true });
  // the tap hit our switch: it already ticked, now give the click to the real control
  const pass = e => {
    if (e.target !== sw) return;
    e.stopPropagation();
    const t = under; away();
    if (!t || !t.isConnected) return;
    t.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1,
      clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY }));
  };
  fly.addEventListener("click", pass);
  // never take focus away from the page (focus moves can scroll or close things)
  fly.addEventListener("mousedown", e => e.preventDefault());
  // the label itself must not pass anything on
  fly.addEventListener("click", e => { if (e.target === fly) e.stopPropagation(); });
})();
