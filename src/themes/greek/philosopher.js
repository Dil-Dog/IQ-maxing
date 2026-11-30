/* ABOUT THIS FILE
   Greek theme: the chess coach's sayings.
*/
/* Greek theme: the chess coach is a philosopher (Dylan 2026-11-29). Face is CSS; this adds one of his sayings to the coach cards.
   The sayings are our own, written in the manner of the old philosophers, not quotes of real people. */
(() => {
  const SAY = [
    "The unexamined move is not worth playing.",
    "Look once at your move, and twice at the reply.",
    "Patience is the strongest piece, and no one sets it on the board.",
    "Ask not what your opponent wants. Ask what he cannot refuse.",
    "A pawn that remembers it may become a queen is already more than a pawn.",
    "Every blunder is a teacher who arrives late. Listen anyway.",
    "The centre is held not by force, but by quiet pawns.",
    "Wisdom begins where the obvious capture ends.",
    "Check without purpose only shows the king where to walk.",
    "Count the pieces, then count the threats. The second number is the true one.",
    "To lose well is the first lesson of winning.",
    "The king who hides all game must fight at the end.",
    "Speed is the servant of thought, never its master.",
    "Trade when ahead, stir the waters when behind. The river follows its slope.",
    "A threat you can name is already half defeated.",
    "The quiet move is loudest when it lands.",
    "Climb the hill each day, and the stone grows lighter in your hands.",
    "Begin each game a student. End it as your own judge.",
    "Many pieces attack. One piece decides.",
    "No position stays the same. Only the careless player does.",
    "Even the gods cannot take back a move. Weigh it before you lift your hand.",
    "The board is small, but every square is a question.",
    "He who guards everything guards nothing. Choose what matters.",
    "A plan, even a modest one, is better than a hundred clever moves.",
    "The knight teaches us that the shortest path is not always a straight line.",
    "Fear the move you did not consider more than the one you did.",
    "First make no weakness. Then find his.",
    "Victory is a guest. Understanding is the host who stays."
  ];
  const day = Math.floor(Date.now() / 864e5);
  let n = 0;
  function add() {
    if (document.documentElement.dataset.skin !== "greek") return;
    document.querySelectorAll("#app .coachcard > div:not(.gkhas)").forEach(d => {
      d.classList.add("gkhas");
      const q = SAY[(day + n++) % SAY.length];
      d.insertAdjacentHTML("beforeend", `<p class="gksay">“${q}”</p>`);
    });
  }
  new MutationObserver(() => requestAnimationFrame(add)).observe(document.getElementById("app"), { childList: true, subtree: true });
  add();
})();

