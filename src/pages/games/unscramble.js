/* ABOUT THIS FILE
   Unscramble: anagrams.
*/
/* ---------- Unscramble (anagrams) ---------- */
// other real words made from the same letters as a word in the list: typing one of these also counts
const ALT_WORDS = "hater bowel tones onset enlist tinsel inlets ranged gander hatred dearth master tamers prides melon sliver livers ramble hornet foster softer lanced cleats platen finder aligns latent cleric nicest raptor storey impure battle timbre mentors allergy wreathe rested theatre rancho twiner laciest largely regally thicken bolster selves deters donator archon ambler addles larded onager lasing latices prised spired cutlers whereat thereat tandoor bolters odorant gracile flacon incest".split(" ");
const WORDS = "planet garden silver bridge candle forest window market rocket castle pencil butter dragon throne marble mirror jungle saddle puzzle quartz anchor violin carpet orange lemon pirate spider winter summer autumn spring desert island valley harbor engine stream thread cotton velvet copper bronze timber meadow canyon glacier volcano thunder lantern compass captain fortune journey kingdom library monster network picture station theater victory weather balance blanket cabinet chicken crystal diamond eclipse feather gallery harvest insight justice kitchen lobster machine nucleus orchard pattern quarter rainbow shelter tornado uniform vampire whisper airport beneath biscuit cluster dolphin elastic falcon garlic hammer insect jacket kettle ladder magnet napkin oyster parrot rabbit saddle tablet umpire vessel walnut yellow zipper archer branch circle danger empire flight guitar honest invent jigsaw kidney legend mosaic narrow object palace quiver remedy sketch talent unlock vortex wisdom yogurt zenith signal friend listen silent stone notes heart earth night thing below elbow ocean canoe".split(" ");
G({
  id: "anagram", name: "Unscramble", cat: "verbal", dir: "hi",
  blurb: "Rearrange scrambled letters into a word. Type or tap the letters. Streaks multiply your points over 90 seconds.",
  how: "Type the word or tap the letter tiles, then press Enter. Hint reveals the next letter but resets your streak, and a word with more than one hint scores nothing.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const pool = shuffle([...new Set(WORDS)]); let k = 0, got = 0, left = 90, cur, words = 0, hint = 0;
    const sig = w => w.split("").sort().join("");
    stage.innerHTML = `<div class="timerbar"><i id="ut" style="width:100%"></i></div><div class="status" id="us"><b>0 pts</b></div><div class="tiles" id="ul"></div><div class="uslots" id="usl" data-ask="Make one word" aria-hidden="true"></div><form id="uf" class="row" autocomplete="off"><input class="ans uin" id="ua" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your word"><button class="btn pri">Enter</button></form><div class="row"><button class="btn" id="ub" aria-label="Delete last letter">⌫</button><button class="btn" id="uh">Hint</button><button class="btn" id="uk">Skip</button></div><div class="explain" id="ue"></div>`;
    const ul = $("#ul", stage), ua = $("#ua", stage), us = $("#us", stage), ue = $("#ue", stage), combo = makeCombo(us);
    function mark() {
      const tiles = $$("span", ul), used = new Set();
      for (const ch of ua.value.toLowerCase()) { const t = tiles.findIndex((el, i) => !used.has(i) && el.textContent === ch); if (t >= 0) used.add(t); }
      tiles.forEach((el, i) => el.classList.toggle("used", used.has(i)));
      const sl = $("#usl", stage); if (sl && cur) { if (sl.children.length !== cur.length) sl.innerHTML = "<i></i>".repeat(cur.length); const v = ua.value; [...sl.children].forEach((el, k) => { const ch = v[k] || ""; if (el.textContent !== ch) el.textContent = ch; el.className = ch ? "f" : k === v.length ? "cur" : ""; }); }
    }
    ua.addEventListener("input", e => { mark(); if (e.inputType && e.inputType.startsWith("delete")) SFX.p("anagram.back"); else SFX.p("anagram.tile", ua.value.length); });
    const uFocus = () => { if (!matchMedia("(pointer:coarse)").matches) ua.focus({ preventScroll: true }); }; $("#usl", stage).onclick = uFocus;
    ul.onclick = e => { const t = e.target.closest("span"); if (uSkip || !t || t.classList.contains("used")) return; ua.value += t.textContent; SFX.p("anagram.tile", ua.value.length); mark(); uFocus(); if (ua.value.length === cur.length) $("#uf", stage).requestSubmit(); };
    $("#ub", stage).onclick = () => { SFX.p("anagram.back"); ua.value = ua.value.slice(0, -1); mark(); uFocus(); };
    $("#uh", stage).onclick = () => {
      if (uSkip) return; let p = 0; while (p < ua.value.length && ua.value[p].toLowerCase() === cur[p]) p++; // letters already right stay
      if (p >= cur.length - 1) { ua.value = cur.slice(0, p); mark(); uFocus(); return; }
      SFX.p("anagram.hint"); hint++; ua.value = cur.slice(0, p + 1); combo.miss(); mark(); uFocus(); };
    function next() {
      cur = pool[k++ % pool.length]; let sc;
      let tries = 0; do sc = shuffle(cur.split("")).join(""); while ((sc === cur || WORDS.includes(sc) || ALT_WORDS.includes(sc)) && tries++ < 50);
      hint = 0; ul.innerHTML = sc.split("").map(c => `<span role="button">${c}</span>`).join(""); ua.value = ""; mark(); uFocus();
    }
    function uWin() {
      SFX.p("anagram.ok", cur.length);
      if (!FX.ok()) { next(); return; }
      uSkip = true; ul.innerHTML = cur.split("").map(c => `<span class="win">${c}</span>`).join(""); ua.value = "";
      $$("span", ul).forEach((s, k) => FX.a(s, [{ transform: "none" }, { transform: "translateY(-16px)", offset: 0.45 }, { transform: "none" }], { duration: 360, delay: k * 40 }));
      ctx.t(() => { uSkip = false; next(); }, 280 + cur.length * 40);
    }
    $("#uf", stage).onsubmit = e => {
      e.preventDefault(); if (uSkip) return; const w = ua.value.trim().toLowerCase(); if (!w) return;
      if (sig(w) === sig(cur) && (w === cur || WORDS.includes(w) || ALT_WORDS.includes(w))) { if (hint < 2) got += combo.hit(ul); words++; us.innerHTML = `<b>${got} pts</b>`; ue.textContent = ""; uWin(); }
      else { SFX.p("anagram.no"); combo.miss(); FX.shake(ul); ua.classList.remove("flash-bad"); void ua.offsetWidth; ua.classList.add("flash-bad"); }
    };
    let uSkip = false;
    $("#uk", stage).onclick = () => { if (uSkip) return; SFX.p("anagram.skip"); combo.miss(); ue.textContent = `Skipped: ${cur.toUpperCase()}`;
      if (!FX.ok()) { next(); return; }
      uSkip = true; const old = $$("span", ul).map(el => ({ ch: el.textContent, r: el.getBoundingClientRect(), used: false }));
      ul.innerHTML = cur.split("").map(c => `<span class="skp">${c}</span>`).join(""); ua.value = "";
      $$("span", ul).forEach((el, k) => { const o = old.find(x => !x.used && x.ch === el.textContent); const r = el.getBoundingClientRect(); if (o) { o.used = true; FX.a(el, [{ transform: `translate(${o.r.left - r.left}px,${o.r.top - r.top}px)` }, { transform: "none" }], { duration: 520, delay: k * 35, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" }); } });
      ctx.t(() => { uSkip = false; next(); }, 1300 + cur.length * 35); };
    ctx.iv(() => { left--; roundClock(stage, left, 90); if (left <= 0) ctx.done(got, `${words} word${words === 1 ? "" : "s"} · best streak ${combo.best}`); }, 1000);
    window.IQ_test = { get cur() { return cur; } };
    roundClock(stage, left, 90); next();
  }
});

