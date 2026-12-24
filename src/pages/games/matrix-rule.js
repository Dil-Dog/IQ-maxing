/* ABOUT THIS FILE
   Matrix: the rule, shown after an answer, on the tiles themselves. drawRule() lays a thin green line along the last row, from its first tile to the
   missing one, with a tag on each tile that holds the signs of that tile: its shape, count, color or fill, whichever changes along the row. Nothing in the grid moves.
   ruleWords() says the same in words, two short lines at most (52 letters). Looks: themes/lab/screens/matrix-told.css. Listed by matrix.js.
*/
const RULE_SIGN = {
  // each in its own box of 24
  shape: (v, x) => shape(v, x, 12, 8, "currentColor", false).replace(/stroke-width="[^"]*"/g, 'stroke-width="2.4"'),
  count: (v, x) => `<text x="${x}" y="12" dy=".36em" text-anchor="middle">${v}</text>`,
  color: (v, x) => `<rect x="${x - 7}" y="5" width="14" height="14" rx="3.5" stroke="#FFF" stroke-width="2" fill="${COLORS[v]}"/>`,
  fill: (v, x) => `<circle cx="${x}" cy="12" r="6.5" stroke="currentColor" stroke-width="2.4" fill="${v ? "currentColor" : "none"}"/>`,
};
function drawRule(xm, { grid, rule }) {
  const on = ["shape", "count", "color", "fill"].filter(a => ["latin", "prog", "alt"].includes(rule[a]));
  xm.classList.add("told");
  xm.insertAdjacentHTML("beforeend", `<div class="mxway" aria-hidden="true"><i></i>${grid[2].map(t => `<b>${on.map(a => `<svg viewBox="0 0 24 24">${RULE_SIGN[a](t[a], 12)}</svg>`).join("")}</b>`).join("")}</div>`);
  grid[2].forEach((t, k) => xm.children[6 + k].classList.toggle("mxn3", t.count === 3)); // three shapes fill their tile: they make more room
  // as the tile lands, the line runs along the row and each tag comes up as it passes
  const E = "cubic-bezier(.2,.8,.2,1)", way = $(".mxway", xm);
  $$(".tile:nth-child(n+7) svg", xm).forEach(el => FX.a(el, [{ transform: "translateY(5px) scale(1.12)" }, { transform: "none" }], { duration: 180, delay: 180, easing: E, fill: "backwards" }));
  FX.a($("i", way), [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 170, delay: 200, easing: "ease-out", fill: "backwards" });
  $$("b", way).forEach((el, k) => FX.a(el, [{ transform: "translateY(8px) scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 130, delay: 180 + k * 45, easing: E, fill: "backwards" }));
}
function ruleWords(rule) {
  const of = kind => Object.keys(rule).filter(a => rule[a] === kind), say = [];
  const and = a => a.length > 2 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a.join(" and ");
  if (of("row").length) say.push("same " + and(of("row")));
  if (of("latin").length) say.push("each " + and(of("latin")) + " once");
  if (of("prog").length) say.push("count steps by one");
  if (of("alt").length) say.push("filled and hollow in turn");
  const line = l => l && l[0].toUpperCase() + l.slice(1) + ".", full = line(say.join(", "));
  if (full.length <= 52) return full;
  // too long for two lines: what stays the same, then only the names of what changes (the tags on the tiles show how)
  const mix = and(["shape", "count", "color", "fill"].filter(a => ["latin", "prog", "alt"].includes(rule[a])));
  return line(of("row").length ? `${say[0]}; ${mix} ${mix.includes(" and ") ? "change" : "changes"}` : `rows mix ${mix}`);
}
