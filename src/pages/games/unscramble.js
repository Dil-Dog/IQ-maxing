/* ABOUT THIS FILE
   Unscramble: anagrams. Heavy letters lie loose on a bench; the ones you tap go up, lit, into the sockets of a big sign. A right word lights the whole
   sign green, then goes up on the wall as a small sign of its own, and the room gets a little brighter. After a wrong word the letters drop back to the bench. A letter Hint gave you is an outline, a word you skipped is white with a green edge.
   Its parts: sign-letters.js (cuts each letter to its place), sign-fall.js (the way down after a wrong word). Looks: themes/lab/screens/sign.css, Greek: themes/greek/play-architrave.css.
*/
/* ---------- Unscramble (anagrams) ---------- */
// other real words made from the same letters as a word in the list: typing one of these also counts
const ALT_WORDS = "hater bowel tones onset enlist tinsel inlets ranged gander hatred dearth master tamers prides melon sliver livers ramble hornet foster softer lanced cleats platen finder aligns latent cleric nicest raptor storey impure battle timbre mentors allergy wreathe rested theatre rancho twiner laciest largely regally thicken bolster selves deters donator archon ambler addles larded onager lasing latices prised spired cutlers whereat thereat tandoor bolters odorant gracile flacon incest".split(" ");
const WORDS = "planet garden silver bridge candle forest window market rocket castle pencil butter dragon throne marble mirror jungle saddle puzzle quartz anchor violin carpet orange lemon pirate spider winter summer autumn spring desert island valley harbor engine stream thread cotton velvet copper bronze timber meadow canyon glacier volcano thunder lantern compass captain fortune journey kingdom library monster network picture station theater victory weather balance blanket cabinet chicken crystal diamond eclipse feather gallery harvest insight justice kitchen lobster machine nucleus orchard pattern quarter rainbow shelter tornado uniform vampire whisper airport beneath biscuit cluster dolphin elastic falcon garlic hammer insect jacket kettle ladder magnet napkin oyster parrot rabbit saddle tablet umpire vessel walnut yellow zipper archer branch circle danger empire flight guitar honest invent jigsaw kidney legend mosaic narrow object palace quiver remedy sketch talent unlock vortex wisdom yogurt zenith signal friend listen silent stone notes heart earth night thing below elbow ocean canoe".split(" ");
@include pages/games/sign-letters.js
@include pages/games/sign-fall.js
G({
  id: "anagram", name: "Unscramble", cat: "verbal", dir: "hi",
  room: () => document.documentElement.dataset.skin !== "greek", // in Lab the page is dark while you play: the sign hangs on it
  blurb: "Rearrange scrambled letters into a word. Type or tap the letters. Streaks multiply your points over 90 seconds.",
  how: "Type the word or tap the letter tiles, then press Enter. Hint reveals the next letter but resets your streak, and a word with more than one hint scores nothing.",
  fmt: s => s + " pts", statLabel: "Best score",
  mount(stage, ctx) {
    const pool = shuffle([...new Set(WORDS)]); let k = 0, got = 0, left = 90, cur, sc = "", words = 0, hint = 0, told = -1, missed = "", hung = 0; // hung = how many words went up on the wall, told = the place whose letter Hint gave away, missed = the wrong word that just came down
    const sig = w => w.split("").sort().join("");
    stage.innerHTML = `<div class="timerbar"><i id="ut" style="width:100%"></i></div><div class="status" id="us"><b>0 pts</b></div><div class="sign first" id="sg"><div class="sign-wall"><i class="sign-glow" aria-hidden="true"></i><div class="say" id="ue" aria-live="polite"></div><div class="sign-done" id="ug" aria-hidden="true">${"<b class='sign-free next'></b>" + "<b class='sign-free'></b>".repeat(3)}</div><div class="sign-frame" id="usl" aria-hidden="true"></div></div><div class="sign-bench"><div class="sign-loose" id="ul"></div><form id="uf" class="sign-keys" autocomplete="off"><input class="ans typed" id="ua" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your word"><button type="button" class="btn" id="ub" aria-label="Delete last letter"><svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg></button><button type="button" class="btn" id="uh">Hint</button><button type="button" class="btn" id="uk">Skip</button><button class="btn pri" id="un">Enter</button></form></div></div>`;
    const sg = $("#sg", stage), ul = $("#ul", stage), ua = $("#ua", stage), us = $("#us", stage), ue = $("#ue", stage), combo = makeCombo(us), sl = $("#usl", stage); let from = []; // from[k] = which loose letter the k-th letter came from
    const is = s => sg.dataset.is = s; // "" while you build, then "win", "bad" or "skip": the light of the whole sign
    // the loose letters: greedy match of what is typed to the letters on the bench
    function mark() {
      forget();
      const loose = [...ul.children], used = new Set(), v = ua.value.toLowerCase(), fits = (i, ch) => sc[i] === ch && !used.has(i);
      from = [...v].map((ch, k) => { const t = fits(from[k], ch) ? from[k] : loose.findIndex((el, i) => fits(i, ch) && !from.slice(k + 1).includes(i)); const u = t < 0 ? loose.findIndex((el, i) => fits(i, ch)) : t; if (u >= 0) used.add(u); return u; });
      loose.forEach((el, i) => el.classList.toggle("used", used.has(i)));
      $("#un", stage).disabled = v.length < cur.length; is("");
      if (sl.children.length !== cur.length) { sl.innerHTML = "<i></i>".repeat(cur.length); sg.style.setProperty("--n", cur.length); }
      sg.style.setProperty("--lit", Math.min(1, v.length / cur.length)); sg.style.setProperty("--on", v ? 1 : 0);
      const size = parseFloat(getComputedStyle(sl).fontSize), room = sl.firstElementChild.clientWidth - 11;
      [...sl.children].forEach((el, k) => { const ch = v[k] || ""; if (el._c !== ch || el._z !== size + room) { el._c = ch; el._z = size + room; el.innerHTML = ch ? signLetter(ch, size, room) : ""; } el.className = ch ? "up" + (k === told && ch === cur[k] ? " told" : "") : k === v.length ? "now" : ""; });
    }
    const lay = () => { ul.innerHTML = signBench(ul, [...sc]); mark(); };
    const ask = () => { const was = ue.classList.contains("no"); sayAsk(ue, "Make one word"); if (was) FX.a(ue.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); };
    // a letter goes up from the bench to its place
    const rise = (k, o = {}) => { const el = sl.children[k] && sl.children[k].firstElementChild, key = ul.children[from[k]]; if (!el || !key || !FX.ok()) return;
      const a = key.getBoundingClientRect(), b = sl.children[k].getBoundingClientRect(), x = parseFloat(el.style.getPropertyValue("--x")) || 1, s = parseFloat(getComputedStyle(ul).getPropertyValue("--l")) / parseFloat(getComputedStyle(sl).fontSize);
      FX.a(el, [{ transform: `translate(${(a.left + a.width / 2 - b.left - b.width / 2) / x}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${s})` }, { transform: "none" }], Object.assign({ duration: 170, easing: "cubic-bezier(.3,.9,.4,1)" }, o)); };
    // a wrong word: its letters come off the sign one after the other, still red, cool down as they fall and land each in its own place on the bench (what Hint gave you stays up). Nothing waits for it: a letter you tap or
    // type meanwhile starts the next try, and a letter you take off yourself keeps the rest standing
    // a light that goes out slowly: green while the word lands on the wall as a small sign, red while the letters fall
    const afterglow = (cls, ms) => { const g = $(".sign-glow", sg), l = g.cloneNode(); l.classList.add(cls); g.after(l); FX.a(l, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in-out" }); ctx.t(() => l.remove(), ms); };
    let coming = null; // the falling copies, made while the word still stands red, so the fall starts without a hitch even on a slow phone
    const keep = () => told >= 0 && ua.value.toLowerCase().startsWith(cur.slice(0, told + 1)) ? told + 1 : 0;
    const ready = () => {
      if (!FX.ok()) return; const n = keep(), at = [...sl.children].map(el => el.getBoundingClientRect()), s = parseFloat(getComputedStyle(sl).fontSize) / parseFloat(getComputedStyle(ul).getPropertyValue("--l"));
      const jobs = from.slice(n).map((i, k) => { const key = ul.children[i], a = at[k + n]; if (!key || !a) return null; const b = key.getBoundingClientRect(), l = key.firstElementChild.cloneNode(true);
        return { key, l, a, b, x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, sx: Math.min(s, (a.width - 2) / key.firstElementChild.getBoundingClientRect().width), s }; }).filter(Boolean);
      coming = signFall(jobs); coming.forEach(({ key, l, wait, frames }) => { key.classList.add("land"); l.className = "hot soon"; l.style.setProperty("--hot", wait + "ms"); const { offset, ...pose } = frames[0]; Object.assign(l.style, pose); key.append(l); }); // its print lies on the bench until it is there
    };
    const forget = () => { if (coming) coming.forEach(({ key, l }) => { l.remove(); key.classList.remove("land"); }); coming = null; };
    const clear = () => {
      const n = keep(), fall = coming || []; coming = null; if (FX.ok()) { afterglow("lost", SIGN_COOL); sg.classList.add("cool"); ctx.t(() => sg.classList.remove("cool"), SIGN_COOL); } missed = ua.value; ua.value = missed.slice(0, n); fall.forEach(j => j.l.classList.remove("soon")); mark();
      fall.forEach(({ key, l, wait, frames }) => { l.style.translate = l.style.scale = l.style.rotate = ""; ctx.t(() => landed(key, l), wait + SIGN_FALL); FX.a(l, frames, { duration: SIGN_FALL, easing: "linear", delay: wait, fill: "backwards" }); });
    };
    // the last letter is down: the verdict goes with it, unless a new try has its own to say
    const landed = (key, l) => { l.remove(); if (!$(".hot", key)) key.classList.remove("land"); if (!$(".hot", ul) && sg.dataset.is === "" && ue.classList.contains("no")) ask(); };
    // first the whole stage stands bright red, then its letters come off, still red (Greek: the bronze letters work loose on their pins first)
    const drop = () => { const w = ua.value, still = () => sg.dataset.is === "bad" && ua.value === w, loose = k => [0, 5, -4, 9].map(r => ({ rotate: (k % 2 ? r : -r) + "deg" }));
      if (FX.ok() && document.documentElement.dataset.skin === "greek") ctx.t(() => { if (still()) $$("b", sl).forEach((el, k) => FX.a(el, loose(k), { duration: 80, easing: "linear" })); }, SIGN_RED - 80);
      ctx.t(() => { if (!still()) return; clear(); if (!FX.ok()) ctx.t(() => { if (sg.dataset.is === "") ask(); }, 500); }, FX.ok() ? SIGN_RED : 700); };
    ua.addEventListener("input", e => { if (uSkip) { ua.value = ""; return; } if (sg.dataset.is === "bad" && e.data && ua.value.length > cur.length) { ua.value = ua.value.slice(0, cur.length); clear(); ua.value += e.data; } ask(); mark(); if (e.inputType && e.inputType.startsWith("delete")) SFX.p("anagram.back"); else SFX.p("anagram.tile", ua.value.length); });
    const uFocus = () => { if (!matchMedia("(pointer:coarse)").matches) ua.focus({ preventScroll: true }); }; 
    // a tap on a letter on the sign takes it down again
    sl.onclick = e => { const k = [...sl.children].indexOf(e.target.closest("i")); if (!uSkip && k >= 0 && k < ua.value.length) { SFX.p("anagram.back"); ua.value = ua.value.slice(0, k) + ua.value.slice(k + 1); from.splice(k, 1); ask(); mark(); } uFocus(); };
    ul.onclick = e => { const t = e.target.closest("button"); if (uSkip || !t) return; if (sg.dataset.is === "bad") { clear(); if (t.classList.contains("used")) return; } $$(".hot", t).forEach(l => landed(t, l)); if (t.classList.contains("used") || ua.value.length >= cur.length) return; const i = [...ul.children].indexOf(t); from[ua.value.length] = i; ua.value += sc[i]; SFX.p("anagram.tile", ua.value.length); ask(); mark(); rise(ua.value.length - 1); uFocus(); if (ua.value.length === cur.length) $("#uf", stage).requestSubmit(); };
    $("#ub", stage).onclick = () => { if (uSkip) return; ask(); SFX.p("anagram.back"); ua.value = ua.value.slice(0, -1); mark(); uFocus(); };
    $("#uh", stage).onclick = () => {
      if (uSkip) return; ask(); if (missed && ua.value.length <= told + 1) ua.value = missed; let p = 0; while (p < ua.value.length && ua.value[p].toLowerCase() === cur[p]) p++; // letters already right stay
      if (p >= cur.length - 1) { ua.value = cur.slice(0, p); mark(); uFocus(); return; }
      SFX.p("anagram.hint"); hint++; told = p; ua.value = cur.slice(0, p + 1); combo.miss(); mark(); rise(p); uFocus(); };
    function next() {
      cur = pool[k++ % pool.length];
      let tries = 0; do sc = shuffle(cur.split("")).join(""); while ((sc === cur || WORDS.includes(sc) || ALT_WORDS.includes(sc)) && tries++ < 50);
      hint = 0; told = -1; missed = ""; sg.dataset.n = cur.length; ua.value = ""; from = []; lay(); uFocus();
      [...ul.children].forEach((el, k) => FX.a(el, [{ transform: "translateY(-16px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 150, delay: k * 14, fill: "backwards" })); // a tap counts from the first moment
    }
    // a solved word goes up on the wall as a small sign, in a place of its own; when every place is taken the newest replaces the oldest
    function stack(w, r) {
      const g = $("#ug", stage), most = matchMedia("(max-height:760px),(min-width:700px)").matches ? 2 : 4, b = document.createElement("b"), old = g.children[hung++ % most]; b.textContent = w; old.replaceWith(b); const free = g.children[hung % most]; if (free.classList.contains("sign-free")) free.classList.add("next");
      sg.style.setProperty("--hung", Math.min(1, 0.25 + hung * 0.09).toFixed(2));
      if (sg.classList.contains("first")) { // the first word: the sign comes down from the middle of the wall and makes room for it
        const y = sl.offsetTop, wall = sl.parentNode, h = parseFloat(getComputedStyle(wall, "::before").height); sg.classList.remove("first"); const up = sl.offsetTop - y, o = { duration: 240, easing: "cubic-bezier(.3,.7,.3,1)" };
        if (r && up) { FX.a(sl, [{ transform: `translateY(${-up}px)` }, { transform: "none" }], o); FX.a(wall, [{ transform: `scaleY(${h / (h - up)})`, transformOrigin: "50% 100%" }, { transform: "none", transformOrigin: "50% 100%" }], { ...o, pseudoElement: "::before" }); }
      }
      if (!r) return; const q = b.getBoundingClientRect();
      FX.a(b, [{ transform: `translate(${r.left + r.width / 2 - q.left - q.width / 2}px,${r.top + r.height / 2 - q.top - q.height / 2}px) scale(${Math.min(3.2, r.width / q.width)})`, opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 240, easing: "cubic-bezier(.3,.7,.3,1)" });
    }
    function uWin(w) {
      SFX.p("anagram.ok", cur.length); is("win");
      if (!FX.ok()) { next(); stack(w); return; }
      uSkip = $("#un", stage).disabled = true;
      // the light comes on in two beats, like a tube starting
      FX.a(sl, [{ opacity: 1 }, { opacity: 0.45, offset: 0.3 }, { opacity: 1, offset: 0.45 }, { opacity: 0.75, offset: 0.7 }, { opacity: 1 }], { duration: 170, easing: "linear" });
      ctx.t(() => { uSkip = false; const r = sl.getBoundingClientRect(); next(); stack(w, r); afterglow("won", SIGN_DIM); }, 460);
    }
    $("#uf", stage).onsubmit = e => {
      e.preventDefault(); if (uSkip || sg.dataset.is === "bad") return; /* the last letter has already sent the word: Enter on top of it must not send it twice, or its letters never land */ const w = ua.value.trim().toLowerCase(); if (!w) return;
      if (sig(w) === sig(cur) && (w === cur || WORDS.includes(w) || ALT_WORDS.includes(w))) { if (hint < 2) got += combo.hit(sl.lastElementChild); words++; rollCount(us, got, ptsWord(got)); ask(); uWin(w); }
      else { SFX.p("anagram.no"); combo.miss(); is("bad"); ready(); FX.shake(sl); sayVerdict(ue, false, "Not that word"); drop(); }
    };
    let uSkip = false, hold = false;
    $("#uk", stage).onclick = () => { if (uSkip) return; SFX.p("anagram.skip"); combo.miss(); sayAsk(ue, "It was"); // the word stands on the sign unlit, then the next letters come
      uSkip = true; const v = ua.value; told = -1; ua.value = cur; mark(); is("skip");
      [...cur].forEach((c, k) => { if (v[k] !== c) rise(k, { duration: 380, delay: k * 35, fill: "backwards" }); });
      $("#un", stage).disabled = true;
      hold = !FX.ok(); // with motion off a skip used to take no time, so the clock waits while the word is shown
      ctx.t(() => { uSkip = hold = false; ask(); next(); }, hold ? 800 : 1300 + cur.length * 35); };
    ctx.iv(() => { if (hold) return; left--; roundClock(stage, left, 90); if (left <= 0) ctx.done(got, `${words} word${words === 1 ? "" : "s"} · best streak ${combo.best}`); }, 1000);
    window.IQ_test = { get cur() { return cur; } };
    roundClock(stage, left, 90); ask(); next();
    // another size (the phone turns, the browser's bars move, the face arrives late): cut the letters again
    let was = ul.clientWidth + ul.clientHeight; const again = new ResizeObserver(() => { const now = ul.clientWidth + ul.clientHeight; if (ul.clientWidth && now !== was) { was = now; const v = sg.dataset.is; lay(); is(v); } });
    again.observe(ul); App.cleanups.push(() => again.disconnect());
  }
});

