/* ABOUT THIS FILE
   Chess Coach: other ways to say the sentences a player hears in almost every game or lesson.
   - CC_VARY: a sentence and its other wordings. They must mean the same and be true in the same cases, and each one needs
     a voice recording (the recording list reads this table).
   - ccVary("Hold on."): one of them, never the same one twice in a row. The coach shows it and says it.
   The review's sentences are varied only out loud (V_ALT in components/voice/voice-habits.js), because their text is saved.
*/
const CC_VARY = {
  "Hold on.": ["One moment.", "Wait a moment.", "Careful."],
  "Want to take it back?": ["Would you like to take it back?", "Shall we take that back?"],
  "Good luck.": ["Enjoy the game.", "Play well."],
  "Well played.": ["Nicely done.", "You played that well."],
  "Good game.": ["A good game."],
  "Let's see what we can learn from it.": ["Let's go through it together.", "Let's look at how it went."],
  "Good call.": ["Good idea.", "Sensible."],
  "Find something safer.": ["Look for a safer move.", "See if there's something safer."],
  "You found it.": ["That's the one.", "Well spotted.", "Exactly right.", "Nicely seen.", "You saw it."],
  "Something good is there for you.": ["You have a chance here.", "There's something good for you here."],
  "That's the last one.": ["That was the last one.", "And that's all of them."],
  "Keep going.": ["Carry on."],
  "That's not the move in this line.": ["This line goes another way."],
  "That's playable, but it isn't the move in this line.": ["A fair move, but this line goes another way."],
  "Find the best move for White.": ["Look for White's best move.", "What's the best move for White?"],
  "Find the best move for Black.": ["Look for Black's best move.", "What's the best move for Black?"],
};
const ccVaried = new Map();
function ccVary(s) {
  const all = [s, ...(CC_VARY[s] || [])]; if (all.length < 2) return s;
  const last = ccVaried.get(s), x = pick(all.filter(y => y !== last)); ccVaried.set(s, x); return x;
}
