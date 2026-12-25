/* ABOUT THIS FILE
   Sudoku: a hint asks before it answers. sdAsk() turns a proof (sudoku-proof.js) into its question: "Where can a 4 go in this box?". sdStage() is what stands on the board meanwhile:
     step 0: the question. The row, column or box is framed, the numbers that decide are lit, everything else steps back; where the answer is isn't shown yet,
     step 1: the bands and crosses rule the squares out, one number after another,
     step 2: the square that is left gets the cursor and the strip says why. The player lays the number.
   Whoever sees it sooner picks the square and lays the number at once. A tap on the board or on the Hint key goes to step 2 at once. sudoku.js moves from step to step; without motion it goes straight to step 2. Looks: themes/lab/screens/sudoku-ask.css. A part of sudoku.js.
*/
const SD_ASK = 1150; // how long the question stands alone, in milliseconds
function sdAsk(p, d, easier) {
  const an = d === 8 ? "an 8" : "a " + d, word = (/box|row|column/.exec(p.say) || [""])[0];
  const q = p.one ? "What is left for this square?" : !p.by.length ? `Which number does this ${word} still need?` : `Where can ${an} go in this ${word}?`;
  return easier ? "Easier: " + q[0].toLowerCase() + q.slice(1) : q;
}
// the part of the proof that is on the board in this step
const sdStage = l => l.step ? l.p : { ...l.p, out: [], rays: [], by: l.p.one ? [] : l.p.by };
// is the square itself still kept back? Not when it is what the question is about, or the only open one
const sdHides = l => !!l && l.step < 2 && !l.p.one && l.p.by.length > 0;
// the cursor comes down on the square that is left
function sdLand(sg, i) {
  const B = sg.children[i], el = document.createElement("i"), off = () => el.remove(); if (!FX.ok()) return;
  el.className = "sdmove"; el.style.cssText = `left:${B.offsetLeft}px;top:${B.offsetTop}px;width:${B.offsetWidth}px;height:${B.offsetHeight}px`; sg.append(el);
  FX.a(el, [{ transform: "scale(1.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 240, fill: "both", easing: "cubic-bezier(.3,.1,.3,1)" }).finished.then(off, off);
}
