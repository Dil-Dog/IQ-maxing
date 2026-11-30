/* ABOUT THIS FILE
   Lets the app's sounds play alongside the player's music instead of stopping it.
   - Asks Safari for an "ambient" audio session: sounds mix with music and podcasts,
     and the phone never shows the app as a player on the lock screen.
   - Puts the sound engine to sleep when the app is hidden or has been quiet for a few
     seconds, so the phone knows the app is not playing anything. The next sound wakes it.
*/
(() => {
  const QUIET_MS = 6000;
  const ambient = () => { try { if (navigator.audioSession && navigator.audioSession.type !== "ambient") navigator.audioSession.type = "ambient"; } catch (e) {} };
  const sleep = () => { const a = Sound.ac; if (a && a.state === "running") try { a.suspend(); } catch (e) {} };
  let quiet = 0;
  ambient();
  const ctx0 = Sound.ctx.bind(Sound);
  Sound.ctx = function () {
    ambient();
    const a = ctx0();
    clearTimeout(quiet); quiet = setTimeout(sleep, QUIET_MS);
    return a;
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) sleep(); });
  addEventListener("pagehide", sleep);
  // never claim the lock-screen media controls
  try { if (navigator.mediaSession) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } } catch (e) {}
})();
