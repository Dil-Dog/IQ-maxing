/* ABOUT THIS FILE
   The crown you place in Crowns: a solid cast crown, two pictures made by the tool in assets/crown/make/ (polished silver for Lab, marble and
   gold for Greek), used as --crown-s and --crown-gold. Until they are placed the crowns stand on a velvet step behind the board (tall phones)
   or in the tray under it. crownFlies() lets a crown travel from the step to its cell, crownsGlint() lets one light run over all crowns when the board is solved. CROWN_RULES: the four rules in words, each with a small
   drawing of nine cells: the row, the column, the region that takes one crown, and one cell with nothing round it.
   Listed by crowns.js. Looks: themes/lab/screens/crowns-look.css, crowns-stand.css.
*/
const CROWN = `<span class="cast"></span>${crownSVG}`;
const CROWN_PICS = { silver: "data:image/webp;base64,{{base64 assets/crown/silver.webp}}", marble: "data:image/webp;base64,{{base64 assets/crown/marble.webp}}" };
const crownCasts = () => `;--crown-s:url("${CROWN_PICS.silver}");--crown-gold:url("${CROWN_PICS.marble}")`;
// the how-to card shows the same crown (components/manual/examples-boards.js)
const crownArt = () => `<svg viewBox="0 0 240 218"><image href="${CROWN_PICS[document.documentElement.dataset.skin === "greek" ? "marble" : "silver"]}" width="240" height="218"/></svg>`;
// a tall phone has room for the stand
const crownStand = matchMedia("(max-width:699px) and (min-height:780px)");
// the crown in this cell comes from the step it stood on
function crownFlies(cell, step) {
  const cast = $(".cast", cell); if (!cast || !step || !FX.ok()) return;
  const a = step.getBoundingClientRect(), b = cell.getBoundingClientRect(); if (!a.width) return;
  const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2, s = a.width / b.width;
  cast.style.animation = "none";
  FX.a(cast, [{ transform: `translate(${x}px,${y}px) scale(${s})` }, { transform: `translate(${x * .12}px,${y * .12 - 16}px) scale(${1 + (s - 1) * .3})`, offset: .68, easing: "cubic-bezier(.6,0,.9,.6)" }, { transform: "none" }], { duration: 270, easing: "cubic-bezier(.3,.2,.5,1)" });
}
// solved: a band of light passes over every crown, starting at the last one; done before the results come (500 ms)
function crownsGlint(cells, from) {
  if (!FX.ok()) return; const mid = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width]; }, [x, y, w] = mid(from);
  cells.map(c => [c, mid(c)]).forEach(([c, [a, b]]) => {
    const g = document.createElement("span"); g.className = "crglint"; g.innerHTML = "<i></i>"; $(".cast", c).append(g);
    const an = FX.a(g.firstChild, [{ transform: "translateX(-130%) skewX(-18deg)" }, { transform: "translateX(230%) skewX(-18deg)" }], { duration: 280, delay: Math.min(180, Math.hypot(a - x, b - y) / w * 24), fill: "both", easing: "ease-in-out" });
    an ? an.finished.then(() => g.remove(), () => g.remove()) : g.remove();
  });
}
const CROWN_RULES = [["row", "One per ", "000111000"], ["column", "One per ", "010010010"], ["region", "One per ", "110010011"], ["touching", "No ", "222212222"]].map(([t, lead, map]) =>
  `<svg class="crmap" viewBox="0 0 34 34" aria-hidden="true">${[...map].map((v, i) => `<rect class="${["", "is", "un"][v]}" x="${i % 3 * 12}" y="${Math.floor(i / 3) * 12}" width="10" height="10" rx="2.5"/>`).join("")}</svg><small><u>${lead}</u>${t}</small>`);
