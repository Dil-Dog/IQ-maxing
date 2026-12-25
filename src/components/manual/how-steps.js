/* ABOUT THIS FILE
   The words on each game's how-to card: [a line about the example picture, up to three short steps]. Part of manual.js.
   Keep them true to the game's own rules (its file in pages/games/).
*/
const HOW_STEPS = {
  mate: ["The rook reaches the back row: checkmate.", ["Tap a piece, then tap where it goes. It has to be checkmate, sometimes after more than one move.", "The opponent answers after each of your moves.", "Puzzle Rush: 3 minutes, and 3 mistakes end the run."]],
  coach: ["The coach explains moves like this one: the knight attacks the pawn.", ["Pick a bot and play. The coach can give hints and warn you before a big mistake.", "After the game, Review labels every move and shows the better ones.", "Lessons teach one idea at a time on the board."]],
  trail: ["One line through every cell, 1 to 4 in order.", ["Start on 1 and drag through the grid. Fill every cell and finish on the last number.", "Drag back along your line, or tap a number on it, to undo.", "Each hint draws the next 3 cells and adds 10 seconds."]],
  crowns: ["One crown in every row, column and region.", ["Crowns can't touch each other, even diagonally.", "Tap once to mark a cell with ×, twice for a crown, three times to clear."]],
  sudoku: ["9 is the only number that fits here.", ["Every row, column and 3×3 box holds 1 to 9 once.", "Pick a cell, then a number. Notes keeps pencil marks.", "Each hint adds 30 seconds to your time."]],
  matrix: ["Every row has a circle, a square and a triangle.", ["Find the rule in the rows: shape, count, color or fill.", "Tap the tile that completes the grid.", "12 questions, harder as you go."]],
  series: ["Each number is double the one before.", ["Find the rule and type the next number.", "Stuck? Hint gives up to three clues, but the answer is then worth half a point.", "12 questions."]],
  verbal: ["Hot is the opposite of cold. Day is the opposite of night.", ["Analogies: tap the word that fits the same link.", "Odd one out: tap the word that doesn't belong.", "12 questions. Two right in a row moves you up, and harder ones score more."]],
  anagram: ["Rearrange the letters into a word.", ["Type the word or tap the letters, then Enter. You have 90 seconds.", "Right answers in a row multiply your points.", "Hint shows the next letter but ends your streak."]],
  nback: ["This is 2-back. You start at 1‑back, the turn just before.", ["A square lights up every 3 seconds. Tap Match when its place repeats.", "There are 6 matches in a round.", "Fewer than 3 mistakes moves you up a level, more than 5 moves you down."]],
  sequence: ["Three squares flash. Tap them back in the same order.", ["It starts at 2 squares and grows by one each time you get it right.", "You get two tries at each length. Miss both and the game ends.", "Your score is the longest pattern you repeated."]],
  span: ["Remember the digits, then type them back.", ["It starts at 3 digits and grows by one each time you get it right.", "You get two tries at each length. Miss both and the game ends.", "Backward: type them in reverse order."]],
  pairs: ["Two doors that match stay open.", ["Open two doors at a time.", "Find every pair in as few moves as you can."]],
  math: ["Type the answer. No Enter needed.", ["A correct answer moves on by itself.", "You have 60 seconds, and the problems get harder.", "Right answers in a row multiply your points."]],
  stroop: ["The word says blue, but the letters are red. Tap Red.", ["Tap the color of the letters, not the word.", "You have 45 seconds. Right answers in a row multiply your points.", "A wrong answer costs a point and your streak."]],
  schulte: ["Tap 1, then 2, then 3, all the way to 25.", ["The clock starts as soon as the numbers appear.", "Look at the middle and find the numbers from the corner of your eye.", "After three wrong taps in a row, the next number is shown."]],
  rotate: ["The same shape, turned. The others are flipped.", ["Tap the option that is the shape at the top, only turned.", "You have 60 seconds.", "Three right in a row moves you up a level."]],
  fold: ["The ring and the big dot are on opposite sides, so you never see both.", ["Fold the flat net in your head and tap the only cube it can make.", "10 puzzles. Two right in a row moves you up a level, and higher levels score more."]],
  coding: ["The key says this symbol is 3.", ["Find the symbol in the key and tap its digit.", "A wrong answer just moves on to the next symbol.", "90 seconds. Your score is how many you get right."]],
};
