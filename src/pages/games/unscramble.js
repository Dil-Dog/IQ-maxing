/* ABOUT THIS FILE
   Unscramble: anagrams. The letters you tap go up into the slots; every word you solve slides onto the rack at the tray's foot, two words
   a line. The rack is one rail; a second comes with the third word, only ever between two words, so nothing moves under a finger.
   Looks: themes/lab/screens/letter-rack.css (slots and rack), word-and-code.css (the letter keys).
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
    stage.innerHTML = `<div class="timerbar"><i id="ut" style="width:100%"></i></div><div class="status" id="us"><b>0 pts</b></div><div class="plate qbox ubox"><div class="say" id="ue" aria-live="polite"></div><div class="lrack"><div class="slots" id="usl" aria-hidden="true"></div><div class="urack"><div class="ucount" id="uw"><b>0</b> solved</div><div class="uset" id="ug" aria-hidden="true"></div></div></div></div><div class="tiles" id="ul"></div><form id="uf" class="row" autocomplete="off"><input class="ans typed" id="ua" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your word"><button class="btn pri" id="un">Enter</button></form><div class="row"><button class="btn" id="ub" aria-label="Delete last letter">⌫</button><button class="btn" id="uh">Hint</button><button class="btn" id="uk">Skip</button></div>`;
    const ul = $("#ul", stage), ua = $("#ua", stage), us = $("#us", stage), ue = $("#ue", stage), combo = makeCombo(us), sl = $("#usl", stage); let from = []; // from[k] = which key the k-th letter came from
    function mark() {
      const tiles = $$("span", ul), used = new Set(), v = ua.value.toLowerCase(), is = (i, ch) => tiles[i] && !used.has(i) && tiles[i].textContent === ch;
      from = [...v].map((ch, k) => { const t = is(from[k], ch) ? from[k] : tiles.findIndex((el, i) => is(i, ch) && !from.slice(k + 1).includes(i)); const u = t < 0 ? tiles.findIndex((el, i) => is(i, ch)) : t; if (u >= 0) used.add(u); return u; });
      tiles.forEach((el, i) => el.classList.toggle("used", used.has(i)));
      $("#un", stage).disabled = v.length < cur.length;
      { if (sl.children.length !== cur.length) { sl.innerHTML = "<i></i>".repeat(cur.length); sl.style.setProperty("--n", cur.length); } [...sl.children].forEach((el, k) => { const ch = v[k] || ""; if (el.textContent !== ch) el.textContent = ch; el.style.transform = ""; el.className = ch ? "f" : k === v.length ? "cur" : ""; }); }
    }
    const ask = () => sayAsk(ue, "Make one word");
    ua.addEventListener("input", e => { if (uSkip) { ua.value = ""; return; } ask(); mark(); if (e.inputType && e.inputType.startsWith("delete")) SFX.p("anagram.back"); else SFX.p("anagram.tile", ua.value.length); });
    const uFocus = () => { if (!matchMedia("(pointer:coarse)").matches) ua.focus({ preventScroll: true }); }; 
    // a tap on a letter in the row puts it back
    sl.onclick = e => { const k = [...sl.children].indexOf(e.target.closest("i")); if (!uSkip && k >= 0 && k < ua.value.length) { SFX.p("anagram.back"); ua.value = ua.value.slice(0, k) + ua.value.slice(k + 1); from.splice(k, 1); ask(); mark(); } uFocus(); };
    ul.onclick = e => { const t = e.target.closest("span"); if (uSkip || !t || t.classList.contains("used")) return; from[ua.value.length] = $$("span", ul).indexOf(t); ua.value += t.textContent; SFX.p("anagram.tile", ua.value.length); ask(); mark(); FX.flyFrom(sl.children[ua.value.length - 1], t, 180); uFocus(); if (ua.value.length === cur.length) $("#uf", stage).requestSubmit(); };
    $("#ub", stage).onclick = () => { if (uSkip) return; ask(); SFX.p("anagram.back"); ua.value = ua.value.slice(0, -1); mark(); uFocus(); };
    $("#uh", stage).onclick = () => {
      if (uSkip) return; ask(); let p = 0; while (p < ua.value.length && ua.value[p].toLowerCase() === cur[p]) p++; // letters already right stay
      if (p >= cur.length - 1) { ua.value = cur.slice(0, p); mark(); uFocus(); return; }
      SFX.p("anagram.hint"); hint++; ua.value = cur.slice(0, p + 1); combo.miss(); mark(); uFocus(); };
    function next() {
      cur = pool[k++ % pool.length]; let sc;
      let tries = 0; do sc = shuffle(cur.split("")).join(""); while ((sc === cur || WORDS.includes(sc) || ALT_WORDS.includes(sc)) && tries++ < 50);
      hint = 0; ul.innerHTML = sc.split("").map(c => `<span role="button">${c}</span>`).join(""); ua.value = ""; from = []; mark(); uFocus();
    }
    // a solved word lands on the rack, the newest last. A full rack of two lines moves up one line; a rack of one line drops its oldest word
    function stack(w, from) {
      const g = $("#ug", stage), max = +getComputedStyle(g).getPropertyValue("--umax") || 1, b = document.createElement("b"), old = [...g.children], was = old.map(x => x.getBoundingClientRect());
      b.innerHTML = [...w].map(c => `<i>${c}</i>`).join(""); g.append(b);
      const urack = g.parentNode, line = x => Math.round((x.offsetTop - g.firstElementChild.offsetTop) / b.offsetHeight);
      if (line(b) && max > 1) urack.classList.add("two");
      if (line(b) >= max) g.replaceChildren(...(max > 1 ? old.filter(x => line(x)) : old.slice(1)), b);
      if (!from) return;
      old.forEach((x, k) => { const r = x.getBoundingClientRect(); if (x.isConnected && (r.left !== was[k].left || r.top !== was[k].top)) FX.a(x, [{ transform: `translate(${was[k].left - r.left}px,${was[k].top - r.top}px)` }, { transform: "none" }], { duration: 200 }); });
      [...b.children].forEach((el, k) => { const r = el.getBoundingClientRect(), f = from[k]; if (f) FX.a(el, [{ transform: `translate(${f.left + f.width / 2 - r.left - r.width / 2}px,${f.top + f.height / 2 - r.top - r.height / 2}px) scale(${f.width / r.width})` }, { transform: "none" }], { duration: 260, delay: k * 15, easing: "cubic-bezier(.4,0,.2,1)", fill: "backwards" }); });
    }
    function uWin(w) {
      SFX.p("anagram.ok", cur.length);
      if (!FX.ok()) { next(); stack(w); return; }
      uSkip = true; [...sl.children].forEach(s => s.classList.add("win"));
      // the letters lock into one block, left to right, then the block leaves for the rack
      const all = [...sl.children], mid = (all.length - 1) / 2, gap = parseFloat(getComputedStyle(sl).columnGap) || 0;
      all.forEach((s, k) => { const x = `translateX(${(mid - k) * gap}px)`; s.style.transform = x; FX.a(s, [{ transform: "none" }, { transform: `${x} translateY(-9px)`, offset: 0.55 }, { transform: x }], { duration: 240, delay: k * 25, fill: "backwards" }); });
      ctx.t(() => { uSkip = false; const from = [...sl.children].map(s => s.getBoundingClientRect()); next(); stack(w, from); }, 280 + cur.length * 40);
    }
    $("#uf", stage).onsubmit = e => {
      e.preventDefault(); if (uSkip) return; const w = ua.value.trim().toLowerCase(); if (!w) return;
      if (sig(w) === sig(cur) && (w === cur || WORDS.includes(w) || ALT_WORDS.includes(w))) { if (hint < 2) got += combo.hit(sl.children[sl.children.length >> 1]); words++; rollCount(us, got, ptsWord(got)); ask(); $("#uw b", stage).textContent = words; uWin(w); }
      else { SFX.p("anagram.no"); combo.miss(); FX.shake(sl); sayVerdict(ue, false, "Not that word"); [...sl.children].forEach(s => s.classList.add("bad")); }
    };
    let uSkip = false, hold = false;
    $("#uk", stage).onclick = () => { if (uSkip) return; SFX.p("anagram.skip"); combo.miss(); sayAsk(ue, "It was"); // the word stands in the slots, then the next letters come
      uSkip = true; const v = ua.value; ua.value = cur; mark();
      [...sl.children].forEach((el, k) => { el.classList.add("skp"); if (v[k] !== cur[k]) { const o = $$("span", ul)[from[k]], r = el.getBoundingClientRect(), q = o && o.getBoundingClientRect(); if (o) FX.a(el, [{ transform: `translate(${q.left - r.left}px,${q.top - r.top}px)` }, { transform: "none" }], { duration: 420, delay: k * 35, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" }); } });
      $("#un", stage).disabled = true;
      hold = !FX.ok(); // with motion off a skip used to take no time, so the clock waits while the word is shown
      ctx.t(() => { uSkip = hold = false; ask(); next(); }, hold ? 800 : 1300 + cur.length * 35); };
    ctx.iv(() => { if (hold) return; left--; roundClock(stage, left, 90); if (left <= 0) ctx.done(got, `${words} word${words === 1 ? "" : "s"} · best streak ${combo.best}`); }, 1000);
    window.IQ_test = { get cur() { return cur; } };
    roundClock(stage, left, 90); ask(); next();
  }
});

