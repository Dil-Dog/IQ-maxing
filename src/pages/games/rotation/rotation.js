/* ABOUT THIS FILE
   Rotation: mental rotation of shapes. The shape lies on a turntable with a ring of ticks; once you have answered, the table turns
   it to the right option's angle and an arc shows how far that was: green when you had it right.
*/
/* ---------- Rotation (mental rotation) ---------- */
const PDIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const polyNorm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(c => [c[0] - mx, c[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(c => c.join(",")).join(";"); };
const polyRot = cs => cs.map(([x, y]) => [-y, x]);
const polyMir = cs => cs.map(([x, y]) => [-x, y]);
const polyForms = cs => { const o = []; let c = cs; for (let i = 0; i < 4; i++) { o.push(polyNorm(c)); c = polyRot(c); } return o; };
const polyConn = cs => { const k = new Set(cs.map(c => c.join(","))), seen = new Set([cs[0].join(",")]), st = [cs[0]]; while (st.length) { const [x, y] = st.pop(); for (const [dx, dy] of PDIR) { const s = (x + dx) + "," + (y + dy); if (k.has(s) && !seen.has(s)) { seen.add(s); st.push([x + dx, y + dy]); } } } return seen.size === cs.length; };
function polyGen(k) {
  for (;;) {
    const cs = [[0, 0]], has = (x, y) => cs.some(c => c[0] === x && c[1] === y);
    while (cs.length < k) { const [x, y] = pick(cs), [dx, dy] = pick(PDIR); if (!has(x + dx, y + dy)) cs.push([x + dx, y + dy]); }
    const w = Math.max(...cs.map(c => c[0])) - Math.min(...cs.map(c => c[0])), h = Math.max(...cs.map(c => c[1])) - Math.min(...cs.map(c => c[1]));
    if (w > 4 || h > 4) continue; // keep it compact enough to read
    if (polyForms(cs).includes(polyNorm(polyMir(cs)))) continue; // must differ from its mirror image
    return cs;
  }
}
// same size, one square moved: not the shape, and not its mirror image either
function polyNear(cs) {
  const bad = new Set([...polyForms(cs), ...polyForms(polyMir(cs))]);
  for (let t = 0; t < 200; t++) {
    const i = rnd(0, cs.length - 1), rest = cs.filter((_, j) => j !== i); if (!polyConn(rest)) continue;
    const [x, y] = pick(rest), [dx, dy] = pick(PDIR), nx = [x + dx, y + dy];
    if (cs.some(c => c[0] === nx[0] && c[1] === nx[1])) continue;
    const out = [...rest, nx]; if (bad.has(polyNorm(out))) continue;
    if (polyForms(out).includes(polyNorm(polyMir(out)))) continue;
    return out;
  }
  return null;
}
// how many quarter turns leave the shape looking the same (1 = every turn looks different)
const polyTurns = cs => { const f = polyForms(cs); return f.filter(x => x === f[0]).length; };
// the point to turn the shape around so that, once turned by a degrees, what you see sits in the middle of its tile
function polyMid(cs, a) {
  const t = a * Math.PI / 180, C = Math.cos(t), S = Math.sin(t), xs = [], ys = [];
  for (const [x, y] of cs) for (const [p, q] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) { xs.push(p * C - q * S); ys.push(p * S + q * C); }
  // between the middle of its outline and its center of weight: that is where the eye puts the middle
  const mid = v => .72 * (Math.min(...v) + Math.max(...v)) / 2 + .28 * v.reduce((p, q) => p + q, 0) / v.length, mx = mid(xs), my = mid(ys);
  return [mx * C + my * S, my * C - mx * S];
}
@include pages/games/rotation/shape-piece.js
// the biggest block size that keeps the shape inside its circle, however it is turned
// how far it reaches from there to the side and up, turned by a degrees
function polyHalf(cs, a) {
  const t = a * Math.PI / 180, C = Math.cos(t), S = Math.sin(t), [mx, my] = polyMid(cs, a); let w = 0, h = 0;
  for (const [x, y] of cs) for (const [p, q] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) { w = Math.max(w, Math.abs((p - mx) * C - (q - my) * S)); h = Math.max(h, Math.abs((p - mx) * S + (q - my) * C)); }
  return [w, h];
}
const polyScale = cs => { const [cx, cy] = polyMid(cs, 0); let r = 0; for (const [x, y] of cs) for (const [a, b] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) r = Math.max(r, Math.hypot(a - cx, b - cy)); return 54 / r; };
@include pages/games/rotation/odd-squares.js
// how much of its circle the shape on the table fills: its farthest corner just clears the ticks
const TURN_FIT = .92;
const TURN_WAIT = 80, TURN_MS = 520; // ms after a miss: the one slow turn; meanwhile the shape you picked goes to the table
// the turntable's ring: a tick every 5 degrees, longer at 15 and 90. It turns with the shape; the white pointer on top stays
const TURN_RING = [[90, 5.4, "a"], [15, 4, "b"], [5, 2.4, "c"]].map(([st, len, cls], j, all) => `<path class="tk ${cls}" d="${Array.from({ length: 360 / st }, (_, i) => i * st).filter(d => !all.slice(0, j).some(([s]) => d % s === 0)).map(d => { const t = d * Math.PI / 180, S = Math.sin(t), C = -Math.cos(t); return `M${(58 * S).toFixed(2)} ${(58 * C).toFixed(2)}L${((58 - len) * S).toFixed(2)} ${((58 - len) * C).toFixed(2)}`; }).join("")}"/>`).join("");
// how much larger than drawn a shape may get on its key: on a low phone until the key is full
const rotMost = () => innerHeight <= 740 && innerWidth < 700 ? 1.8 : 1.36;
const turntable = shape => `<div class="rtab"><div class="rturn"><svg class="rring" viewBox="-60 -60 120 120" aria-hidden="true">${TURN_RING}</svg>${shape}</div><svg class="rptr" viewBox="-60 -60 120 120" aria-hidden="true"><circle class="arc" r="55.500" pathLength="360" stroke-dasharray="0 360" transform="rotate(-90)"/><path class="ptr" d="M-4.500-60.500H4.500L0-51.500Z"/></svg></div>`;
G({
  id: "rotate", name: "Rotation", cat: "spatial", dir: "hi",
  blurb: "Turn shapes in your head. Find the one that is the same shape rotated, not flipped. Shapes grow and angles get stranger as you level up.",
  how: "Tap the option that matches the shape on the left after turning it. The others are mirror images or slightly different shapes. 60 seconds; three right in a row moves you up a level.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const LV = LVL(); let lvl = 1, peak = lvl, run = 0, miss = 0, got = 0, solved = 0, left = 60, cur, locked = false, paused = false;
    stage.innerHTML = `<div class="timerbar"><i id="rt2" style="width:100%"></i></div><div class="status" id="rs2"></div><div class="rot" id="rw"><div class="rtgt" id="rg" data-ask="Which is the same shape, turned?"></div><div class="ropts" id="ro"></div></div>`;
    const rs2 = $("#rs2", stage), rg = $("#rg", stage), ro = $("#ro", stage), combo = makeCombo(rs2), runLamps = $(".combo>span", stage); // the run's five lamps sit in the table's front edge (turntable.css)
    runLamps.className = "rotrun";
    const stat = () => rs2.innerHTML = `<b>${got} ${ptsWord(got)}</b>`;
    function make() {
      if (combo.n % 5 === 0 && combo.n < 15) [...runLamps.children].forEach(l => l.className = "");
      const k = [5, 6, 7, 7, 8, 9][lvl - 1], step = lvl <= 2 ? 90 : lvl === 3 ? 45 : 15;
      let cs = polyGen(k); while (step === 90 && polyTurns(cs) > 1) cs = polyGen(k); // with only three turns to pick from, each must look different
      const sc = polyScale(cs), mir = polyMir(cs);
      const ang = () => { let a; do a = rnd(1, 360 / step - 1) * step; while (lvl >= 4 && a % 90 === 0); return a; };
      const items = [{ cs, ok: true }];
      const nNear = lvl >= 6 ? 2 : lvl >= 5 ? 1 : 0;
      for (let i = 0; i < nNear; i++) { const nr = polyNear(i ? mir : cs); if (nr && !items.some(o => polyForms(o.cs).includes(polyNorm(nr)))) items.push({ cs: nr, near: true }); }
      while (items.length < 4) items.push({ cs: mir });
      // no two wrong answers may look the same: the same shape never gets the same turn twice
      const seen = new Set(), turn = it => { const n = 360 / polyTurns(it.cs), id = polyNorm(it.cs); let a; do a = ang(); while (seen.has(id + a % n)); seen.add(id + a % n); return a; };
      cur = { cs, sc, opts: shuffle(items).map(it => ({ ...it, a: turn(it) })) };
      cur.ans = cur.opts.findIndex(o => o.ok);
      rg.innerHTML = turntable(polySVG(cs, sc * TURN_FIT)); rg.firstElementChild.append(runLamps);
      ro.innerHTML = cur.opts.map((o, i) => `<button data-i="${i}" aria-label="option ${i + 1}"><div class="spin" style="transform:rotate(${o.a}deg)">${polySVG(o.cs, polyScale(o.cs), o.a, i)}</div></button>`).join("");
      // the four shapes are as large as their keys allow, all by the same amount, so the size tells nothing
      const key = ro.firstElementChild, box = $(".spin", key).offsetWidth / 120, room = cur.opts.map(o => { const [w, h] = polyHalf(o.cs, o.a), u = polyScale(o.cs) * box; return Math.min((key.clientWidth / 2 - 11) / (w * u), (key.clientHeight / 2 - (rotMost() > 1.5 ? 6 : 10)) / (h * u)); });
      ro.style.setProperty("--rk0", box ? Math.max(1, Math.min(rotMost(), ...room)).toFixed(3) : 1);
      locked = false; SFX.p("rotate.deal");
      FX.a($(".rturn>svg:last-child", rg), [{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.9,.3,1.2)" });
      $$(".spin", ro).forEach((el, i) => { const a = cur.opts[i].a; FX.a(el, [{ transform: `rotate(${a - 80}deg) scale(.6)`, opacity: 0 }, { transform: `rotate(${a}deg)`, opacity: 1 }], { duration: 380, delay: i * 50, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); });
    }
    // show the answer: the target turns into the right option's angle, with the angle named; a wrong pick is labelled
    function reveal(i, ok) {
      const a = cur.opts[cur.ans].a, d = a > 180 ? a - 360 : a, table = $(".rturn", rg), arc = $(".arc", rg), good = ro.children[cur.ans];
      const deg = document.createElement("div"); sayVerdict(deg, ok, ok ? "Correct" : "Not quite", `${ok ? "Turned" : "It was turned"} ${Math.abs(d)}°${d === 180 ? "" : d > 0 ? " right" : " left"}${ok ? "" : "."}`); deg.classList.add("rdeg"); rg.appendChild(deg);
      const dur = ok ? 280 : TURN_MS, wait = ok ? 0 : TURN_WAIT;
      $("svg:last-child", table).outerHTML = polySVG(cur.cs, cur.sc * TURN_FIT, d); // lit from above again once it has turned
      table.style.transform = `rotate(${d}deg)`; arc.setAttribute("stroke-dasharray", `${Math.abs(d)} 360`); if (d < 0) arc.setAttribute("transform", "rotate(-90) scale(1 -1)"); arc.classList.add("on"); if (ok) arc.classList.add("won");
      FX.a(table, [{ transform: "rotate(0deg)" }, { transform: `rotate(${d}deg)` }], { duration: dur, delay: wait, easing: "cubic-bezier(.45,0,.2,1)", fill: "backwards" });
      // a right answer: the blocks arrive, turn green, and the pin on the rim drops into its notch and locks the dial
      if (ok) fly(i, dur, () => { table.classList.add("won"); FX.a($(".ptr", rg), [{ transform: "translateY(-5px)" }, { transform: "translateY(2px)", offset: .6 }, { transform: "none" }], { duration: 160 }); FX.a(table, [{ transform: `rotate(${d + 2.5}deg)` }, { transform: `rotate(${d}deg)` }], { duration: 160 }); });
      else {
        good.classList.add("ok");
        answerTab(ro.children[i], cur.opts[i].near ? "Different shape" : "Mirror image", "bad");
        answerTab(good); grow(good, cur.cs, a); grow(ro.children[i], cur.opts[i].cs, cur.opts[i].a); lay(i, d, table);
      }
    }
    // under a name plate a shape is drawn as large as the rest of its key allows. cs at angle a is how it stands there in the end
    function grow(b, cs, a) {
      const sp = $(".spin", b), px = Math.min(sp.offsetWidth, sp.offsetHeight) / 120 * polyScale(cs) * .92, [w, h] = polyHalf(cs, a);
      b.style.setProperty("--rk", Math.max(1, Math.min(rotMost(), (b.clientHeight / 2 - 19) / (h * px), (b.clientWidth / 2 - 12) / (w * px))).toFixed(3));
    }
    // the run's lamps count out loud: when the shape has landed they light one by one, the new one last. The fifth stays lit until the next question, then the row starts again
    function runTick() {
      const n = combo.n; if (n > 15) return; const on = n % 5 || 5, all = [...runLamps.children].slice(0, on), st = FX.ok() ? 60 : 0; all[on - 1].className = "";
      all.forEach((l, k) => ctx.t(() => { if (combo.n === n) l.className = "on tick"; }, (st ? 280 : 0) + k * st));
      if (st) ctx.t(() => SFX.p("rotate.tick", on), 280 + (on - 1) * st);
    }
    // a wrong shape goes to the table too, as large as the right one, and lies over it: then its squares that do not match turn red, the places where they
    // belong are dashed, and a mirror image shows the line of the mirror. d: how far the table turns
    function lay(i, d, table) {
      const o = cur.opts[i], m = oddFit(o.cs, cur.cs, !o.near), all = cur.cs.concat(m.at), s0 = cur.sc * TURN_FIT, mid = polyMid(all, d), [px, py] = polyMid(m.at, d), [rx, ry] = polyMid(cur.cs, d), [w, h] = polyHalf(all, d);
      const s = Math.min(s0, 49 / Math.hypot(w, h)), end = d + 90 * m.turns, own = table.lastElementChild, x = (px - mid[0]) * s, y = (py - mid[1]) * s, put = (x, y, k = 1) => `translate(${x / 1.2}%,${y / 1.2}%) scale(${k})`;
      own.insertAdjacentHTML("afterend", polySVG(m.at, s, d, "m").replace("<svg", '<svg class="rmine"') + `<svg class="rodd" viewBox="-60 -60 120 120" aria-hidden="true">${oddMarks(m, cur.cs, mid, s)}</svg>`);
      const [mine, marks] = [own.nextElementSibling, table.lastElementChild], move = { duration: TURN_MS, delay: TURN_WAIT, easing: "cubic-bezier(.45,0,.2,1)", fill: "backwards" }, then = TURN_WAIT + TURN_MS;
      own.classList.add("under"); own.style.transform = put((rx - mid[0]) * s, (ry - mid[1]) * s, s / s0); mine.style.transform = put(x, y);
      FX.a(own, [{ transform: "none", opacity: 1 }, { transform: own.style.transform, opacity: 1 }], move);
      FX.a(mine, [{ visibility: "hidden" }, { visibility: "hidden" }], { duration: then }); FX.a(marks, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: then + 40, fill: "backwards" });
      const t = d * Math.PI / 180, C = Math.cos(t), S = Math.sin(t);
      FX.a($(".spin", ro.children[i]), [{ opacity: .22 }, { opacity: .22, offset: .8 }, { opacity: 1 }], { duration: then + 60 }); // its key stays pale while the shape is away
      if (FX.ok()) flyer(i, end, s, [x * C - y * S, x * S + y * C], move, "miss").finished.then(e => e.effect.target.remove(), () => 0);
    }
    // a copy of shape i goes from its key to the table: there it stands at angle end, with squares of size s, and (x, y) from the middle
    function flyer(i, end, s, [x, y], move, cls = "") {
      const o = cur.opts[i], k = polyScale(o.cs), key = $(".spin", ro.children[i]), t = $(".rtab", rg).getBoundingClientRect(), b = ro.children[i].getBoundingClientRect(), c = document.createElement("div"), by = ((o.a - end) % 360 + 540) % 360 - 180;
      c.className = "rfly " + cls; c.innerHTML = polySVG(o.cs, k, end, "fly"); c.style.cssText = `left:${t.left + t.width / 2}px;top:${t.top + t.height / 2}px;width:${t.width}px`; rg.parentNode.appendChild(c);
      const at = (x, y, s, a) => `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${a}deg)`;
      return c.animate([{ transform: at(b.left + b.width / 2 - t.left - t.width / 2, b.top + b.height / 2 - t.top - t.height / 2, key.offsetWidth * (parseFloat(ro.style.getPropertyValue("--rk0")) || 1) / t.width, end + by) }, { transform: at(x * t.width / 120, y * t.width / 120, s / k, end) }], { ...move, fill: "both" });
    }
    // a right answer goes to its place: the blocks leave the key and land on the same blocks on the table, which turn green
    function fly(i, dur, land) {
      if (!FX.ok()) return land();
      const fl = flyer(i, cur.opts[i].a, cur.sc * TURN_FIT, [0, 0], { duration: dur, easing: "cubic-bezier(.45,0,.2,1)" }), off = () => { fl.effect.target.remove(); land(); };
      fl.finished.then(off, off);
    }
    function answer(i) {
      if (locked || !cur || i < 0 || i > 3) return; locked = true;
      const b = ro.children[i], ok = i === cur.ans, sp = $(".spin", b);
      if (ok) {
        got += combo.hit(b, lvl); solved++; run++; miss = 0; SFX.p("rotate.ok", lvl); b.classList.add("ok"); runTick();
        reveal(i, true);
        if (run >= 3 && lvl < 6) { lvl++; run = 0; peak = Math.max(peak, lvl); ctx.t(() => SFX.p("rotate.up"), 300); }
        stat(); ctx.t(make, 1050);
      } else {
        combo.miss(); run = 0; miss++; SFX.p("rotate.no"); b.classList.add("no"); keyDrop(b);
        reveal(i, false); paused = true;
        if (miss >= 2 && lvl > 1) { lvl--; miss = 0; }
        stat(); ctx.t(() => { paused = false; make(); }, 2500);
      }
    }
    ro.onclick = e => { const b = e.target.closest("[data-i]"); if (b) answer(+b.dataset.i); };
    ctx.key(e => { if (/^[1-4]$/.test(e.key)) answer(+e.key - 1); });
    ctx.iv(() => { if (paused) return; left--; roundClock(stage, left, 60); if (left <= 0) { ctx.done(got, `${solved} solved · reached level ${peak}`); } }, 1000);
    window.IQ_test = { get cur() { return cur; }, get lvl() { return lvl; }, answer };
    stat(); roundClock(stage, left, 60); make();
  }
});

