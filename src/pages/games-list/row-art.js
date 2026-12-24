/* ABOUT THIS FILE
   The small drawing in a game's row (Games list and skill pages): the same drawn thing as the game's big picture (components/hero-art/),
   the whole thing, without its scene. The drawings are detailed, so they are put in one by one
   after the page has opened (RowArt), and kept for the next visit. A part of games-list.js.
     rowArt(id)   the empty place; it fills itself
*/
// where the thing itself stands in its picture (left, top, width, height), so a row shows all of it. The two chess pieces keep a piece of their board
const ROW_CUT = { mate: [27, 4, 200, 194], coach: [27, 12, 196, 190], trail: [1, 8, 294, 203], crowns: [-1, 30, 274, 186], sudoku: [14, 19, 261, 191], matrix: [3, 24, 275, 194], series: [2, 18, 232, 191],
  anagram: [17, 10, 244, 177], nback: [43, -11, 181, 198], sequence: [-3, 12, 269, 202], span: [1, 40, 272, 180], pairs: [12, 14, 288, 193], math: [19, 11, 265, 203], stroop: [54, 11, 184, 190],
  schulte: [-1, -18, 299, 225], verbal: [5, 14, 261, 174], rotate: [38, -16, 193, 214], fold: [41, -30, 225, 234], coding: [-6, 22, 299, 178] };
const rowArt = id => `<span class="gart" data-art="${id}" aria-hidden="true"></span>`;
const RowArt = {
  made: {}, busy: false,
  fill(box) {
    const id = box.dataset.art, key = id + heroFlat; let svg = this.made[key];
    if (svg && !svg.isConnected) { box.append(svg); return; } // drawn on an earlier visit: the same one goes back in
    box.innerHTML = heroArt(id) || gameIco(id); svg = box.querySelector(".hart"); if (!svg) return;
    svg.setAttribute("viewBox", (ROW_CUT[id] || [0, 0, 240, 200]).join(" ")); svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    this.made[key] = svg;
  },
  // one drawing at a time while the page has nothing else to do, from the top down, so scrolling never waits for one; Today's tiles follow each other, one a frame
  scan() {
    if (this.busy) return;
    const next = document.querySelector(".gart:empty"); if (!next) return;
    this.busy = true;
    const go = () => { this.busy = false; if (next.isConnected && !next.firstChild) this.fill(next); this.scan(); };
    next.closest(".pk") ? requestAnimationFrame(() => setTimeout(go, 0)) : window.requestIdleCallback ? requestIdleCallback(go, { timeout: 120 }) : setTimeout(go, 24);
  }
};
new MutationObserver(() => RowArt.scan()).observe(document.getElementById("app"), { childList: true });
