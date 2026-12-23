/* ABOUT THIS FILE
   Matrix: the rule, shown after an answer. drawRule() makes room at the right of the grid for a tag on every row: the shape, the number,
   the color bars and the filled or hollow squares that row holds, one sign when they stay the same, three when they change.
   ruleWords() says the same in one line of at most 38 letters. Listed by matrix.js.
*/
const RULE_SIGN = {
  // three places in a 72 by 20 strip; one sign alone stands in the middle
  shape: (v, x) => shape(v, x, 10, 8, "currentColor", false).replace(/stroke-width="[^"]*"/g, 'stroke-width="2.4"'),
  count: (v, x) => `<text x="${x}" y="10" dy=".36em" text-anchor="middle">${v}</text>`,
  color: (v, x, w) => `<rect x="${x - w / 2}" y="4" width="${w}" height="12" rx="3" fill="${COLORS[v]}"/>`,
  fill: (v, x) => `<rect x="${x - 7}" y="3" width="14" height="14" rx="2.5" stroke="currentColor" stroke-width="2.4" fill="${v ? "currentColor" : "none"}"/>`,
};
function drawRule(xm, { grid, rule }) {
  const on = Object.keys(rule).filter(a => rule[a] !== "const");
  if (!on.length) return;
  xm.classList.add("told");
  xm.insertAdjacentHTML("beforeend", grid.map((row, r) => `<div class="mrule${r === 2 ? " here" : ""}" style="grid-row:${r + 1}"><i></i>${on.map(a => {
    const vals = rule[a] === "row" ? [row[0][a]] : row.map(t => t[a]), one = vals.length === 1;
    return `<svg viewBox="0 0 72 20">${vals.map((v, k) => RULE_SIGN[a](v, one ? 36 : 12 + k * 24, one ? 40 : 20)).join("")}</svg>`;
  }).join("")}</div>`).join(""));
  $$(".tile svg", xm).forEach(el => FX.a(el, [{ transform: "scale(1.25)" }, { transform: "none" }], { duration: 240, easing: "ease-out" }));
  // the row you finished lights up first, as its tile lands; then the other two
  $$(".mrule", xm).forEach((el, r) => {
    const o = { duration: 260, delay: r === 2 ? 250 : 500 + r * 160, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" };
    FX.a(el.firstChild, [{ transform: "scaleX(0)" }, { transform: "none" }], o);
    [...el.children].slice(1).forEach(k => FX.a(k, [{ opacity: 0, transform: "translateX(-8px)" }, { opacity: 1, transform: "none" }], { ...o, delay: o.delay + 160 }));
  });
}
function ruleWords(rule) {
  const of = kind => Object.keys(rule).filter(a => rule[a] === kind), say = [];
  const and = a => a.length > 2 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a.join(" and ");
  if (of("row").length) say.push("same " + and(of("row")));
  if (of("latin").length) say.push("each " + and(of("latin")) + " once");
  if (of("prog").length) say.push("count steps by one");
  if (of("alt").length) say.push("filled and hollow in turn");
  const line = l => l && l[0].toUpperCase() + l.slice(1) + ".", full = line(say.join(", "));
  if (full.length <= 38) return full;
  // too long for one line: what changes along a row first, then only its names (the tags on the grid show how)
  if (of("row").length) say.shift();
  const less = line(say.join(", ")); return less.length <= 38 ? less : line("rows mix " + and(["shape", "count", "color", "fill"].filter(a => ["latin", "prog", "alt"].includes(rule[a]))));
}
