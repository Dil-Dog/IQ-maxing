/* ABOUT THIS FILE
   Quick Math.
*/
/* ---------- Quick Math ---------- */
G({
  id: "math", name: "Quick Math", cat: "speed", dir: "hi",
  blurb: "Answer as many arithmetic problems as you can in 60 seconds. Streaks multiply your points, and problems get harder as you go.",
  how: "Just type. A correct answer moves on by itself.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    let got = 0, left = 60, cur, solved = 0, mWait = false;
    stage.innerHTML = `<div class="timerbar"><i id="mt" style="width:100%"></i></div><div class="status" id="mst"><b>0 pts</b></div><div class="prob plate" id="mp"></div><input class="ans" id="ma" inputmode="numeric" autocomplete="off" aria-label="Answer"><div class="kpad" id="mkp"></div><div class="row"><button class="btn" id="mk">Skip</button></div>`;
    const mp = $("#mp", stage), ma = $("#ma", stage), combo = makeCombo($("#mst", stage)); keypad(ma, $("#mkp", stage));
    function make() {
      const L = Math.floor(solved / 4), op = pick(L < 1 ? ["+", "−"] : L < 3 ? ["+", "−", "×"] : ["+", "−", "×", "÷"]);
      const big = 10 + L * 12; let a, b, ans;
      if (op === "+") { a = rnd(2, big); b = rnd(2, big); ans = a + b; }
      if (op === "−") { a = rnd(5, big + 10); b = rnd(1, a); ans = a - b; }
      if (op === "×") { a = rnd(2, 6 + L * 2); b = rnd(2, 12); ans = a * b; }
      if (op === "÷") { b = rnd(2, 6 + L); ans = rnd(2, 12); a = b * ans; }
      cur = { t: `${a} ${op} ${b}`, ans }; mp.textContent = cur.t; FX.a(mp, [{ transform: "translateY(20px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200 }); ma.value = ""; stage.style.setProperty("--d", Math.max(2, String(ans).length)); ma.focus();
    }
    ma.oninput = () => {
      if (mWait) return; if (Number(ma.value) === cur.ans && ma.value !== "") { got += combo.hit(mp); SFX.p("math.ok", combo.n); solved++; $("#mst", stage).innerHTML = `<b>${got} pts</b>`; make(); return; }
      if (ma.value.length >= String(cur.ans).length && !mWait) { ma.classList.remove("flash-bad"); void ma.offsetWidth; ma.classList.add("flash-bad"); SFX.p("math.no"); combo.miss(); mWait = true; ma.readOnly = true;
        mp.innerHTML = `${cur.t} <b class="mans"><i>= </i>${cur.ans}<s>${ma.value.replace(/\D/g, "")}</s></b>`; FX.a($(".mans", mp), [{ transform: "translateX(-10px) scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "cubic-bezier(.3,1.3,.5,1)" });
        ctx.t(() => { mWait = false; ma.readOnly = false; make(); }, 750); }
    };
    $("#mk", stage).onclick = () => { if (mWait) return; SFX.p("math.skip"); combo.miss(); make(); };
    ctx.iv(() => { left--; roundClock(stage, left, 60); if (left <= 0) ctx.done(got, `${solved} solved · best streak ${combo.best}`); }, 1000);
    window.IQ_test = { get cur() { return cur; } };
    roundClock(stage, left, 60); make();
  }
});

