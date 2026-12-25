/* ABOUT THIS FILE
   The small drawing in a game's row (Games list and skill pages): the same drawn thing as the game's big picture (components/hero-art/),
   the whole thing, without its scene. The drawings are detailed, so they are put in one by one
   after the page has opened (RowArt), and kept for the next visit. The big tiles further down the Games list are filled the same way. A part of games-list.js.
     rowArt(id, cut)   the empty place; it fills itself (any empty element with data-art does). cut = "left top width height": show just this part and stand it on the bottom of its place
*/
// where the thing itself stands in its picture (left, top, width, height), so a row or a big tile shows all of it
const ROW_CUT = { mate: [18, 4, 224, 200], coach: [-1, 27, 236, 180], trail: [1, 8, 294, 203], crowns: [-1, 30, 274, 186], sudoku: [14, 19, 261, 191], matrix: [3, 24, 275, 194], series: [32, 4, 196, 194],
  anagram: [17, 10, 244, 177], nback: [43, -11, 181, 198], sequence: [-3, 12, 269, 202], span: [1, 40, 272, 180], pairs: [32, 16, 226, 180], math: [19, 11, 265, 203], stroop: [54, 11, 184, 190],
  schulte: [-1, -18, 299, 225], verbal: [5, 14, 261, 174], rotate: [38, -16, 193, 214], fold: [41, -30, 225, 234], coding: [-6, 22, 299, 178] };
const rowArt = (id, cut) => `<span class="gart" data-art="${id}"${cut ? ` data-cut="${cut}" data-on="xMidYMax"` : ""} aria-hidden="true"></span>`;
const RowArt = {
  made: {}, busy: false, // made: finished pictures (lists of parts), by game, look and accent color
  key: box => [box.dataset.art, heroFlat, getComputedStyle(box).getPropertyValue("--hero-acc").trim()].join("|"),
  spot: box => box.matches("svg"), // one big picture that must be there at once (heroSpot)
  // put a picture's parts in its place: a spot is an <svg> already, a row's box gets one, cut to the thing itself
  place(box, key, parts) {
    let svg = box;
    if (!this.spot(box)) {
      box.innerHTML = heroFrame(box.dataset.art); svg = box.firstChild;
      const on = box.dataset.on || "xMidYMid"; // data-cut and data-on: which part of the drawing, and where it stands in its box (a Today tile: tile-art.js)
      svg.setAttribute("viewBox", box.dataset.cut || (ROW_CUT[box.dataset.art] || [0, 0, 240, 200]).join(" ")); svg.setAttribute("preserveAspectRatio", on + " meet");
    }
    svg.replaceChildren(...parts); svg._key = key;
  },
  make(key) {
    const [id, , acc] = key.split("|"), t = document.createElementNS("http://www.w3.org/2000/svg", "svg"); t.innerHTML = heroPicture(id, acc);
    return this.made[key] = [...t.childNodes];
  },
  free(key) { const m = this.made[key]; return m && !m[0].isConnected ? m : null; },
  fill(box, key = this.key(box)) {
    if (!HERO_SCENES[box.dataset.art]) { box.innerHTML = gameIco(box.dataset.art); return; }
    const m = this.free(key); if (m || !this.spot(box)) { this.place(box, key, m || this.make(key)); return; }
    // the first time, a spot shows the full drawing, and trades it for the picture once that has loaded
    const t = document.createElement("template"); t.innerHTML = heroArt(box.dataset.art); box.replaceChildren(...t.content.firstChild.childNodes); box._key = key;
    setTimeout(() => { if (box.isConnected && box._key === key) this.trade(box, key); }, 900);
  },
  trade(box, key) {
    const parts = this.free(key) || this.make(key), img = parts.filter(p => p.localName === "image"), show = v => parts.forEach(p => { p.style.visibility = v; });
    let left = img.length; show("hidden");
    img.forEach(i => i.addEventListener("load", () => { if (--left) return; show(""); if (box._key === key) box.replaceChildren(...parts); }, { once: true }));
    box.append(...parts);
  },
  // Pictures drawn on an earlier visit go back in at once, and so do spots. The rest come one at a time while the page has nothing else to do,
  // from the top down, so scrolling never waits for one; Today's tiles follow each other, one a frame
  scan() {
    const all = [...document.querySelectorAll("[data-art]:empty")], keys = all.map(b => this.key(b));
    all.forEach((b, i) => { if (this.spot(b) || this.free(keys[i])) this.fill(b, keys[i]); });
    if (this.busy) return;
    const next = all.find(b => !b.firstChild); if (!next) return;
    this.busy = true;
    const go = () => { this.busy = false; if (next.isConnected && !next.firstChild) this.fill(next); this.scan(); };
    next.closest(".pk") ? requestAnimationFrame(() => setTimeout(go, 0)) : window.requestIdleCallback ? requestIdleCallback(go, { timeout: 120 }) : setTimeout(go, 24);
  },
  // the player picked another color or look: draw again what is on the page in the old one
  look: "",
  repaint() {
    const d = document.documentElement.dataset, look = [d.theme, d.accent, d.skin].join(); if (look === this.look) return; this.look = look; // they are also set again, unchanged, on every screen
    document.querySelectorAll("svg.hart").forEach(s => { const box = s.dataset.art ? s : s.closest("[data-art]"); if (!box || !s._key) return; const key = this.key(box); if (key !== s._key) this.fill(box, key); });
  }
};
new MutationObserver(() => RowArt.scan()).observe(document.getElementById("app"), { childList: true });
new MutationObserver(() => RowArt.repaint()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent", "data-skin"] });
