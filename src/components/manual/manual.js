/* ABOUT THIS FILE
   The how-to card: one small worked example of the game with the right answer ticked, a line that explains it, and
   up to three short steps. It opens from the "?" key in a game (the key at the bottom goes back to the game), and by itself on a game's
   first play (pages/games/first-play.js), where that key says Start. The words are in how-steps.js, the pictures in
   the examples-*.js files, drawn with draw.js. Styles: manual.css, manual-art.css.
*/
@include components/manual/draw.js
@include components/manual/examples-numbers.js
@include components/manual/examples-words.js
@include components/manual/examples-shapes.js
@include components/manual/examples-boards.js
@include components/manual/how-steps.js
function manual(g) {
  const how = HOW_STEPS[g.id], ex = HOW_ART[g.id];
  const [say, steps] = how || ["", g.how.split(/(?<=[.?!])\s+/).filter(Boolean).slice(0, 3)];
  return `<section class="manual" aria-label="How to play ${g.name}">${ex ? `<div class="mex" role="img" aria-label="Example. ${say}"><svg viewBox="0 0 320 310" aria-hidden="true">${hxDefs}${ex()}</svg></div>` : ""}
    ${say ? `<p class="msay" aria-hidden="true">${say}</p>` : ""}
    <ol class="msteps">${steps.map(s => `<li>${s}</li>`).join("")}</ol><div class="mbest"></div>
    <button type="button" class="btn pri mgo" onclick="document.getElementById('ghelp').click()">Back to the game</button></section>`;
}
@include components/manual/manual-best.js
