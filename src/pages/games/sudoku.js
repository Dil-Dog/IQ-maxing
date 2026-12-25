/* ABOUT THIS FILE
   Sudoku.
*/
/* ---------- Sudoku ---------- */
function sdSolve(g, limit, random) {
  const cells = g.slice(), R = new Array(9).fill(0), C = new Array(9).fill(0), X = new Array(9).fill(0);
  const bx = i => Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3);
  for (let i = 0; i < 81; i++) if (cells[i]) { const b = 1 << cells[i]; R[Math.floor(i / 9)] |= b; C[i % 9] |= b; X[bx(i)] |= b; }
  let count = 0, sol = null;
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  (function rec() {
    let best = -1, bm = 0, bc = 10;
    for (let i = 0; i < 81; i++) if (!cells[i]) {
      const m = ~(R[Math.floor(i / 9)] | C[i % 9] | X[bx(i)]) & 0x3FE;
      let k = 0, t = m; while (t) { t &= t - 1; k++; }
      if (k < bc) { bc = k; best = i; bm = m; if (!k) return false; }
    }
    if (best < 0) { count++; if (!sol) sol = cells.slice(); return count >= limit; }
    const r = Math.floor(best / 9), c = best % 9, x = bx(best);
    for (const d of random ? shuffle(digits.slice()) : digits) if (bm & (1 << d)) {
      const b = 1 << d; cells[best] = d; R[r] |= b; C[c] |= b; X[x] |= b;
      if (rec()) return true;
      cells[best] = 0; R[r] &= ~b; C[c] &= ~b; X[x] &= ~b;
    }
    return false;
  })();
  return { count, sol };
}
const SD_CLUES = { easy: 40, medium: 32, hard: 25 }, SD_CACHE = {};
const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 400)))(f);
function sdPrep(m) { if (!SD_CACHE[m]) idle(() => { if (!SD_CACHE[m]) SD_CACHE[m] = genSudoku(SD_CLUES[m]); }); }
function genSudoku(clues) {
  const full = sdSolve(new Array(81).fill(0), 1, true).sol;
  const g = full.slice(); let n = 81;
  for (const i of shuffle([...Array(81).keys()])) {
    if (n <= clues) break;
    const v = g[i]; g[i] = 0;
    if (sdSolve(g, 2).count !== 1) g[i] = v; else n--;
  }
  return { puzzle: g, sol: full };
}
const toolPic = d => `<svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; // a small picture on a tool key
G({
  id: "sudoku", name: "Sudoku", cat: "logic", dir: "lo",
  blurb: "Fill the grid so every row, column and 3×3 box holds 1 to 9 exactly once.",
  how: "Pick a cell, then a number. Use Notes for pencil marks. Each hint adds 30 seconds to your time. Keyboard: arrows, digits, Backspace, N for notes, U to undo.",
  modes: [{ k: "easy", label: "Easy" }, { k: "medium", label: "Medium" }, { k: "hard", label: "Hard" }],
  fmt: fmtTime, statLabel: "Best time",
  mount(stage, ctx) {
    const { puzzle, sol } = SD_CACHE[ctx.mode] || genSudoku(SD_CLUES[ctx.mode]); SD_CACHE[ctx.mode] = null; ctx.t(() => sdPrep(ctx.mode), 1500);
    const val = puzzle.slice(), notes = Array.from({ length: 81 }, () => new Set());
    let sel = puzzle.findIndex(v => !v), noteMode = false, mistakes = 0, hints = 0, lesson = null, paid = -1 /* the square whose hint is paid for and not used yet */, told = new Set() /* squares a hint has filled */, picked = false /* has the player picked a square yet? */, news = "", done = false;
    const start = performance.now();
    stage.innerHTML = `<div class="status" id="ss"></div><div class="sd" id="sg"></div><div class="pad" id="sp"></div>`;
    const sg = $("#sg", stage), sp = $("#sp", stage), ss = $("#ss", stage);
    sp.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join("") + `<div class="tools"><button class="tl" data-n="1" id="nb">${toolPic("M4 20l1-4L16.5 4.500l3 3L8 19z")}<span>Notes</span></button><button class="tl" data-u="1">${toolPic("M9 4L4 9l5 5M4 9h10a5.5 5.5 0 0 1 0 11h-3")}<span>Undo</span></button><button class="tl" data-h="1">${toolPic("M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9V15h-7v-1.1A6 6 0 0 1 12 3z")}<span>Hint<i> +30 s</i></span></button><button class="tl" data-d="0">${toolPic("M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5")}<span>Erase</span></button></div><p class="sdsay" aria-live="polite"></p>`; const say = $(".sdsay", sp);
    let fresh = -1; // the square a number was put into just now
    const hist = [], snap = () => { hist.push({ val: val.slice(), notes: notes.map(s => [...s]), sel }); if (hist.length > 300) hist.shift(); };
    const undo = () => { if (done || !hist.length) return; const h = hist.pop(); h.val.forEach((v, i) => val[i] = v); h.notes.forEach((a, i) => notes[i] = new Set(a)); sel = h.sel; draw(); };
    const secs = () => (performance.now() - start) / 1000 + hints * 30; const end = runClock(stage, ctx, secs); // each hint adds 30 seconds
    let fullPrev = new Set(), justDone = new Set(), boxPrev = null; const boxOf = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3), toFill = val.filter(v => !v).length;
    const peers = i => { const r = Math.floor(i / 9), c = i % 9; return j => Math.floor(j / 9) === r || j % 9 === c || (Math.floor(Math.floor(j / 9) / 3) === Math.floor(r / 3) && Math.floor((j % 9) / 3) === Math.floor(c / 3)); };
    // after a hint the proof stands on the board until the next tap (sudoku-proof.js), its square still open
    function draw(keep) {
      if (!keep) lesson = null; const seen = val, open = lesson && val[lesson.i] !== sol[lesson.i], in_ = (k, i) => show && show.p[k].includes(i);
      const full = new Set(); for (let d = 1; d <= 9; d++) if (seen.filter((v, i) => v === d && sol[i] === d).length === 9) full.add(d);
      justDone = new Set([...full].filter(d => !fullPrev.has(d))); fullPrev = full;
      // a finished 3×3 plate settles into the frame; only one finished by this very move is seen to move
      const flat = new Set([...Array(9).keys()].filter(b => seen.every((v, i) => boxOf(i) !== b || v === sol[i]))), sinks = b => boxPrev && !boxPrev.has(b);
      $$("[data-d]", sp).forEach(b => { b.classList.toggle("full", full.has(+b.dataset.d)); if (+b.dataset.d) { const n = 9 - seen.filter((v, i) => v === +b.dataset.d && v === sol[i]).length; b.dataset.left = n; b.style.setProperty("--left", n); b.setAttribute("aria-label", `${b.dataset.d}, ${n} left`); } });
      const at = flat.size > 8 || sdHides(lesson) ? -1 : sel, isPeer = at >= 0 ? peers(at) : () => false, sv = at >= 0 ? seen[at] : 0; // solved: no cell is picked any more
      const clash = sv && sv !== sol[at] ? seen.map((v, i) => i).filter(i => i !== at && seen[i] === sv && isPeer(i)) : []; // where a wrong number already stands
      // what the board proves: the reason of a hint, or what goes wrong with a number that breaks no rule (sudoku-wrong.js)
      const harm = sv && sv !== sol[at] && !clash.length ? sdWrong(seen, sol, at) : null, show = lesson && { ...lesson, p: sdStage(lesson) } || harm && { p: harm, wait: FX.ok() && fresh === at };
      sg.innerHTML = seen.map((v, i) => {
        const c = i % 9, r = Math.floor(i / 9);
        const cls = ["c", in_("unit", i) ? "un" : "", in_("by", i) ? "by" : "", show && show.p.out.some(o => o[0] === i) ? "out" : "", c === 2 || c === 5 ? "br" : "", r === 2 || r === 5 ? "bb" : "", c % 3 !== 1 && r % 3 !== 1 ? "k" + (r % 3 + c % 3 / 2 + 1) : "", r % 3 === 2 ? "kb" : "", flat.has(boxOf(i)) ? "flat" + (sinks(boxOf(i)) ? " sinks" : "") : "", puzzle[i] ? "given" : v ? "user" : "", flat.size > 8 && !puzzle[i] && !told.has(i) ? "own" : "", i === fresh ? "in" : "", v && v !== sol[i] ? "wrong" : "", flat.size < 9 && v && justDone.has(v) && v === sol[i] ? "cmp" : "", i === at ? "sel" + (v && v === sol[i] ? " set" : "") + (clash.length ? " twin" : "") : (isPeer(i) ? r === Math.floor(at / 9) || c === at % 9 ? "peer rc " : "peer " : "") + (clash.includes(i) ? "clash" : sv && v === sv && sv === sol[at] ? "same" : "")].join(" ");
        const inner = v ? `<b>${v}</b>` : notes[i].size ? `<div class="notes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<span>${notes[i].has(d) ? d : ""}</span>`).join("")}</div>` : "";
        return `<div class="${cls}" data-i="${i}"${flat.size > 8 ? ` style="--bx:${c / 4};--by:${r / 4}"` : flat.has(boxOf(i)) ? ` style="--bx:${c % 3};--by:${r % 3}"` : ""}>${inner}</div>`;
      }).join("");
      boxPrev = flat; sg.classList.toggle("sdone", flat.size > 8); sg.classList.toggle("teach", !!show && !(lesson && lesson.p.one && !lesson.step)); // while it asks about one square, its row, column and box stay shaded
      sg.classList.toggle("sdhits", clash.length > 0); sg.classList.toggle("told", !!show && !show.wait); sg.classList.toggle("sdlit", !!lesson && lesson.step > 0 && !lesson.p.one); sdKey($("[data-h]", sp), open ? "lay" : paid >= 0 && paid === sel && val[sel] !== sol[sel] ? "paid" : ""); // all right: sudoku-solved.css
      const nb = $("#nb", sp); nb.classList.toggle("on", noteMode); nb.setAttribute("aria-pressed", noteMode); sg.classList.toggle("noting", noteMode);
      const left = seen.filter((v, i) => v !== sol[i]).length; // a wrong number still has to be found
      ss.style.setProperty("--qp", 1 - left / toFill); if (!done) ss.innerHTML = `<b>${left} left</b>${mistakes ? `<span class="sdmiss"><i></i>${mistakes}<s> mistake${mistakes === 1 ? "" : "s"}</s></span>` : ""}`;
      const no = sv && sv !== sol[at], say1 = flat.size > 8 ? sdEnd(puzzle.filter((v, i) => !v && !told.has(i)).length) : no ? harm ? harm.say : sdWhy(sv, at, clash) : lesson ? lesson.step < 2 ? lesson.ask : lesson.p.say : news; // the strip under the board speaks only when it has something to say
      say.classList.toggle("bad", !!no); say.classList.toggle("news", !no && !lesson && !!news && flat.size < 9); say.classList.toggle("on", !!say1); say.classList.toggle("wordy", say1.length > 36); say.classList.toggle("wordiest", say1.length > 44); say.textContent = say1; if (lesson && !lesson.free && flat.size < 9 && !/^E/.test(say1) && say1.length < 37) say.insertAdjacentHTML("beforeend", "<em>+30 s</em>"); const i_new = fresh; fresh = -1;
      if (clash.length) sdClash(sg, at, clash, i_new === at);
      if (show) (lesson || show).ms = sdShow(sg, show);
    }
    // a right digit removes itself from the pencil marks in its row, column and box
    const clearNotes = (i, d) => { const p = peers(i); notes.forEach((s, j) => p(j) && s.delete(d)); };
    const locked = i => puzzle[i] || told.has(i) && val[i] === sol[i]; // printed, or laid by a hint: it can't be written over
    function input(d) {
      if (done) return;
      if (sel < 0 || locked(sel)) return;
      if (sdHides(lesson) && d !== sol[sel]) { const l = lesson; l.step = 1; step(l); return; } // the square is not shown yet: a wrong number there is no mistake, the hint only hurries on
      if (noteMode && d) { if (val[sel]) return; snap(); SFX.p("sudoku.note"); notes[sel].has(d) ? notes[sel].delete(d) : notes[sel].add(d); draw(); return; }
      if (!d && !val[sel] && !notes[sel].size) return;
      snap();
      if (d && d !== sol[sel] && val[sel] !== d) mistakes++;
      val[sel] = d; notes[sel].clear(); if (d === sol[sel]) { clearNotes(sel, d); news = sdNews(val, sol, sel) || news; }
      fresh = d ? sel : -1; draw(); sdFx(sel, d); complete();
    }
    // a hint is paid once (30 s). It shows why a number belongs in a square and stops there: the square stays empty and picked, and the player lays the number. A second tap on the key lays it (lay()).
    // at: the picked square; when it has no simple reason the hint goes to the nearest one that has, and the cursor is seen to go there. Away and back again: the reason is shown once more, free
    function hint(at) {
      if (lesson && val[lesson.i] !== sol[lesson.i]) { lay(lesson.i); return; }
      const wrong = val[at] && val[at] !== sol[at]; if (wrong) { snap(); val[at] = 0; }
      const i = sdEasier(val, sol, at), p = sdProof(val, sol, i), far = i !== at ? at : -1; if (far >= 0) p.say = "Easier square: " + (p.one ? `only ${sol[i] === 8 ? "an" : "a"} ${sol[i]} fits here` : p.say[0].toLowerCase() + p.say.slice(1));
      const free = paid === i; if (!free) hints++; paid = i; if (p.hard) Object.assign(p, sdFewest(val, sol, i)); sel = i; picked = true; noteMode = false; lesson = { i, p, free, wait: FX.ok(), step: FX.ok() && !p.hard ? 0 : 2, ask: sdAsk(p, sol[i], far >= 0) };
      if (p.hard) { lay(i); return; } // nothing to show on the board: the number itself
      draw(true); if (far >= 0 && !sdHides(lesson)) sdMove(sg, far, i); SFX.p("sudoku.select"); if (lesson.step < 2) { const l = lesson; ctx.t(() => step(l), SD_ASK); }
    }
    // the hint l goes on to its next step (sudoku-ask.js), unless the player has gone on already
    function step(l) {
      if (lesson !== l || done || l.step > 1) return; l.step++; if (l.step > 1) l.wait = false; draw(true);
      if (l.step < 2) ctx.t(() => step(l), l.ms); else { sdLand(sg, l.i); SFX.p("sudoku.select"); }
    }
    function lay(i) { snap(); told.add(i); val[i] = sol[i]; notes[i].clear(); clearNotes(i, sol[i]); news = sdNews(val, sol, i) || news; if (lesson && !lesson.p.hard) lesson = null; draw(true); sdFx(i, sol[i], true); complete(); }
    const keyOf = d => $(`[data-d="${d}"]`, sp);
    function sdFx(i, d, hint) {
      const cell = sg.children[i]; if (!cell) return; if (!d) { SFX.p("sudoku.erase"); return; }
      if (d !== sol[i]) { SFX.p("sudoku.wrong"); sdCard(keyOf(d), cell, d, false); $$(".clash", sg).forEach(el => FX.ring(el, "var(--type)", 1.5, 560)); return; }
      sdCard(keyOf(d), cell, d, true, hint);
      const r = Math.floor(i / 9), c = i % 9, b0 = Math.floor(r / 3) * 27 + Math.floor(c / 3) * 3;
      const units = [[...Array(9).keys()].map(k => r * 9 + k), [...Array(9).keys()].map(k => k * 9 + c), [...Array(9).keys()].map(k => b0 + Math.floor(k / 3) * 9 + k % 3)];
      const fin = units.filter(u => u.every(j => val[j] === sol[j]));
      const boxed = fin.includes(units[2]) && boxPrev.size < 9; SFX.p(boxed ? "sudoku.box" : fin.length ? "sudoku.unit" : hint ? "sudoku.hint" : "sudoku.place"); if (justDone.size) SFX.p("sudoku.digit");
      if (!FX.ok()) return; const all = val.every((v, j) => v === sol[j]); if (boxed) closed(sg.children[b0], sg.children[b0 + 20], i);
      if (!fin.length && !hint) sdReach(sg, i);
      if (!all) fin.filter(u => u !== units[2]).forEach((u, k) => sweep(sg.children[u[0]], sg.children[u[8]], k));
      if (!all) fin.filter(u => u !== units[2]).forEach((u, k) => u.forEach((j, m) => { if (j !== i && !(boxed && units[2].includes(j))) FX.a(sg.children[j], [{ transform: "none" }, { transform: "translateY(-5px)", offset: .4 }, { transform: "none" }], { duration: 260, delay: k * 90 + 30 + m * 36, easing: "ease-out" }); }));
    }
    // a finished box: green runs cell by cell outward from the number you placed last, each cell dips as it is reached (sdsink, --sd: when), then the box settles, the green fades and a green edge stays round it (sudoku-lock.css)
    function closed(a, b, last) {
      const el = document.createElement("div"), x = a.offsetLeft - 4, y = a.offsetTop - 2; el.className = "sdshut"; el.innerHTML = "<i></i>".repeat(9) + "<s></s>";
      el.style.cssText = `left:${x}px;top:${y}px;width:${b.offsetLeft + b.offsetWidth + 4 - x}px;height:${b.offsetTop + b.offsetHeight + 6 - y}px`;
      const c0 = +a.dataset.i, lr = Math.floor((last - c0) / 9), lc = (last - c0) % 9;
      [...el.children].slice(0, 9).forEach((g, k) => {
        const r = Math.floor(k / 3), c = k % 3, cell = sg.children[c0 + r * 9 + c], t = (Math.abs(r - lr) + Math.abs(c - lc)) * 55 + SD_FLY; cell.style.setProperty("--sd", t + "ms");
        g.style.cssText = `left:${cell.offsetLeft - x}px;top:${cell.offsetTop - y}px;width:${cell.offsetWidth}px;height:${cell.offsetHeight}px`;
        FX.a(g, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .62 }, { opacity: 0 }], { duration: 1150 - t, delay: t, fill: "both", easing: "ease-out" });
      });
      sg.append(el);
      FX.a(el.lastChild, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .65 }, { opacity: 0 }], { duration: 1000, delay: 200 + SD_FLY, fill: "both", easing: "ease-out" });
      ctx.t(() => el.remove(), 1250 + SD_FLY);
    }
    // a finished row or column: a band of light runs over it, from its first cell to its last, and it stays green for a moment
    function sweep(a, b, k) {
      const x = a.offsetLeft, y = a.offsetTop, w = b.offsetLeft + b.offsetWidth - x, h = b.offsetTop + b.offsetHeight - y, down = h > w * 2;
      const el = document.createElement("div"); el.className = "sdsweep" + (down ? " down" : ""); el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; el.innerHTML = "<s></s><i></i>"; sg.append(el);
      FX.a(el.firstChild, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 900, delay: k * 90, fill: "both" });
      const ax = down ? "Y" : "X"; FX.a(el.lastChild, [{ transform: `translate${ax}(-100%)` }, { transform: `translate${ax}(100%)` }], { duration: 420, delay: k * 90, fill: "both", easing: "cubic-bezier(.4,.1,.5,1)" });
      ctx.t(() => el.remove(), 950 + k * 90);
    }
    function complete() {
      if (val.every((v, i) => v === sol[i])) { done = true; const time = end(.5); const wait = sdWait(); ctx.t(() => SFX.p("sudoku.solve"), 120 + wait); say.style.setProperty("--sdw", wait + "ms"); sdTurn(sg, sel, wait); ss.textContent = "Solved!"; ss.className = "status good"; ctx.t(() => ctx.done(time, (mistakes ? `${mistakes} mistake${mistakes === 1 ? "" : "s"}` : "No mistakes") + (hints ? ` · ${hints} hint${hints === 1 ? "" : "s"} (+${hints * 30}s)` : "")), (FX.ok() ? 800 : 500) + wait); }
    }
    sg.onclick = e => { const el = e.target.closest("[data-i]"); if (el) { sel = +el.dataset.i; picked = true; SFX.p("sudoku.select"); draw(); } };
    sp.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.u) { if (hist.length && !done) SFX.p("sudoku.undo"); undo(); return; }
      if (b.dataset.n) { noteMode = !noteMode; draw(); return; }
      if (b.dataset.h) { if (done) return; const empt = val.map((v, i) => v !== sol[i] ? i : -1).filter(i => i >= 0); if (!empt.length) return; hint(sel < 0 || !picked || val[sel] === sol[sel] ? sdTeach(val, sol, empt) : sel); return; }
      input(+b.dataset.d);
    };
    ctx.key(e => {
      if (/^[1-9]$/.test(e.key)) input(+e.key);
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") input(0);
      else if (e.key === "n" || e.key === "N") { noteMode = !noteMode; draw(); }
      else if (e.key === "u" || e.key === "U" || ((e.ctrlKey || e.metaKey) && e.key === "z")) { e.preventDefault(); undo(); }
      else if (e.key.startsWith("Arrow")) { e.preventDefault(); picked = true; if (sel < 0) sel = 0; const r = Math.floor(sel / 9), c = sel % 9; const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; sel = ((r + d[0] + 9) % 9) * 9 + (c + d[1] + 9) % 9; draw(); }
    });
    window.IQ_test = { sol, input, setSel: i => { sel = i; picked = true; } };
    draw();
  }
});
@include pages/games/sudoku-say.js
@include pages/games/sudoku-proof.js
@include pages/games/sudoku-wrong.js
@include pages/games/sudoku-ask.js
@include pages/games/sudoku-show.js
@include pages/games/sudoku-card.js
