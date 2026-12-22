/* ABOUT THIS FILE
   Starts the app: loads saved progress, applies the theme, opens the first screen.
*/
/* boot */
tilt();
Store.load(); OtherCopies.init();
// saves from older versions: see data/migrations.js. No timestamp bump, so a stale local copy can't overwrite a newer cloud one
{ const old = fixRules128(S()), nb = fixNback(S()); if (old || nb) Store.saveLocal(); }
applyTheme();
setTimeout(() => sdPrep(S().modes.sudoku || "easy"), 2500);
if (!Store.data.chess) Store.data.chess = { rating: 1000, seen: [] };
Chrome.init(); applyLay();
window.addEventListener("hashchange", () => {
  // going to another screen (the phone's back swipe too) closes whatever was open on top; the Trial's round card stays
  if (!Chrome.els.sheet.hidden) Chrome.closeSheet();
  $$(".rstask,.olsheet,.gksheet").forEach(x => x.remove());
  App.route();
});
App.route();
// the cloud's copy can be an older one, so check again once it has arrived
Store.connect().then(() => { const old = fixRules128(S()), nb = fixNback(S()); if (old || nb) Store.commit(); if (old && !App.current) App.route(); });

