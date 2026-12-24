/* ABOUT THIS FILE
   Matrix: the rule, shown after an answer. drawRule() makes room at the right of the grid for a tag that reads the last row, one property under
   the other, standing beside that row (each more property makes it a row taller): its name and the three signs of that row in order, or one sign when the whole row has the same. The last sign, the one the missing tile had to have, is framed.
   ruleWords() says the same in words, two short lines at most (52 letters). Looks: themes/lab/screens/matrix-told.css. Listed by matrix.js.
*/
const RULE_SIGN = {
  // three places in a 72 by 24 strip; one sign alone stands in the middle
  shape: (v, x) => shape(v, x, 12, 8, "currentColor", false).replace(/stroke-width="[^"]*"/g, 'stroke-width="2.4"'),
  count: (v, x) => `<text x="${x}" y="12" dy=".36em" text-anchor="middle">${v}</text>`,
  color: (v, x) => `<rect x="${x - 7}" y="5" width="14" height="14" rx="3.5" stroke="#FFF" stroke-width="2" fill="${COLORS[v]}"/>`,
  fill: (v, x) => `<circle cx="${x}" cy="12" r="6.5" stroke="currentColor" stroke-width="2.4" fill="${v ? "currentColor" : "none"}"/>`,
};
function drawRule(xm, { grid, rule }) {
  const on = Object.keys(rule).filter(a => rule[a] !== "const"), row = grid[2];
  if (!on.length) return;
  xm.classList.add("told");
  xm.insertAdjacentHTML("beforeend", `<div class="mxtold" style="grid-row:${4 - Math.min(3, on.length)}/4">${on.map(a => {
    const one = rule[a] === "row", at = one ? [36] : [12, 36, 60], it = at[at.length - 1];
    return `<div><b>${one ? "Same " + a : a[0].toUpperCase() + a.slice(1)}</b><svg viewBox="0 0 72 24" aria-hidden="true">${at.map((x, k) => `<g class="${x === it ? "it" : ""}">${x === it ? `<rect class="fr" x="${x - 11.25}" y=".75" width="22.5" height="22.5" rx="5"/>` : ""}${RULE_SIGN[a](one ? row[0][a] : row[k][a], x)}</g>`).join("")}</svg></div>`;
  }).join("")}</div>`);
  $$(".tile svg", xm).forEach(el => FX.a(el, [{ transform: "scale(1.25)" }, { transform: "none" }], { duration: 240, easing: "ease-out" }));
  // it opens as the tile lands, then each row counts one, two, and this one
  FX.a($(".mxtold", xm), [{ opacity: 0, transform: "translateX(12px)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: 200, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
  $$(".mxtold svg", xm).forEach((s, r) => [...s.children].forEach((g, k, all) => FX.a(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 360 + r * 60 + (k + 3 - all.length) * 110, fill: "backwards" })));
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
  // too long for two lines: what changes along a row first, then only its names (the column beside the grid shows how)
  if (of("row").length) say.shift();
  const less = line(say.join(", ")); return less.length <= 52 ? less : line("rows mix " + and(["shape", "count", "color", "fill"].filter(a => ["latin", "prog", "alt"].includes(rule[a]))));
}
