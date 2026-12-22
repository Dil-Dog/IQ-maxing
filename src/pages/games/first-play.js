/* ABOUT THIS FILE
   First play of each game (v169, Dylan's pick from the UX review): the game's own how-to card shows once, with a
   Start key, before the first round. After that the game opens straight into play as always.
   Games already played (on any phone) never show it. Remembered on this phone in localStorage "iqmax.howto" (game ids).
*/
(() => {
  const KEY = "iqmax.howto";
  const seen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const played = id => Object.entries(S().stats || {}).some(([k, v]) => (k === id || k.startsWith(id + ".")) && v.plays > 0);
  const s0 = App.start;
  App.start = function (g) {
    if (g.id === "coach" || !g.how || played(g.id) || seen().includes(g.id) || !document.querySelector(".gwrap .howto")) return s0.apply(this, arguments);
    const H = document.documentElement, m = modeOf(g);
    $$(".mode").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
    H.classList.add("help", "first"); $("#stage").innerHTML = "";
    const b = $(".manual .mgo"); b.textContent = "Start"; b.removeAttribute("onclick");
    $("#ghelp").style.visibility = "hidden"; // the card is already open
    b.onclick = () => {
      b.onclick = () => $("#ghelp").click(); b.textContent = "Back to the game"; $("#ghelp").style.visibility = "";
      try { localStorage.setItem(KEY, JSON.stringify(seen().concat(g.id))); } catch (e) {}
      H.classList.remove("help", "first"); s0.call(this, g);
    };
  };
})();
