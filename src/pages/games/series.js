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
  if (s.every(x => x) && s.slice(1).every((x, i) => x % s[i] === 0) && same(s.slice(1).map((x, i) => x / s[i]))) out.push(L * (s[1] / s[0]));
  if (s.slice(2).every((x, i) => x === s[i] + s[i + 1])) out.push(L + s[s.length - 2]);
  // two gaps taking turns (+2, +4, +2...), gaps multiplied by the same amount, gaps that each add up the two before (v178)
  if (d1.length >= 3 && d1.every((x, i) => i < 2 || x === d1[i - 2])) out.push(L + d1[d1.length - 2]);
  const q = d1[1] / d1[0]; if (d1.length >= 3 && d1[0] && d1[1] && d1.every((x, i) => !i || x === d1[i - 1] * q)) out.push(L + d1[d1.length - 1] * q);
  if (d1.length >= 3 && d1.every((x, i) => i < 2 || x === d1[i - 1] + d1[i - 2])) out.push(L + d1[d1.length - 1] + d1[d1.length - 2]);
  // every number the same multiple of the one two places before (3, 4, 6, 8, 12) (v178)
  const m2 = s[2] / s[0]; if (s.length >= 5 && m2 > 1 && Number.isFinite(m2) && s.slice(2).every((x, i) => x === s[i] * m2)) out.push(s[s.length - 2] * m2);
  // two sequences taking turns, both adding a fixed amount
  const odd = s.filter((_, i) => i % 2), even = s.filter((_, i) => !(i % 2)), turn = s.length % 2 ? odd : even;
  if (even.length >= 3 && same(df(even)) && (odd.length < 3 || same(df(odd)))) out.push(2 * turn[turn.length - 1] - turn[turn.length - 2]);
  const r = s.slice(1).map((x, i) => x / s[i]); if (s.every(x => x > 0) && same(df(r)) && Number.isInteger(r[0]) && df(r)[0] === 1) out.push(L * (r[r.length - 1] + 1));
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
    /* 4 */ { lv: 1, f: "fib", g: () => { let a = rnd(1, 5), b = rnd(a, 8); const s = [a, b]; while (s.length < 6) s.push(s[s.length - 1] + s[s.length - 2]); return { s, e: "add the last two numbers" }; } },
    /* 5 */ { lv: 1, f: "inter", n: 5, g: () => { const a = rnd(1, 20), d1 = rnd(2, 7), b = rnd(20, 60), d2 = -rnd(1, 5); const s = []; for (let i = 0; i < 6; i++) s.push(i % 2 ? b + d2 * ((i - 1) / 2) : a + d1 * (i / 2)); return { s, e: `two series take turns: +${d1} and −${-d2}` }; } },
    /* 6 */ { lv: 2, f: "mulAdd", g: () => { const m = level >= 9 && Math.random() < 0.5 ? 3 : 2, c = pick([-2, -1, 1, 2, 3]); let x = rnd(2, m === 3 ? 4 : 6); const s = [x]; for (let i = 0; i < 5; i++) { x = x * m + c; s.push(x); } return { s, e: `${m === 2 ? "double" : "triple"} then ${c > 0 ? "add " + c : "subtract " + -c}` }; } },
    /* 7 */ { lv: 2, f: "altop", g: () => { const a = rnd(2, 9), p = rnd(2, 5), q = rnd(2, 3); let x = a; const s = [x]; for (let i = 0; i < 5; i++) { x = i % 2 ? x * q : x + p; s.push(x); } return { s, e: `+${p}, then ×${q}, in turn` }; } },
    /* 8 */ { lv: 2, f: "prime", g: () => { const o = rnd(0, 5), k = rnd(0, 3); return { s: P.slice(o, o + 6).map(x => x + k), e: `prime numbers${k ? " plus " + k : ""}` }; } },
    /* 9 */ { lv: 3, f: "pow", g: () => { const k = rnd(1, 4); return { s: [0, 1, 2, 3, 4, 5].map(i => (i + k) ** 3), e: "cube numbers" }; } },
    /* 10 */ { lv: 3, f: "geoN", g: () => { const a = rnd(1, 5); let x = a; const s = [x]; for (let i = 2; i < 7; i++) { x = x * i; s.push(x); } return { s, e: "multiply by 2, then 3, then 4…" }; } },
    /* 11 */ { lv: 0, f: "geo", g: () => { const r = pick([2, 2, 3]), x = rnd(1, 3) * 5; return { s: [5, 4, 3, 2, 1, 0].map(i => x * r ** i), e: r === 2 ? "halve each time" : "divide by 3 each time" }; } },
    /* 12 */ { lv: 0, f: "zig", g: () => { const p = rnd(3, 9), q = rnd(1, p - 1); let x = rnd(2, 20); const s = [x]; for (let i = 0; i < 5; i++) { x += i % 2 ? -q : p; s.push(x); } return { s, e: `+${p}, then −${q}, in turn` }; } },
    /* 13 */ { lv: 1, f: "gapgeo", g: () => { const r = level >= 6 ? pick([2, 3]) : 2, g0 = rnd(1, 3); let x = rnd(1, 9), d = g0; const s = [x]; for (let i = 0; i < 5; i++) { x += d; s.push(x); d *= r; } return { s, e: `the gap ${r === 2 ? "doubles" : "triples"} each step` }; } },
    /* 14 */ { lv: 1, f: "grow", g: () => { const x0 = rnd(1, 9), st = rnd(1, 2); let x = x0; const s = [x]; for (let i = 0; i < 5; i++) { const k = i + st; x += i % 2 ? -k : k; s.push(x); } return { s: s.map(v => v + 10), e: `+${st}, −${st + 1}, +${st + 2}… and so on` }; } },
    /* 15 */ { lv: 2, f: "inter", n: 7, g: () => { const a = rnd(2, 12), d = rnd(3, 9), b = rnd(1, 3), r = 2; const s = []; for (let i = 0; i < 8; i++) s.push(i % 2 ? b * r ** ((i - 1) / 2) : a + d * (i / 2)); return { s, e: `two series take turns: +${d} and ×2` }; } },
    /* 16 */ { lv: 2, f: "gapsq", g: () => { const k = rnd(1, 2); let x = rnd(1, 10); const s = [x]; for (let i = 0; i < 5; i++) { x += (i + k) ** 2; s.push(x); } return { s, e: `the gaps are squares: ${k * k}, ${(k + 1) ** 2}, ${(k + 2) ** 2}…` }; } },
    /* 17 */ { lv: 2, f: "fib", n: 5, g: () => { const s = [rnd(0, 2), rnd(1, 3), rnd(2, 4)]; while (s.length < 6) s.push(s[s.length - 1] + s[s.length - 2] + s[s.length - 3]); return { s, e: "add the last three numbers" }; } },
    /* 18 */ { lv: 3, f: "gapP", g: () => { const o = rnd(0, 3); let x = rnd(1, 12); const s = [x]; for (let i = 0; i < 5; i++) { x += P[o + i]; s.push(x); } return { s, e: `the gaps are primes: ${P[o]}, ${P[o + 1]}, ${P[o + 2]}…` }; } },
    /* 19 */ { lv: 3, f: "digit", g: () => { let x = rnd(11, 40); const s = [x]; const ds = v => String(v).split("").reduce((a, c) => a + +c, 0); for (let i = 0; i < 5; i++) { x += ds(x); s.push(x); } return { s, e: "add its own digits: 23 + 2 + 3 = 28" }; } },
    /* 20 */ { lv: 3, f: "fib", n: 5, g: () => { const s = [rnd(1, 2), rnd(2, 3)]; while (s.length < 6) s.push(s[s.length - 1] * s[s.length - 2]); return { s, e: "multiply the last two numbers" }; } },
    /* 21 */ { lv: 3, f: "mulAdd", g: () => { let x = rnd(1, 4); const s = [x]; for (let i = 1; i <= 5; i++) { x = x * 2 + i; s.push(x); } return { s, e: "double, then add 1, 2, 3 and so on" }; } },
    /* 22 */ { lv: 1, f: "pow", g: () => { const k = rnd(1, 3); return { s: [0, 1, 2, 3, 4, 5].map(i => (i + k) * (i + k + 1)), e: `number × next: ${k}×${k + 1}, ${k + 1}×${k + 2}, ${k + 2}×${k + 3}…` }; } },
    /* 23 */ { lv: 0, f: "pair", n: 5, g: () => { const a = rnd(1, 20), d = rnd(2, 9); return { s: [0, 0, 1, 1, 2, 2].map(i => a + d * i), e: `each number twice, then +${d}` }; } },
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
    stage.innerHTML = `<div class="status" id="es"></div><div class="plate qbox sebox"><div class="say" id="ee" aria-live="polite"></div><div class="nums" id="eq"></div></div><form id="ef" class="kform" autocomplete="off"><input class="ans" id="ea" inputmode="numeric" aria-label="Next number"><div class="kpad" id="ekp"></div><div class="row"><button class="btn pri">Check</button><button type="button" class="btn" id="eh">Hint</button></div></form>`;
    const eh = $("#eh", stage), go = $("#ef .btn.pri", stage), lamps = roundLamps(stage);
    const fmtR = r => Number.isInteger(r) ? String(r) : String(Math.round(r * 100) / 100);
    // the hop over each pair of numbers; a hint or the answer writes the step on it
