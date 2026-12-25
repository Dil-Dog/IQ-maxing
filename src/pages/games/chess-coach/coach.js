/* ABOUT THIS FILE
   Chess Coach, the game. When it opens, mount() runs the parts listed below. They share the saved coach data (C) and helpers, so they live inside mount() and this file lists them in order.
*/
G({
  id: "coach", name: "Chess Coach", cat: "logic", dir: "hi",
  blurb: "Practice against coached bots, or play ranked 10-minute games against 1,000+ bots rated 100 to 3000. The coach reviews every game.",
  how: "Pick a bot and play. The coach can warn you before a big mistake and give hints. After the game, Review labels every move, shows the better ones and explains why. Practice games are unrated, and Mirror plays at your ranked Elo. Lessons teach one idea at a time on the board, then test it on real Lichess puzzles. While the bot thinks, you can pre-move: pick a piece and a square, and it plays as soon as the bot has moved. Ranked games have no undo, hints or warnings, and move your ranked Elo.",
  fmt: s => String(Math.round(s)), statLabel: "Rating",
  mount(stage, ctx) {
@include pages/games/chess-coach/setup.js
@include pages/games/chess-coach/coach-words.js
@include pages/games/chess-coach/last-move-line.js
@include pages/games/chess-coach/lobby.js
@include pages/games/chess-coach/ranked.js
@include pages/games/chess-coach/play.js
@include pages/games/chess-coach/review-graph.js
@include pages/games/chess-coach/review.js
@include pages/games/chess-coach/drills.js
@include pages/games/chess-coach/lessons/lesson-frame.js
@include pages/games/chess-coach/lessons/lesson-list.js
@include pages/games/chess-coach/lessons/lesson-board.js
@include pages/games/chess-coach/lessons/lesson-learn.js
@include pages/games/chess-coach/lessons/lesson-quiz.js
@include pages/games/chess-coach/lessons/lesson-opening.js
@include pages/games/chess-coach/lessons/lesson-play.js
@include pages/games/chess-coach/lessons/lesson-path.js
    window.IQ_cc = { C, lobby, review, newGame, drill, Eng, lesHome, lesLearn, lesQuiz, lesOpen, lesUnit, lobbyL, lesPlayOut, lesPath };
    lobby();
  }
});

