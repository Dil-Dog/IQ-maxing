/* ABOUT THIS FILE
   Series: what number comes next.
*/
/* ---------- Series (number sequences) ---------- */
// what other common rules would predict next, if they fit the numbers shown
function seriesRivals(s) {
  const out = [], df = a => a.slice(1).map((x, i) => x - a[i]), same = a => a.length >= 2 && a.every(x => x === a[0]);
  const d1 = df(s), d2 = df(d1), d3 = df(d2), L = s[s.length - 1];
  if (same(d1)) out.push(L + d1[0]);
  if (same(d2)) out.push(L + d1[d1.length - 1] + d2[0]);
  if (same(d3)) out.push(L + d1[d1.length - 1] + d2[d2.length - 1] + d3[0]);
  // each one all the earlier ones added (0, 3, 3, 6, 12), or plain doubling from a later number on
  if (s.slice(2).every((x, i) => x === s.slice(0, i + 2).reduce((a, b) => a + b, 0))) out.push(s.reduce((a, b) => a + b, 0));
  if (L && L === 2 * s[s.length - 2] && s[s.length - 2] === 2 * s[s.length - 3]) out.push(2 * L);
  if (s.every(x => x) && s.slice(1).every((x, i) => x % s[i] === 0) && same(s.slice(1).map((x, i) => x / s[i]))) out.push(L * (s[1] / s[0]));
  if (s.slice(2).every((x, i) => x === s[i] + s[i + 1])) out.push(L + s[s.length - 2]);
  // two gaps taking turns (+2, +4, +2...), gaps multiplied by the same amount, gaps that each add up the two before (v178)
  if (d1.length >= 3 && d1.every((x, i) => i < 2 || x === d1[i - 2])) out.push(L + d1[d1.length - 2]);
  const q = d1[1] / d1[0]; if (d1.length >= 3 && d1[0] && d1[1] && d1.every((x, i) => !i || x === d1[i - 1] * q)) out.push(L + d1[d1.length - 1] * q);
  if (d1.length >= 3 && d1.every((x, i) => i < 2 || x === d1[i - 1] + d1[i - 2])) out.push(L + d1[d1.length - 1] + d1[d1.length - 2]);
  // every number the same multiple of the one two places before (3, 4, 6, 8, 12) (v178)
  const m2 = s[2] / s[0]; if (s.length >= 5 && m2 > 1 && Number.isFinite(m2) && s.slice(2).every((x, i) => x === s[i] * m2)) out.push(s[s.length - 2] * m2);
  // gaps repeating in threes: +2, +2, +4, then +2 again (5, 7, 9, 13, 15 gives 17)
  if (d1.length === 4 && d1[3] === d1[0]) out.push(L + d1[1]);
  // two sequences taking turns, both adding a fixed amount
  const odd = s.filter((_, i) => i % 2), even = s.filter((_, i) => !(i % 2)), turn = s.length % 2 ? odd : even;
  if (even.length >= 3 && same(df(even)) && (odd.length < 3 || same(df(odd)))) out.push(2 * turn[turn.length - 1] - turn[turn.length - 2]);
  const r = s.slice(1).map((x, i) => x / s[i]); if (s.every(x => x > 0) && same(df(r)) && Number.isInteger(r[0]) && df(r)[0] === 1) out.push(L * (r[r.length - 1] + 1));
  // two steps at once: times something and then plus something, double and then a growing amount, the last two added and then something (v186)
  const m = d1[1] / d1[0]; if (d1[0] && Number.isInteger(m) && s.slice(1).every((x, i) => x === s[i] * m + s[1] - s[0] * m)) out.push(L * m + s[1] - s[0] * m);
  const e2 = s.slice(1).map((x, i) => x - 2 * s[i]); if (e2.length >= 3 && same(df(e2))) out.push(2 * L + 2 * e2[e2.length - 1] - e2[e2.length - 2]);
  const f2 = s.slice(2).map((x, i) => x - s[i] - s[i + 1]); if (f2.length >= 3 && same(f2)) out.push(L + s[s.length - 2] + f2[0]);
  // adding and multiplying in turn, whichever comes first
  if (s.length >= 5) for (const o of [0, 1]) if (d1[o] === d1[o + 2] && r[1 - o] === r[3 - o] && Number.isInteger(r[1 - o])) out.push((s.length - 1) % 2 === o ? L + d1[o] : L * r[1 - o]);
  if (s.slice(2).every((x, i) => x === s[i] * s[i + 1])) out.push(L * s[s.length - 2]);
  return out;
}
function makeSeries(round, mode) {
  // Easy = tier 0-1 rules, Medium = tier 1-2, Hard = tier 2-3; the higher tier takes over in the second half of the 12 rounds
  const base = { easy: 0, medium: 1, hard: 2 }[mode] ?? 1, late = round >= 6, level = base * 3 + Math.floor(round / 2);
  // each rule: lv = difficulty tier 0..3, f = family (no two in a row), n = min terms shown
  const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  const R = [
    /* 0 */ { lv: 0, f: "arith", g: () => { const a = rnd(1, 40), d = rnd(2, 9 + level) * (Math.random() < 0.3 ? -1 : 1); return { s: [0, 1, 2, 3, 4, 5].map(i => a + d * i + (d < 0 ? 80 : 0)), e: d < 0 ? `subtract ${-d} each time` : `add ${d} each time` }; } },
    /* 1 */ { lv: 0, f: "geo", g: () => { const a = rnd(1, 6), r = rnd(2, 3); return { s: [0, 1, 2, 3, 4, 5].map(i => a * r ** i), e: `multiply by ${r}` }; } },
    /* 2 */ { lv: 0, f: "diff2", g: () => { const a = rnd(1, 9), d = rnd(1, 4), dd = rnd(1, 3); let x = a, s = [x]; for (let i = 0; i < 5; i++) { x += d + dd * i; s.push(x); } return { s, e: `the gap grows by ${dd} each step` }; } },
    /* 3 */ { lv: 1, f: "pow", g: () => { const k = rnd(1, 6), c = rnd(-3, 5); return { s: [0, 1, 2, 3, 4, 5].map(i => (i + k) ** 2 + c), e: `square numbers ${c ? (c > 0 ? "plus " + c : "minus " + -c) : ""}`.trim() }; } },
    /* 4 */ { lv: 1, f: "fib", g: () => { let a = rnd(1, 5), b = rnd(a, 8); const s = [a, b]; while (s.length < 6) s.push(s[s.length - 1] + s[s.length - 2]); return { s, e: "each term is the sum of the two before it" }; } },
    /* 5 */ { lv: 1, f: "inter", n: 5, g: () => { const a = rnd(1, 20), d1 = rnd(2, 7), b = rnd(20, 60), d2 = -rnd(1, 5); const s = []; for (let i = 0; i < 6; i++) s.push(i % 2 ? b + d2 * ((i - 1) / 2) : a + d1 * (i / 2)); return { s, e: `two sequences interleaved: +${d1} and ${d2}` }; } },
    /* 6 */ { lv: 2, f: "mulAdd", g: () => { const m = level >= 9 && Math.random() < 0.5 ? 3 : 2, c = pick([-2, -1, 1, 2, 3]); let x = rnd(2, m === 3 ? 4 : 6); const s = [x]; for (let i = 0; i < 5; i++) { x = x * m + c; s.push(x); } return { s, e: `${m === 2 ? "double" : "triple"} then ${c > 0 ? "add " + c : "subtract " + -c}` }; } },
    /* 7 */ { lv: 2, f: "altop", g: () => { const a = rnd(2, 9), p = rnd(2, 5), q = rnd(2, 3); let x = a; const s = [x]; for (let i = 0; i < 5; i++) { x = i % 2 ? x * q : x + p; s.push(x); } return { s, e: `alternately add ${p} and multiply by ${q}` }; } },
    /* 8 */ { lv: 2, f: "prime", g: () => { const o = rnd(0, 5), k = rnd(0, 3); return { s: P.slice(o, o + 6).map(x => x + k), e: `prime numbers${k ? " plus " + k : ""}` }; } },
    /* 9 */ { lv: 3, f: "pow", g: () => { const k = rnd(1, 4); return { s: [0, 1, 2, 3, 4, 5].map(i => (i + k) ** 3), e: "cube numbers" }; } },
    /* 10 */ { lv: 3, f: "geoN", g: () => { const a = rnd(1, 5); let x = a; const s = [x]; for (let i = 2; i < 7; i++) { x = x * i; s.push(x); } return { s, e: "multiply by 2, then 3, then 4…" }; } },
    /* 11 */ { lv: 0, f: "geo", g: () => { const r = pick([2, 2, 3]), x = rnd(1, 3) * 5; return { s: [5, 4, 3, 2, 1, 0].map(i => x * r ** i), e: r === 2 ? "halve each time" : "divide by 3 each time" }; } },
    /* 12 */ { lv: 0, f: "zig", g: () => { const p = rnd(3, 9), q = rnd(1, p - 1); let x = rnd(2, 20); const s = [x]; for (let i = 0; i < 5; i++) { x += i % 2 ? -q : p; s.push(x); } return { s, e: `alternately add ${p} and subtract ${q}` }; } },
    /* 13 */ { lv: 1, f: "gapgeo", g: () => { const r = level >= 6 ? pick([2, 3]) : 2, g0 = rnd(1, 3); let x = rnd(1, 9), d = g0; const s = [x]; for (let i = 0; i < 5; i++) { x += d; s.push(x); d *= r; } return { s, e: `the gap ${r === 2 ? "doubles" : "triples"} each step` }; } },
    /* 14 */ { lv: 1, f: "grow", g: () => { const x0 = rnd(1, 9), st = rnd(1, 2); let x = x0; const s = [x]; for (let i = 0; i < 5; i++) { const k = i + st; x += i % 2 ? -k : k; s.push(x); } return { s: s.map(v => v + 10), e: `add ${st}, subtract ${st + 1}, add ${st + 2}… the step grows by 1 and the sign flips` }; } },
    /* 15 */ { lv: 2, f: "inter", n: 7, g: () => { const a = rnd(2, 12), d = rnd(3, 9), b = rnd(1, 3), r = 2; const s = []; for (let i = 0; i < 8; i++) s.push(i % 2 ? b * r ** ((i - 1) / 2) : a + d * (i / 2)); return { s, e: `two sequences interleaved: one adds ${d}, the other doubles` }; } },
    /* 16 */ { lv: 2, f: "gapsq", g: () => { const k = rnd(1, 2); let x = rnd(1, 10); const s = [x]; for (let i = 0; i < 5; i++) { x += (i + k) ** 2; s.push(x); } return { s, e: `the gaps are the square numbers ${k * k}, ${(k + 1) ** 2}, ${(k + 2) ** 2}…` }; } },
    /* 17 */ { lv: 2, f: "fib", n: 5, g: () => { const s = [rnd(0, 2), rnd(1, 3), rnd(2, 4)]; while (s.length < 6) s.push(s[s.length - 1] + s[s.length - 2] + s[s.length - 3]); return { s, e: "each term is the sum of the three before it" }; } },
    /* 18 */ { lv: 3, f: "gapP", g: () => { const o = rnd(0, 3); let x = rnd(1, 12); const s = [x]; for (let i = 0; i < 5; i++) { x += P[o + i]; s.push(x); } return { s, e: `the gaps are the prime numbers ${P[o]}, ${P[o + 1]}, ${P[o + 2]}…` }; } },
    /* 19 */ { lv: 3, f: "digit", g: () => { let x = rnd(11, 40); const s = [x]; const ds = v => String(v).split("").reduce((a, c) => a + +c, 0); for (let i = 0; i < 5; i++) { x += ds(x); s.push(x); } return { s, e: "add the sum of its digits to each number, so 23 becomes 23 + 2 + 3 = 28" }; } },
    /* 20 */ { lv: 3, f: "fib", n: 5, g: () => { const s = [rnd(1, 2), rnd(2, 3)]; while (s.length < 6) s.push(s[s.length - 1] * s[s.length - 2]); return { s, e: "each term is the product of the two before it" }; } },
    /* 21 */ { lv: 3, f: "mulAdd", g: () => { let x = rnd(1, 4); const s = [x]; for (let i = 1; i <= 5; i++) { x = x * 2 + i; s.push(x); } return { s, e: "double, then add 1, then 2, then 3, and so on" }; } },
    /* 22 */ { lv: 1, f: "pow", g: () => { const k = rnd(1, 3); return { s: [0, 1, 2, 3, 4, 5].map(i => (i + k) * (i + k + 1)), e: `a number times the next one: ${k}×${k + 1}, ${k + 1}×${k + 2}, ${k + 2}×${k + 3}…` }; } },
    /* 23 */ { lv: 0, f: "pair", n: 5, g: () => { const a = rnd(1, 20), d = rnd(2, 9); return { s: [0, 0, 1, 1, 2, 2].map(i => a + d * i), e: `each number appears twice, then add ${d}` }; } },
  ];
  if (round === 0 || !makeSeries.h) makeSeries.h = [];
  const H = makeSeries.h, last = H[H.length - 1];
  const lastF = last != null ? R[last].f : null;
  // pool: rules of this mode's two tiers, not the family just played, not already used this game
  const ok = (i, strict) => (R[i].lv === base || R[i].lv === base + 1) && R[i].f !== lastF && (!strict || !H.includes(i));
  let pool = R.map((_, i) => i).filter(i => ok(i, true));
  if (!pool.length) pool = R.map((_, i) => i).filter(i => ok(i, false));
  const wt = i => (R[i].lv === base) === !late ? 3 : 1;
  const bag = pool.flatMap(i => Array(wt(i)).fill(i));
  for (let t = 0; ; t++) {
    const gi = t < 40 ? pick(bag) : pick(pool), r = R[gi], g = r.g();
    const show = r.n || (base === 0 || !late ? 5 : 4 + (Math.random() < 0.5 ? 1 : 0));
    const shown = g.s.slice(0, show), ans = g.s[show];
    if (!g.s.every(Number.isInteger) || g.s.some(x => Math.abs(x) > 99999)) continue;
    if (r.f !== "pair" && new Set(shown).size < shown.length - 1) continue;
    if (t < 600 && seriesRivals(shown).some(x => x !== ans)) continue; // a second fair answer: try another one
    H.push(gi);
    return { shown, ans, e: g.e, k: gi };
  }
}
G({
  id: "series", name: "Series", cat: "reasoning", dir: "hi",
  blurb: "Work out the rule behind a number sequence and type the next term. Twelve rounds in Easy, Medium or Hard, rising within each.",
  modes: [{ k: "easy", label: "Easy" }, { k: "medium", label: "Medium" }, { k: "hard", label: "Hard" }],
  how: "Type the next number and press Enter. Stuck? Hint gives up to three clues, from a strategy to the full rule. A hinted answer is worth half a point.",
  fmt: s => s + "/12", statLabel: "Best score",
  mount(stage, ctx) {
    let qi = 0, right = 0, cur, locked = false, hint = 0;
    stage.innerHTML = `<div class="status" id="es"></div><div class="seq" id="eq"></div><div class="gaps" id="eg" aria-live="polite"></div><form id="ef" class="kform" autocomplete="off"><input class="ans" id="ea" inputmode="numeric" aria-label="Next number"><div class="kpad" id="ekp"></div><div class="row"><button class="btn pri">Check</button><button type="button" class="btn" id="eh">Hint</button></div></form><div class="explain shint" id="ee"></div>`;
    const eg = $("#eg", stage), eh = $("#eh", stage);
    const fmtR = r => Number.isInteger(r) ? String(r) : String(Math.round(r * 100) / 100);
    function showHint() {
      if (locked || hint >= 3) return; hint++; SFX.p("series.hint", hint);
      const H = SHINT[cur.k] || SHINT[0], s = cur.shown;
      if (hint === 1 && H.show) {
        if (H.show === "split") { $$("span", eq).forEach((el, i) => el.classList.add(i % 2 ? "gb" : "ga")); eg.innerHTML = ""; }
        else eg.innerHTML = s.slice(1).map((x, i) => `<i>${H.show === "ratio" && s[i] ? "×" + fmtR(x / s[i]) : (x - s[i] >= 0 ? "+" : "−") + Math.abs(x - s[i])}</i>`).join("") + `<i class="q">?</i>`;
        $$("i", eg).forEach((el, k) => FX.a(el, [{ transform: "translateY(-6px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, delay: k * 50, fill: "backwards" }));
      }
      const say = x => typeof x === "function" ? x(cur) : x, txt = hint === 1 ? say(H.a) : hint === 2 ? say(H.b) : `The rule: ${cur.e}.`;
      ee.innerHTML = ""; ee.insertAdjacentHTML("beforeend", `<div class="hl${hint}"><b>Hint ${hint} of 3</b> ${txt}</div>`); FX.a(ee.lastElementChild, [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 220 });
      eh.textContent = hint >= 3 ? "No more hints" : "Another hint"; eh.disabled = hint >= 3; if (!matchMedia("(pointer:coarse)").matches) ea.focus({ preventScroll: true });
    }
    eh.onclick = showHint;

    const es = $("#es", stage), eq = $("#eq", stage), ea = $("#ea", stage), ee = $("#ee", stage); keypad(ea, $("#ekp", stage), { neg: true }); ea.addEventListener("input", () => seriesFitAns(ea));
    function next() {
      if (qi >= 12) { ctx.done(right, `${right} of 12 · hinted answers count as half`); return; }
      cur = makeSeries(qi, ctx.mode); locked = false; hint = 0; ea.value = ""; ee.textContent = ""; eg.innerHTML = ""; eh.textContent = "Hint"; eh.disabled = false;
      es.textContent = `Question ${qi + 1}/12 · ${right} correct`; es.className = "status"; stage.style.setProperty("--qp", qi / 12);
      eq.innerHTML = cur.shown.map(x => `<span>${x}</span>`).join("") + `<span class="q">?</span>`; seriesFit(eq); seriesFitAns(ea); SFX.p("series.deal", cur.shown.length); ea.focus();
    }
    $("#ef", stage).onsubmit = e => {
      e.preventDefault(); if (locked || ea.value.trim() === "") return; locked = true;
      const ok = Number(ea.value.trim()) === cur.ans; if (ok) right += hint ? 0.5 : 1; eh.disabled = true;
      es.textContent = ok ? (hint ? "Correct, half a point" : "Correct") : `The answer was ${cur.ans}`; es.className = "status " + (ok ? "good" : "bad");
      const H = SHINT[cur.k] || SHINT[0], sq = cur.shown.concat(cur.ans), spans = $$("span", eq), st = FX.ok() ? 200 : 0;
      if (H.show === "split") { eg.innerHTML = ""; spans.forEach((el, k) => { el.classList.remove("ga", "gb"); ctx.t(() => { el.classList.add(k % 2 ? "gb" : "ga"); FX.pop(el, 1.1, 220); }, k * st); }); }
      else { eg.innerHTML = sq.slice(1).map((x, k) => `<i class="${k === sq.length - 2 ? "fin " + (ok ? "okf" : "nof") : ""}">${H.show === "ratio" && sq[k] ? "×" + fmtR(x / sq[k]) : (x - sq[k] >= 0 ? "+" : "−") + Math.abs(x - sq[k])}</i>`).join("");
        $$("i", eg).forEach((el, k) => { FX.a(el, [{ transform: "translateY(-8px) scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 240, delay: k * st, fill: "backwards" }); if (spans[k + 1] && k < sq.length - 2) ctx.t(() => FX.pop(spans[k + 1], 1.1, 220), k * st); }); }
      const tq = (sq.length - 1) * st;
      ctx.t(() => { $(".q", eq).textContent = cur.ans; seriesFit(eq); SFX.p(ok ? "series.ok" : "series.no"); const q = $(".q", eq); q.classList.add(ok ? "ok" : "no"); FX.a(q, [{ transform: "perspective(300px) rotateX(90deg)" }, { transform: "none" }], { duration: 340 }); if (ok) FX.ring(q, "#1FAA69"); else ctx.t(() => FX.shake(q), 340); }, tq);
      ee.textContent = "Rule: " + cur.e + ".";
      qi++; ctx.t(next, tq + (ok ? 1300 : 2900));
    };
    window.IQ_test = { get cur() { return cur; } };
    next();
  }
});

// Series hints per rule type: what to show under the numbers, a general strategy, then a sharper nudge
const SHINT = [
  { show: "diff", a: "Look at how much each number changes by. The gaps are shown under the numbers.", b: "The gap is the same every time. Add it to the last number." },
  { show: "ratio", a: "The numbers grow fast, so try dividing each one by the one before it.", b: "Each number is the one before multiplied by the same amount." },
  { show: "diff", a: "Look at the gaps between the numbers. They aren't equal, but they follow a pattern.", b: "The gaps themselves go up by the same amount each step. Work out the next gap first." },
  { show: "diff", a: "The gaps grow by 2 each time. That is a sign of square numbers.", b: "Compare the numbers with the squares 1, 4, 9, 16, 25, 36, 49, 64, 81, 100. Is there a constant difference?" },
  { show: null, a: "Try combining two neighbouring numbers to make the next one.", b: "Add the last two numbers together." },
  { show: "split", a: "Look at every other number. The underlines split the sequence into two groups.", b: c => `Two separate sequences are taking turns. The next number continues the ${c.shown.length % 2 ? "second" : "first"} group.` },
  { show: "ratio", a: c => c.e.startsWith("triple") ? "Each number is roughly triple the one before. Check how far off exact tripling it is." : "Each number is roughly double the one before. Check how far off exact doubling it is.", b: c => `${c.e.startsWith("triple") ? "Triple" : "Double"} the previous number, then add or subtract the same small amount every time.` },
  { show: "diff", a: "The steps alternate between two different kinds of move.", b: "One step adds a fixed amount, the next multiplies. Which kind comes next?" },
  { show: null, a: "None of these numbers follow an equal step. Think about a famous list of special numbers.", b: "Prime numbers: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43. Is a constant added to each?" },
  { show: "diff", a: "The gaps grow very quickly. Think about powers of whole numbers.", b: "Compare with the cubes 1, 8, 27, 64, 125, 216, 343, 512, 729." },
  { show: "ratio", a: "Divide each number by the one before it. The multipliers are shown under the numbers.", b: "The multiplier goes up by one each step. Use the next multiplier on the last number." },
];
SHINT.push(
  /* 11 */ { show: "ratio", a: "The numbers shrink. Try dividing each one by the one after it.", b: "Each number is the one before divided by the same amount." },
  /* 12 */ { show: "diff", a: "Look at the gaps. They take turns between two values.", b: "The steps alternate: add one fixed amount, then subtract another. Which comes next?" },
  /* 13 */ { show: "diff", a: "Look at the gaps between the numbers. How does each gap relate to the one before?", b: "Each gap is the previous gap multiplied by the same amount." },
  /* 14 */ { show: "diff", a: "The gaps switch between plus and minus. Ignore the sign and look at their size.", b: "The size of the step grows by 1 each time, and the direction flips." },
  /* 15 */ { show: "split", a: "Look at every other number. The underlines split the sequence into two groups.", b: c => `One group adds a fixed amount, the other doubles. The next number continues the ${c.shown.length % 2 ? "second" : "first"} group.` },
  /* 16 */ { show: "diff", a: "Look at the gaps between the numbers. Do they look familiar?", b: "The gaps are square numbers: 1, 4, 9, 16, 25, 36. Find the next square gap." },
  /* 17 */ { show: null, a: "Try combining several earlier numbers to make the next one.", b: "Add the last three numbers together." },
  /* 18 */ { show: "diff", a: "The gaps aren't equal and don't grow evenly. Think about a famous list of special numbers.", b: "The gaps are prime numbers: 2, 3, 5, 7, 11, 13, 17, 19. What is the next prime gap?" },
  /* 19 */ { show: "diff", a: "The gaps jump around. Look at the digits of each number and compare with the gap that follows.", b: "Each gap equals the sum of the digits of the number before it." },
  /* 20 */ { show: "ratio", a: "The numbers explode in size. Try combining the two numbers before each one.", b: "Multiply the last two numbers together." },
  /* 21 */ { show: "ratio", a: "Each number is roughly double the one before. Check how far off exact doubling it is.", b: "Double the previous number, then add an amount that grows by 1 each step." },
  /* 22 */ { show: "diff", a: "The gaps grow by 2 each time. Try writing each number as a product.", b: "Each number is a whole number times the next one: 2 = 1×2, 6 = 2×3, 12 = 3×4…" },
  /* 23 */ { show: "diff", a: "Some numbers repeat. Look at them in pairs.", b: "Each number is written twice, then the sequence moves on by the same step." },
);
