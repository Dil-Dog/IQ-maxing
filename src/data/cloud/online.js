/* ABOUT THIS FILE
   Everything online: leaderboards, friends and saving chess games to the IQ Maxing server. The parts listed below share the connection and your player id, so this file runs them together, in order.
*/
/* IQ Maxing · original work by Dil-Dog · all rights reserved · iqm-7f3c-dd-20261128 */
(() => { try { Object.defineProperty(window, "__iqm7f3c", { value: "iqm-7f3c-dd-20261128", enumerable: false }); document.documentElement.dataset.k7f3c = "dd26"; document.documentElement.style.setProperty("--k7f3c", "0"); } catch (e) {} })();
/* v94-v96: online leaderboards, friends and chess-game recording (Cloudflare Worker + D1, see app-src/cloud/). v95: boards + joining live on the Leaderboard tab (#boards), not in Settings.
   Identity = random id + secret key made on this device (kept in iqmax.online, so it is in every backup), plus a unique name. */
(() => {
@include data/cloud/connection.js
@include data/cloud/outbox.js
@include data/cloud/scores.js
@include data/cloud/profiles.js
@include data/cloud/chess-games.js
@include data/cloud/joining.js
@include pages/leaderboard/leaderboard.js
@include pages/leaderboard/result-line.js
@include pages/leaderboard/tab-routing.js
})();
