/* ABOUT THIS FILE
   Quick Math: a calculating machine with two drums. The upper one shows the sum, the lower one what you type. A right answer turns both on,
   like a counter. Greek: a wax tablet, the solved sums on clay cards. Lab's looks: themes/lab/screens/math-drum.css and math-machine.css.
*/
/* ---------- Quick Math ---------- */
G({
  id: "math", name: "Quick Math", cat: "speed", dir: "hi",
  blurb: "Answer as many arithmetic problems as you can in 60 seconds. Streaks multiply your points, and problems get harder as you go.",
  how: "Just type. A correct answer moves on by itself.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    let got = 0, left = 60, cur, solved = 0, mWait = false;
    const greek = document.documentElement.dataset.skin === "greek", GRIPS = greek ? "" : `<i class="qmgrip"><u></u></i><i class="qmgrip r"><u></u></i>`;
    stage.innerHTML = `<div class="timerbar"><i id="mt" style="width:100%"></i></div><div class="status" id="mst"><b>0 pts</b></div><div class="plate qbox mbox ontray"><div class="say" id="mq" aria-live="polite"></div><div class="sum" id="mp">${GRIPS}</div><div class="ansl"><em>=</em><div class="aslot" id="mv"></div>${GRIPS}</div><div class="mtrail" id="mr" aria-hidden="true"></div></div><input class="ans" id="ma" inputmode="numeric" autocomplete="off" aria-label="Answer"><div class="kform keytray"><div class="kpad" id="mkp"></div><div class="row qmskip"><button class="btn" id="mk">Skip</button></div></div>`;
    const mp = $("#mp", stage), ma = $("#ma", stage), combo = makeCombo($("#mst", stage)), mv = $("#mv", stage), mq = $("#mq", stage); keypad(ma, $("#mkp", stage)); const show = typedInto(ma, v => { if (!mWait) { if (v && lock) lock.remove(); mv.innerHTML = `<u>${v}</u><i class="car"></i>`; } });
    // Lab: a face leaves the answer drum over the top (green: your right answer; red and struck through: a wrong one, which stands a moment longer), the next one is already behind it. Typing takes it away at once
    const turn = (v, cls) => {
      if (!FX.ok()) return; if (lock) lock.remove(); lock = document.createElement("div"); lock.className = "aslot qmface " + cls; lock.innerHTML = `<u>${v}</u>${cls === "no" ? '<i class="qmcut"></i>' : ""}`; mv.parentNode.appendChild(lock);
      const l = lock, off = () => l.remove(), ok = cls === "ok", rest = ok ? .42 : .64, o = { duration: ok ? 290 : 440, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" }; l.animate([{ transform: "none" }, { transform: "none", offset: rest }, { transform: "translateY(-101%)" }], o).finished.then(off, off);
      $$(".qmgrip>u", mv.parentNode).forEach(g => FX.a(g, [{ transform: "none" }, { transform: "none", offset: rest }, { transform: "translateY(-30px)" }], o));
    };
    // Greek, on a low phone: the sum you got right, whole and true, stands in the window for a blink, while the next sum is already up
    let lock; const locked = v => { if (!FX.ok()) return; if (lock) lock.remove(); lock = document.createElement("div"); lock.className = "aslot lock"; lock.textContent = v; mv.parentNode.appendChild(lock); const l = lock, off = () => l.remove(); l.animate([{ transform: "translateY(-6px)", opacity: 1 }, { transform: "none", opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 0 }], { duration: 290 }).finished.then(off, off); };
    // Greek, on a tall phone: the solved sum leaves the window as one green card, drops into the slot at the foot of the panel, sinks with a click and
    // pushes the older ones along; the window lights green for that moment
    const mr = $("#mr", stage), trail = v => {
      const c = document.createElement("i"); c.innerHTML = QMARK.ok + v; mr.prepend(c); if (!mr.offsetHeight) return false;
      while (mr.children.length > 5) mr.lastChild.remove();
      const w = c.offsetWidth + 6; [...mr.children].forEach(el => FX.a(el, el === c ? [{ transform: "translateY(-52px) scale(1.5)", opacity: 0 }, { transform: "translateY(-30px) scale(1.35)", opacity: 1, offset: .25 }, { transform: "translateY(3px)", offset: .75 }, { transform: "none" }] : [{ transform: `translateX(${w}px)` }, { transform: "none" }], { duration: 220 })); FX.a(mr, [{ transform: "none" }, { transform: "none", offset: .7 }, { transform: "translateY(2px)", offset: .8 }, { transform: "none" }], { duration: 260 }); mv.classList.remove("hit"); void mv.offsetWidth; mv.classList.add("hit"); clearTimeout(mv.off); mv.off = setTimeout(() => mv.classList.remove("hit"), 260); return true;
    };
    // the sum stands on one drum of three rings. It turns to the next sum: the old one goes over the top, the new one comes up from below, ring after ring.
    // You can type at once: the turn never holds anything up
    const roll = (...v) => {
      const old = [...mp.children].filter(el => !el.matches(".mpast,.qmgrip")), grips = $$(".qmgrip", mp);
      mp.innerHTML = v.map((x, k) => k === 1 ? `<em>${x}</em>` : `<span>${x}</span>`).join(""); mp.append(...grips); if (!FX.ok() || !old.length) return;
      const t = k => ({ duration: 230, delay: k * 25, easing: "cubic-bezier(.3,.7,.3,1)", fill: "both" });
      grips.forEach(g => FX.a(g.firstChild, [{ transform: "none" }, { transform: "translateY(-30px)" }], t(0)));
      [...mp.children].slice(0, 3).forEach((el, k) => {
        FX.a(el, [{ transform: "translateY(104%)" }, { transform: "none" }], t(k)); if (!old[k]) return;
        const o = old[k]; o.classList.add("mpast"); o.setAttribute("aria-hidden", "true"); o.getAnimations().forEach(x => x.cancel()); mp.append(o); const off = () => o.remove(), a = FX.a(o, [{ transform: "none" }, { transform: "translateY(-104%)" }], t(k)); a && a.finished ? a.finished.then(off, off) : off();
      });
    };
    function make() {
      const L = Math.floor(solved / 4), op = pick(L < 1 ? ["+", "−"] : L < 3 ? ["+", "−", "×"] : ["+", "−", "×", "÷"]);
      const big = 10 + L * 12; let a, b, ans;
      if (op === "+") { a = rnd(2, big); b = rnd(2, big); ans = a + b; }
      if (op === "−") { a = rnd(5, big + 10); b = rnd(1, a); ans = a - b; }
      if (op === "×") { a = rnd(2, 6 + L * 2); b = rnd(2, 12); ans = a * b; }
      if (op === "÷") { b = rnd(2, 6 + L); ans = rnd(2, 12); a = b * ans; }
      cur = { t: `${a} ${op} ${b}`, ans }; if (mq.className !== "say") sayAsk(mq, "Type the answer"); mv.classList.remove("shown"); mp.parentNode.style.setProperty("--m", Math.max(2, `${a}`.length, `${b}`.length)); roll(a, op, b); ma.value = ""; show(); ma.focus();
    }
    ma.oninput = () => {
      if (mWait) return; if (Number(ma.value) === cur.ans && ma.value !== "") { if (!greek) turn(cur.ans, "ok"); else if (!trail(`${cur.t} = ${cur.ans}`)) locked(`${cur.t} = ${cur.ans}`); got += combo.hit(mv); SFX.p("math.ok", combo.n); solved++; $("#mst", stage).innerHTML = `<b>${got} ${ptsWord(got)}</b>`; make(); return; }
      if (ma.value.length >= String(cur.ans).length && !mWait) { SFX.p("math.no"); combo.miss(); mWait = true; ma.readOnly = true;
        mv.className = "aslot shown"; mv.innerHTML = `<b class="mans">${cur.ans}</b>`; /* told, not earned: a green outline, no tick */ const said = ma.value.replace(/\D/g, ""); sayVerdict(mq, false, `You typed ${said}`); // while the struck number stands; once the drum has turned to the answer, the line says the whole sum
        ctx.t(() => { if (mWait) sayVerdict(mq, false, "Not quite", `${cur.t} = ${cur.ans}`); }, 400);
        if (!greek) { turn(said, "no"); FX.a($(".mans", mv), [{ transform: "translateY(110%)" }, { transform: "translateY(110%)", offset: .64 }, { transform: "none" }], { duration: 440, easing: "cubic-bezier(.4,0,.3,1)" }); } else FX.a($(".mans", mv), [{ transform: "translateX(-10px) scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "cubic-bezier(.3,1.3,.5,1)" });
        ctx.t(() => { mWait = false; ma.readOnly = false; make(); }, 750); }
    };
    $("#mk", stage).onclick = () => { if (mWait) return; SFX.p("math.skip"); combo.miss(); make(); };
    ctx.iv(() => { left--; roundClock(stage, left, 60); if (left <= 0) ctx.done(got, `${solved} solved · best streak ${combo.best}`); }, 1000);
    window.IQ_test = { get cur() { return cur; } };
    sayAsk(mq, "Type the answer"); roundClock(stage, left, 60); make();
  }
});

