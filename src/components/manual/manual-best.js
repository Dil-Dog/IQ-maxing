/* ABOUT THIS FILE
   Your best on the how-to card: one line under the steps, "Your best 42 pts", or one for each size or difficulty you have played.
   Filled in each time "?" is tapped (components/router.js), so it is never old. Nothing for a game you have not played. Listed by manual.js.
*/
function manualBest(g) {
  const el = $(".manual .mbest"); if (!el) return;
  const one = k => { const st = S().stats[statKey(g.id, k)]; return st && st.best != null ? g.fmt(st.best) : ""; };
  const rows = g.id === "mate" ? [["Rating", String(Math.round(S().chess.rating))], ["Puzzle Rush", one("rush")]] : g.modes ? g.modes.map(m => [m.label, one(m.k)]) : [["", one()]];
  const note = !$("#stage>.racebar") ? "" : $("#stage>.racebar.bytime") ? "The gray bar under yours is your best time running out." : g.dir === "lo" ? "The bar is your best time running out." : "The mark on the bar is your best."; // race-bar.js
  const got = rows.filter(r => r[1]);
  el.innerHTML = got.length ? `<span>${g.id === "mate" ? "You" : "Your best"}</span>${got.map(([l, v]) => `<div>${l ? `<small>${l}</small>` : ""}<b>${v}</b></div>`).join("")}${note ? `<p>${note}</p>` : ""}` : "";
}