const arc = (c, d) => `<svg class="${c}" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
    const HOP = `<em class="hop">${arc("over", "M7 23C25-5 75-5 93 23")}${arc("turn", "M0 3C34 3 66 6 88 23")}<i></i></em>`, OUT = `<em class="hop out">${arc("turn", "M12 23C34 6 66 3 100 3")}</em>`;
    // on a phone the tiles stand in two rows (themes/lab/screens/number-tiles.css): the hop leaves the first row and lands in the second
    const row = () => { const t = [...eq.children], k = Math.ceil(t.length / 2); eq.style.setProperty("--k", 2 * k); t[k - 1].insertAdjacentHTML("afterbegin", OUT); t[k].classList.add("two"); if (t.length % 2) t[k].classList.add("odd"); };
    const step = (a, b, ratio) => ratio && a ? (Math.abs(b) < Math.abs(a) ? "÷" + fmtR(a / b) : "×" + fmtR(b / a)) : (b - a >= 0 ? "+" : "−") + Math.abs(b - a);
    const hops = (s, ratio, last, delay) => { eq.classList.add("steps"); $$(".hop i", eq).forEach((el, k) => { if (k >= s.length - 1) return; el.textContent = step(s[k], s[k + 1], ratio); if (last) el.className = k === s.length - 2 ? last : ""; FX.a(el, [{ transform: "translateY(6px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, delay: k * delay, fill: "backwards" }); }); };
    const ruleLine = e => e[0].toUpperCase() + e.slice(1) + (/…$/.test(e) ? "" : ".");
    function showHint() {
      if (locked || hint >= 3) return; hint++; SFX.p("series.hint", hint);
      const H = SHINT[cur.k] || SHINT[0], s = cur.shown;
      if (hint === 1 && H.show) {
        if (H.show === "split") $$(".n", eq).forEach((el, i) => el.classList.add(i % 2 ? "gb" : "ga"));
        else hops(s, H.show === "ratio", "", 50);
      }
      const say = x => typeof x === "function" ? x(cur) : x, txt = hint === 1 ? say(H.a) : hint === 2 ? say(H.b) : ruleLine(cur.e);
      sayAsk(ee, `<i>Hint ${hint} of 3</i> ${txt}`); FX.a(ee.lastElementChild, [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 220 });
      eh.textContent = hint >= 3 ? "No more hints" : "Another hint"; eh.disabled = hint >= 3; if (!matchMedia("(pointer:coarse)").matches) ea.focus({ preventScroll: true });
    }
    eh.onclick = showHint;

    const es = $("#es", stage), eq = $("#eq", stage), ea = $("#ea", stage), ee = $("#ee", stage); keypad(ea, $("#ekp", stage), { neg: true });
    const show = typedInto(ea, v => { if (locked) return; const q = $(".q", eq); q.classList.toggle("has", !!v); $("u", q).textContent = v || "?"; seriesFit(eq); });
    function next() {
      if (qi >= 12) { ctx.done(right, `${right} of 12 · hinted answers count as half`); return; }
      cur = makeSeries(qi, ctx.mode); locked = false; hint = 0; lamps.at(qi); go.classList.remove("gotit"); ea.value = ""; sayAsk(ee, "What comes next?"); eh.textContent = "Hint"; eh.disabled = false;
      es.innerHTML = `<span class="qw">Question </span>${qi + 1}/12 · <b>${right} correct</b>`; es.className = "status"; stage.style.setProperty("--qp", qi / 12);
      eq.className = "nums"; eq.innerHTML = cur.shown.map((x, i) => `<span class="n">${i ? HOP : ""}<u>${String(x).replace("-", "−")}</u></span>`).join("") + `<span class="n q">${HOP}<u>?</u></span>`; row(); show(); SFX.p("series.deal", cur.shown.length); ea.focus();
    }
    $("#ef", stage).onsubmit = e => {
      e.preventDefault(); if (locked || ea.value.trim() === "") return; locked = true;
      const ok = Number(ea.value.trim()) === cur.ans; if (ok) right += hint ? 0.5 : 1; eh.disabled = true; if (ok) go.classList.add("gotit");
      if (ok) rollCount(es, right, "correct"); sayVerdict(ee, ok, ok ? (hint ? "Correct, half a point" : "Correct") : `Not quite <s>${ea.value.trim().replace("-", "−")}</s>`, ruleLine(cur.e));
      const H = SHINT[cur.k] || SHINT[0], sq = cur.shown.concat(cur.ans), spans = $$(".n", eq), st = FX.ok() ? 200 : 0;
      if (H.show === "split") spans.forEach((el, k) => { el.classList.remove("ga", "gb"); ctx.t(() => { el.classList.add(k % 2 ? "gb" : "ga"); FX.pop($("u", el), 1.1, 220); }, k * st); });
      else { hops(sq, H.show === "ratio", ok ? "fin" : "rvl", st); spans.slice(1, -1).forEach((el, k) => ctx.t(() => FX.pop($("u", el), 1.1, 220), k * st)); }
      const tq = (sq.length - 1) * st, q0 = qi, arcs = $$(".hop", eq);
      // the hops light up one after the other, up to the empty place
      spans.slice(1).forEach((el, k) => ctx.t(() => { arcs.filter(h => h.parentNode === el && !h.matches(".out") || h.matches(".out") && el.matches(".two")).forEach(h => h.classList.add(ok ? "lit" : "led")); }, k * st));
      ctx.t(() => { $(".q u", eq).textContent = String(cur.ans).replace("-", "−"); seriesFit(eq); SFX.p(ok ? "series.ok" : "series.no"); const q = $(".q", eq); q.classList.add(ok ? "ok" : "rvl"); lamps.set(q0, ok); if (ok) { q.insertAdjacentHTML("beforeend", QMARK.ok); floatPts(q, hint ? "+½" : "+1"); } FX.a(q, [{ transform: "perspective(300px) rotateX(90deg)" }, { transform: "none" }], { duration: 340 }); }, tq);
      qi++; ctx.t(next, tq + (ok ? 1300 : 2900));
    };
    window.IQ_test = { get cur() { return cur; } };
    next();
  }
});

// Series hints per rule type: what to show over the numbers, a general strategy, then a sharper nudge. Each fits two lines
const SHINT = [
  { show: "diff", a: "How much does each number change by?", b: "The gap is the same every time. Add it once more." },
  { show: "ratio", a: "They grow fast. Divide each number by the one before.", b: "Multiply by the same amount every time." },
  { show: "diff", a: "The gaps aren't equal, but they follow a pattern.", b: "The gaps go up by the same amount. Find the next gap." },
  { show: "diff", a: "The gaps grow by 2 each time: a sign of squares.", b: "Compare with the squares 1, 4, 9, 16, 25, 36, 49…" },
  { show: null, a: "Combine two neighbours to make the next one.", b: "Add the last two numbers together." },
  { show: "split", a: "Look at every other number. Two groups take turns.", b: c => `Two series take turns. The ${c.shown.length % 2 ? "second" : "first"} group is next.` },
  { show: "ratio", a: c => `Each is about ${c.e.startsWith("triple") ? "triple" : "double"} the last. How far off is it?`, b: c => `${c.e.startsWith("triple") ? "Triple" : "Double"} it, then add or subtract the same amount.` },
  { show: "diff", a: "Two different kinds of step take turns.", b: "One step adds, the next multiplies. Which is next?" },
  { show: null, a: "No equal steps. Think of a famous list of numbers.", b: "Primes: 2, 3, 5, 7, 11, 13, 17… Is a constant added?" },
  { show: "diff", a: "The gaps grow very fast. Think of powers.", b: "Compare with the cubes 1, 8, 27, 64, 125, 216, 343…" },
  { show: "ratio", a: "Divide each number by the one before it.", b: "The multiplier goes up by one each step." },
];
SHINT.push(
  /* 11 */ { show: "ratio", a: "They shrink. Divide each number by the one after it.", b: "Divide by the same amount every time." },
  /* 12 */ { show: "diff", a: "The gaps take turns between two values.", b: "Add one amount, then subtract another. Which is next?" },
  /* 13 */ { show: "diff", a: "How does each gap relate to the gap before it?", b: "Each gap is the last gap times the same amount." },
  /* 14 */ { show: "diff", a: "The gaps switch between plus and minus. See their size.", b: "The step grows by 1 each time and its sign flips." },
  /* 15 */ { show: "split", a: "Look at every other number. Two groups take turns.", b: c => `One adds, the other doubles. The ${c.shown.length % 2 ? "second" : "first"} group is next.` },
  /* 16 */ { show: "diff", a: "Look at the gaps. Do they look familiar?", b: "The gaps are squares: 1, 4, 9, 16, 25, 36…" },
  /* 17 */ { show: null, a: "Combine several earlier numbers to make the next.", b: "Add the last three numbers together." },
  /* 18 */ { show: "diff", a: "The gaps grow unevenly. Think of a famous list.", b: "The gaps are primes: 2, 3, 5, 7, 11, 13, 17…" },
  /* 19 */ { show: "diff", a: "Compare each number's digits with the gap after it.", b: "Each gap is the sum of the digits before it." },
  /* 20 */ { show: "ratio", a: "They explode in size. Combine two neighbours.", b: "Multiply the last two numbers together." },
  /* 21 */ { show: "ratio", a: "Each is about double the last. How far off is it?", b: "Double it, then add an amount that grows by 1." },
  /* 22 */ { show: "diff", a: "The gaps grow by 2. Write each number as a product.", b: "A number times the next: 2 = 1×2, 6 = 2×3, 12 = 3×4…" },
  /* 23 */ { show: "diff", a: "Some numbers repeat. Look at them in pairs.", b: "Each number comes twice, then the same step." },
);
