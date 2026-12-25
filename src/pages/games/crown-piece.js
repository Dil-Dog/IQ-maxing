/* ABOUT THIS FILE
   The crown you place in Crowns: a solid cast crown, two pictures made by the tool in assets/crown/make/ (polished silver for Lab, marble and
   gold for Greek), used as --crown-s and --crown-gold. Until they are placed the crowns stand on two velvet steps under the words (crownStep(), tall phones)
   or on the velvet in the foot of the case. crownFlies() lets a crown travel from the step to its cell, crownsSink() is the solved board: the large gold crown lands on the stand at once, and the gold runs from crown to crown, row by row, while their regions sink into place. crownWhy(): what is wrong, in words. CROWN_RULES: the four rules, each one word and a small
   drawing of nine cells: the row, the column, the region that takes one crown, and one cell with nothing round it.
   Listed by crowns.js. Looks: themes/lab/screens/crowns-look.css, crowns-stand.css.
*/
const CROWN = `<span class="cast"></span>${crownSVG}`;
const CROWN_PICS = { silver: "data:image/webp;base64,{{base64 assets/crown/silver.webp}}", marble: "data:image/webp;base64,{{base64 assets/crown/marble.webp}}", gold: "data:image/webp;base64,{{base64 assets/crown/gold.webp}}" };
const crownCasts = () => `;--crown-s:url("${CROWN_PICS.silver}");--crown-gold:url("${CROWN_PICS.marble}");--crown-won:url("${CROWN_PICS.gold}")`;
// the how-to card shows the same crown (components/manual/examples-boards.js)
const crownArt = () => `<svg viewBox="0 0 240 218"><image href="${CROWN_PICS[document.documentElement.dataset.skin === "greek" ? "marble" : "silver"]}" width="240" height="218"/></svg>`;
// a tall phone has room for the stand
const crownStand = matchMedia("(max-width:699px) and (min-height:780px)");
// the velvet stand with n crowns on two steps, the back row is emptied first; the function it gives back says how many still stand there. .crprize: the gold crown that
// stands there alone once the board is solved.
// --t: the step (0 = the front one), --x: how many places from the middle, --w: how many crowns wide a step is
// back row, front row; the crowns of the back row look out between those in front
const CROWN_STEPS = { 6: [2, 4], 7: [3, 4], 8: [2, 6] };
function crownStep(line, n) {
  const el = document.createElement("div"), rows = CROWN_STEPS[n], far = rows[0] === 2 ? [2, 1] : [1, 1]; el.className = "crstand"; el.dataset.n = n; el.setAttribute("aria-hidden", "true");
  el.innerHTML = rows.map((w, r) => `<s style="--t:${1 - r};--w:${(w - 1) * far[r] + 1}"></s>`).join("") + rows.map((w, r) => Array.from({ length: w }, (_, k) => `<i style="--t:${1 - r};--x:${(k - (w - 1) / 2) * far[r]}">${CROWN}</i>`).join("")).join("") + `<u class="crprize"></u>`; line.append(el);
  const all = $$("i", el); return left => all.forEach((i, k) => i.className = k < n - left ? "out" : "");
}
// the crown in this cell comes from the step it stood on
function crownFlies(cell, step) {
  const cast = $(".cast", cell); if (!cast || !step || !FX.ok()) return;
  const a = step.getBoundingClientRect(), b = cell.getBoundingClientRect(); if (!a.width) return;
  const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2, s = a.width / b.width;
  cast.style.animation = "none";
  FX.a(cast, [{ transform: `translate(${x}px,${y}px) scale(${s})` }, { transform: `translate(${x * .12}px,${y * .12 - 16}px) scale(${1 + (s - 1) * .3})`, offset: .68, easing: "cubic-bezier(.6,0,.9,.6)" }, { transform: "none" }], { duration: 270, easing: "cubic-bezier(.3,.2,.5,1)" });
}
// solved: from the first row to the last each crown jumps up, turns to gold and sinks into place; its region flashes and goes down flush into the tray with it, in a deeper color
// (class crwon has the end state, so it also stands there with reduced motion). It is over 800 ms after the last crown, before the results come
function crownsSink(cb, n, reg) {
  cb.classList.add("crwon"); $$(".cell.seated .cast", cb).forEach(c => c.innerHTML = '<i class="crgold"></i>'); if (!FX.ok()) return;
  const step = Math.min(90, 450 / (n - 1)), run = (el, frames, delay, duration) => FX.a(el, frames, { delay, duration, fill: "backwards", easing: "ease-out" });
  $$(".cell.seated", cb).forEach((c, row) => {
    const t = 100 + row * step, slab = $(`.stop[data-r="${reg[+c.dataset.i]}"]`, cb);
    run(c, [{ transform: "none" }, { transform: "translateY(-20%) scale(1.22)", offset: .4 }, { transform: "translateY(9%) scale(.98)", offset: .78 }, { transform: "translateY(5.5%)" }], t, 240);
    run(slab, [{ transform: "none" }, { transform: "none", offset: .4 }, { transform: "translateY(9px)", offset: .78 }, { transform: "translateY(6px)" }], t, 240);
    run($(".sdeep", slab), [{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], t, 240);
    run($(".sflash", slab), [{ opacity: 0 }, { opacity: .5, offset: .3 }, { opacity: 0 }], t, 300);
    run($(".crgold", c), [{ opacity: 0 }, { opacity: 0, offset: .15 }, { opacity: 1, offset: .45 }, { opacity: 1 }], t, 240);
    const g = document.createElement("span"); g.className = "crglint"; g.innerHTML = "<i></i>"; $(".cast", c).append(g);
    run(g.firstChild, [{ transform: "translateX(-130%) skewX(-18deg)" }, { transform: "translateX(230%) skewX(-18deg)" }], t, 240).finished.then(() => g.remove(), () => g.remove());
  });
}
// k = the broken rules, 0 to 3 as in CROWN_RULES, all named in one short sentence; brief: only their names, for the line over the board on a low phone
const crownWhy = (k, brief) => { const t = k.map(x => (brief || x > 2 ? "" : "same ") + ["row", "column", "region", brief && k.length > 2 ? "apart" : "touching"][x]).join(", ");
  return k.length > 3 ? "All four rules broken" : k.length < 2 ? ["Two in one row", "Two in one column", "Two in one region", "Two crowns touch"][k[0]] || "" : t[0].toUpperCase() + t.slice(1); };
const CROWN_RULES = [["Row", "000111000"], ["Column", "010010010"], ["Region", "110010011"], ["Apart", "222212222"]].map(([t, map]) =>
  `<svg class="crmap" viewBox="0 0 34 34" aria-hidden="true">${[...map].map((v, i) => `<rect class="${["", "is", "un"][v]}" x="${i % 3 * 12}" y="${Math.floor(i / 3) * 12}" width="10" height="10" rx="2.5"/>`).join("")}</svg><small>${t}</small>`);
