/* ABOUT THIS FILE
   Matrix: the rule, shown after an answer, on the grid itself. A track lies in the gutter under each row (MX_TRACKS). drawRule() runs a light along
   them, first row, second, third, with a tag under each tile that holds the signs of that tile: its shape, count, color or fill, whichever changes along the row.
   So you see the rule hold three times. mxMiss() plays a wrong tile that does not fit; missName() says what was wrong with it.
   ruleWords() says the rule in words, two short lines at most (52 letters), with a full stop when there is a verb in it. Looks: themes/lab/screens/matrix-told.css. Listed by matrix.js.
*/
const RULE_SIGN = {
  // each in its own box of 24
  shape: (v, x) => shape(v, x, 12, 10.4, "currentColor", false).replace(/stroke-width="[^"]*"/g, 'stroke-width="2.4"'),
  count: (v, x) => `<text x="${x}" y="12" dy=".36em" text-anchor="middle">${v}</text>`,
  color: (v, x) => `<rect x="${x - 9.5}" y="2.5" width="19" height="19" rx="5" stroke="#FFF" stroke-width="2.2" fill="${COLORS[v]}"/>`,
  fill: (v, x) => `<circle cx="${x}" cy="12" r="8.6" stroke="currentColor" stroke-width="2.8" fill="${v ? "currentColor" : "none"}"/>`,
};
// at rest: an empty track in the gutter under each of the three rows
const MX_TRACKS = [1, 2, 3].map(r => `<div class="mxtrack" style="grid-area:${r}/1/${r + 1}/4" aria-hidden="true"><i></i></div>`).join("");
// after an answer the light runs along the tracks, row by row, and reaches the last one as the missing tile lands
function drawRule(xm, { grid, rule }) {
  const on = ["shape", "count", "color", "fill"].filter(a => ["latin", "prog", "alt"].includes(rule[a])), E = "cubic-bezier(.2,.8,.2,1)";
  xm.classList.add("told");
  $$(".mxtrack", xm).forEach((way, r) => {
    const at = 60 + r * 130 + (xm.classList.contains("rvl") ? 300 : 0) /* after a miss the right tile is seen first */, line = way.firstElementChild;
    way.classList.add("lit"); if (on.length > 2) way.classList.add(on.length > 3 ? "four" : "three");
    way.insertAdjacentHTML("beforeend", grid[r].map(t => `<b>${on.map(a => `<svg viewBox="0 0 24 24">${RULE_SIGN[a](t[a], 12)}</svg>`).join("")}</b>`).join(""));
    FX.a(line, [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 150, delay: at, easing: "ease-out", fill: "backwards" });
    $$("b", way).forEach((el, k) => FX.a(el, [{ transform: "scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 120, delay: at + k * 40, easing: E, fill: "backwards" }));
    if (r === 2 && !xm.classList.contains("rvl")) FX.a($(".mxbed", xm), [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: at, fill: "backwards" });
  });
}
// a wrong tile: it goes to the empty place, does not fit, tips and drops back to its key; the place, calm again, still asks. then() brings the right one
function mxMiss(xm, key, t, then) {
  if (!FX.ok()) return then();
  const hole = $(".tile.q", xm); hole.classList.add("mxcalm"); const no = document.createElement("div"); no.className = "tile mxno"; no.innerHTML = key.firstElementChild.outerHTML; xm.append(no);
  const a = key.getBoundingClientRect(), b = hole.getBoundingClientRect(), from = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`;
  FX.a(no, [{ transform: from, easing: "cubic-bezier(.3,.8,.4,1)" }, { transform: "translateY(-5px)", offset: .34, easing: "ease-in" }, { transform: "translateY(-1px) rotate(-3deg)", offset: .44 }, { transform: "translateY(-7px) rotate(9deg)", offset: .66, easing: "cubic-bezier(.5,0,.8,.6)" }, { transform: from }], { duration: 500, fill: "forwards" });
  FX.a(key.firstElementChild, [{ opacity: 0 }, { opacity: 0 }], { duration: 490 });
  t(() => { no.remove(); keyDrop(key); then(); }, 490);
}
// what the tile you chose got wrong, for its key, in one line, so its picture keeps its size: "Wrong shape", or both things: "Shape, count" (the wrong tiles never miss more, make() in matrix.js)
function missName(mine, ans) {
  const off = Object.keys(ans).filter(a => mine[a] !== ans[a]), w = off.join(", ");
  return off.length < 2 ? "Wrong " + w : w[0].toUpperCase() + w.slice(1);
}
function ruleWords(rule) {
  const of = kind => Object.keys(rule).filter(a => rule[a] === kind), say = [];
  const and = a => a.length > 2 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a.join(" and ");
  if (of("row").length) say.push("same " + and(of("row")));
  if (of("latin").length) say.push("each " + and(of("latin")) + " once");
  if (of("prog").length) say.push("count steps by one");
  if (of("alt").length) say.push("filled and hollow in turn");
  const line = l => l && l[0].toUpperCase() + l.slice(1) + (/\b(steps?|changes?|mix)\b/.test(l) ? "." : ""), full = line(say.join(", "));
  if (full.length <= 52) return full;
  // too long for two lines: what stays the same, then only the names of what changes (the tags under the tiles show how)
  const mix = and(["shape", "count", "color", "fill"].filter(a => ["latin", "prog", "alt"].includes(rule[a])));
  return line(of("row").length ? `${say[0]}; ${mix} ${mix.includes(" and ") ? "change" : "changes"}` : `rows mix ${mix}`);
}
