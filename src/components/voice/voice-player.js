/* ABOUT THIS FILE
   Coach voice, part 2: plays recordings.
   - The recordings are small Opus audio files in voice/ (on GitHub Pages), fetched only when a line needs them; the
     Home Screen app keeps the most recent 5 MB of them (sw.js). An index (voice-files.js names it) says where each
     line is. Each file holds many
     clips one after another and starts with a short click; the click marks time zero, so clip times stay exact.
   - A sentence with its own recording plays whole. Since v172 (Breeze "Veteran" voice) every line is recorded whole
     and the index has no pieces, so a sentence with no recording of its own is skipped. (The piece-joining code is
     kept: an older index with pieces still works.)
   - Lesson lines are recorded word for word; a sentence without such a recording is said in its game form (voice-say.js).
   - Plays through Sound's audio engine, so it mixes with music, follows the volume and stays quiet on silent.
   VoicePlayer.speak(text, place) says it, after stopping anything already being said. With a place
   (voice-habits.js) the coach leaves out what he has just said or what tells the ear nothing. VoicePlayer.after(text) waits for the
   current words to finish first. VoicePlayer.stop() stops.
*/
const VoicePlayer = {
  idx: null, fmt: null, bufs: new Map(), gen: 0, nodes: [], keep: 0, endAt: 0,
  async index() {
    if (!this.idx) this.idx = fetch(VOICE_INDEX).then(r => { if (!r.ok) throw new Error("voice index"); return r.json(); }).catch(e => { this.idx = null; throw e; });
    return this.idx;
  },
  // v172: Opus only (Dylan). Every current phone and browser plays it; iPhones stuck on iOS 16 or older can't,
  // and there the coach stays quiet. (The old MP3 copies are gone; "iqmax.vfmt" from older versions is ignored.)
  async format() { return "webm"; },
  // one decoded audio file, with time zero found from its click
  bundle(ac, b) {
    if (this.bufs.has(b)) { const p = this.bufs.get(b); this.bufs.delete(b); this.bufs.set(b, p); return p; }
    const p = (async () => {
      const I = await this.index(), fmt = await this.format(ac);
      const r = await fetch(`voice/${I.b[b]}.${fmt}`); if (!r.ok) throw new Error("voice file");
      const buf = await ac.decodeAudioData(await r.arrayBuffer());
      const d = buf.getChannelData(0), lim = Math.min(d.length, Math.floor(buf.sampleRate * 0.4));
      let z = 0; for (let i = 0; i < lim; i++) if (Math.abs(d[i]) > 0.15) { z = i; break; }
      return { buf, t0: z / buf.sampleRate - 0.003 };
    })();
    p.catch(() => this.bufs.delete(b));
    this.bufs.set(b, p);
    while (this.bufs.size > 6) this.bufs.delete(this.bufs.keys().next().value);
    return p;
  },
  // sentence -> list of clip numbers, or null
  clips(I, s) {
    const k = vKey(s); if (!k) return [];
    const w = I.w[vHash(k)]; if (w != null) return [w];
    const words = k.split(" "), F = I.f, pl = vPlan(words, x => !!F[x]);
    if (!pl) return null;
    return pl.map(([a, b]) => { const e = F[words.slice(a, b).join(" ")]; const end = b === words.length; return end ? (e[1] >= 0 ? e[1] : e[0]) : (e[0] >= 0 ? e[0] : e[1]); });
  },
  stop() {
    this.gen++; clearTimeout(this.wait); this.wait = 0;
    this.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); this.nodes = [];
    clearInterval(this.keep); this.keep = 0;
  },
  busy() { const ac = Sound.ac; return !!(this.nodes.length && ac && ac.currentTime < this.endAt); },
  // after(text): say it once the current words are finished (a lesson card's second line shouldn't cut off its first)
  after(text, place) {
    const ac = Sound.ac; clearTimeout(this.wait); const g = this.gen;
    if (this.loading === g) { this.wait = setTimeout(() => { if (g === this.gen) this.after(text, place); }, 300); return; }
    if (!this.busy() || !ac) return this.speak(text, place);
    this.wait = setTimeout(() => { if (g === this.gen) this.speak(text, place); }, (this.endAt - ac.currentTime) * 1000 + 350);
  },
  async speak(text, place) {
    this.stop();
    const g = this.gen, ac = Sound.ctx(); if (!ac) return;
    this.loading = g; // still fetching or scheduling: a line that should wait knows to wait
    try { await this.play(ac, g, text, place); } finally { if (this.loading === g) this.loading = 0; }
  },
  async play(ac, g, text, place) {
    let I; try { I = await this.index(); } catch (e) { return; }
    // stepping through a review quickly: wait a moment, so half words aren't heard on every move
    if (place === "review") { await new Promise(r => setTimeout(r, 300)); if (g !== this.gen) return; }
    const has = s => I.w[vHash(vKey(s))] != null, all = vSentences(text, has);
    const plan = (place ? vHabits(all, place, has) : all).map(s => this.clips(I, s)).filter(c => c && c.length);
    if (!plan.length || g !== this.gen) return;
    // keep the audio engine awake while talking (it naps after a few quiet seconds)
    this.keep = setInterval(() => { if (this.busy()) Sound.ctx(); }, 2000);
    let at = 0;
    for (const cl of plan) {
      let got; try { got = await Promise.all(cl.map(c => this.bundle(ac, I.c[c][0]))); } catch (e) { return; }
      if (g !== this.gen) return;
      if (ac.state !== "running") try { await ac.resume(); } catch (e) {}
      if (!at || at < ac.currentTime) at = ac.currentTime + 0.05;
      cl.forEach((c, i) => {
        const [, ms, len] = I.c[c], { buf, t0 } = got[i];
        const src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination);
        src.start(at, Math.max(0, t0 + ms / 1000), len / 1000);
        this.nodes.push(src); at += len / 1000;
      });
      this.endAt = at;
      at += 0.32; // pause between sentences
    }
  }
};
