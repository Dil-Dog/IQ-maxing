/* ABOUT THIS FILE
   Coach voice, part 2: plays recordings.
   - The recordings are a few audio files in voice/ plus an index (voice-files.js names it). Each file holds many
     clips one after another and starts with a short click; the click marks time zero, so clip times stay exact.
   - A sentence with its own recording plays whole. Any other sentence is joined from recorded pieces with no gaps
     (vPlan picks the fewest pieces). A sentence that can't be made from pieces is skipped.
   - Plays through Sound's audio engine, so it mixes with music, follows the volume and stays quiet on silent.
   VoicePlayer.speak(text) says it, after stopping anything already being said. VoicePlayer.after(text) waits for the
   current words to finish first. VoicePlayer.stop() stops.
*/
const VoicePlayer = {
  idx: null, fmt: null, bufs: new Map(), gen: 0, nodes: [], keep: 0, endAt: 0,
  async index() {
    if (!this.idx) this.idx = fetch(VOICE_INDEX).then(r => { if (!r.ok) throw new Error("voice index"); return r.json(); }).catch(e => { this.idx = null; throw e; });
    return this.idx;
  },
  // Opus (smaller, clearer) where the browser can decode it, MP3 everywhere else
  async format(ac) {
    if (this.fmt) return this.fmt;
    let f = "mp3";
    try { if (localStorage.getItem("iqmax.vfmt")) f = localStorage.getItem("iqmax.vfmt"); else {
      const a = document.createElement("audio");
      if (a.canPlayType && a.canPlayType('audio/webm; codecs="opus"')) {
        const r = await fetch("voice/probe.webm"); if (r.ok) { await ac.decodeAudioData(await r.arrayBuffer()); f = "webm"; }
      }
      localStorage.setItem("iqmax.vfmt", f);
    } } catch (e) { f = "mp3"; }
    return (this.fmt = f);
  },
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
  after(text) {
    const ac = Sound.ac; clearTimeout(this.wait); const g = this.gen;
    if (this.loading === g) { this.wait = setTimeout(() => { if (g === this.gen) this.after(text); }, 300); return; }
    if (!this.busy() || !ac) return this.speak(text);
    this.wait = setTimeout(() => { if (g === this.gen) this.speak(text); }, (this.endAt - ac.currentTime) * 1000 + 350);
  },
  async speak(text) {
    this.stop();
    const g = this.gen, ac = Sound.ctx(); if (!ac) return;
    this.loading = g; // still fetching or scheduling: a line that should wait knows to wait
    try { await this.play(ac, g, text); } finally { if (this.loading === g) this.loading = 0; }
  },
  async play(ac, g, text) {
    let I; try { I = await this.index(); } catch (e) { return; }
    const plan = vSentences(text).map(s => this.clips(I, s)).filter(c => c && c.length);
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
  },
  // fetch every recording once (the Home Screen app keeps them for offline use)
  async fetchAll() {
    try { const I = await this.index(), ac = Sound.ctx(); if (!ac) return; const fmt = await this.format(ac);
      for (const b of I.b) { await fetch(`voice/${b}.${fmt}`).catch(() => {}); await new Promise(r => setTimeout(r, 150)); } } catch (e) {}
  }
};
