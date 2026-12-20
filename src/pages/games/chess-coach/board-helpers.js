/* ABOUT THIS FILE
   Chess Coach board helpers: castling by drag, dragging pieces, move marks, the coach's face, pre-move squares.
*/
/* ---------- coach helpers shared by play and review ---------- */
// dropping (or tapping) your king onto your own rook castles that way
function ccCastle(game, from, to) {
  if (!from || from === to) return to;
  const a = game.get(from), b = game.get(to);
  if (!a || !b || a.type !== "k" || b.type !== "r" || a.color !== b.color) return to;
  const m = game.moves({ square: from, verbose: true }).find(x => to[0] > from[0] ? x.flags.includes("k") : x.flags.includes("q"));
  return m ? m.to : to;
}
// drag a piece to move it; a tap still selects. Works through the board's own click handler.
let ccNoSlide = false;
function ccDrag(bd, get) {
  bd.__ccGet = get; if (bd.__ccDrag) return; bd.__ccDrag = true;
  const getSel = () => bd.__ccGet();
  let st = null, ghost = null, over = null;
  const at = (x, y) => { const el = document.elementFromPoint(x, y); return el && bd.contains(el) ? el.closest("[data-sq]") : null; };
  const cell = s => bd.querySelector(`[data-sq="${s}"]`);
  bd.addEventListener("click", e => { if (e.isTrusted && Date.now() - (bd.__ccSkip || 0) < 350) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  bd.addEventListener("pointerdown", e => {
    if (e.button > 0) return;
    const el = e.target.closest("[data-sq]"); if (!el || !el.querySelector(".pc")) return;
    st = { sq: el.dataset.sq, x: e.clientX, y: e.clientY, id: e.pointerId, drag: false };
  });
  bd.addEventListener("pointermove", e => {
    if (!st || e.pointerId !== st.id) return;
    if (!st.drag) {
      if (Math.hypot(e.clientX - st.x, e.clientY - st.y) < 7) return;
      if (getSel() !== st.sq) { const c = cell(st.sq); c && c.click(); }
      if (getSel() !== st.sq) { st = null; return; } // not a piece you can move now
      const c = cell(st.sq), pc = c && c.querySelector(".pc"); if (!pc) { st = null; return; }
      st.drag = true; try { bd.setPointerCapture(e.pointerId); } catch (err) {}
      const r = c.getBoundingClientRect();
      ghost = document.createElement("div"); ghost.className = "ccghost"; ghost.style.width = ghost.style.height = r.width + "px"; ghost.innerHTML = pc.innerHTML;
      document.body.appendChild(ghost); c.classList.add("dragfrom");
    }
    e.preventDefault();
    ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-62%) scale(1.2)`;
    const t = at(e.clientX, e.clientY); if (t !== over) { if (over) over.classList.remove("dragover"); over = t; if (over && over.dataset.sq !== st.sq) over.classList.add("dragover"); }
  });
  const end = e => {
    if (!st || e.pointerId !== st.id) return; const s = st; st = null;
    if (!s.drag) return;
    if (ghost) ghost.remove(); ghost = null; if (over) over.classList.remove("dragover"); over = null;
    bd.__ccSkip = Date.now();
    const t = e.type === "pointerup" ? at(e.clientX, e.clientY) : null;
    const c = cell(s.sq); if (c) c.classList.remove("dragfrom");
    if (t && t.dataset.sq !== s.sq) { ccNoSlide = true; try { t.click(); } finally { ccNoSlide = false; } }
  };
  bd.addEventListener("pointerup", end); bd.addEventListener("pointercancel", end);
}
const CC_GLYPH = {
  brilliant: `<svg viewBox="0 0 24 24"><path d="M7.2 4.5h9.6l3.7 4.8L12 20 3.5 9.3z" fill="#fff" fill-opacity=".22"/><path d="M7.2 4.5h9.6l3.7 4.8L12 20 3.5 9.3zM3.5 9.3h17M9.6 4.5 8.2 9.3 12 20l3.8-10.7-1.4-4.8"/></svg>`,
  only: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="2.3" fill="#fff"/><path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2"/></svg>`,
  best: `<svg viewBox="0 0 24 24"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" fill="#fff" stroke-width="1.2"/></svg>`,
  strong: `<svg viewBox="0 0 24 24"><path d="M4.5 10.5h3v8.5h-3z" fill="#fff" stroke-width="1.2"/><path d="M7.5 10.6l3.6-6.1c1.5 0 2.3 1 2 2.5l-.6 3h4.8c1.2 0 2 1.1 1.7 2.2l-1.5 5.6c-.2.8-1 1.3-1.8 1.3H7.5z" fill="#fff" stroke-width="1.2"/></svg>`,
  fine: `<svg viewBox="0 0 24 24"><path d="M5.5 12.6l4.1 4.1 8.9-9.6" stroke-width="2.6"/></svg>`,
  book: `<svg viewBox="0 0 24 24"><path d="M12 6.6C10 5.1 7.2 4.7 4.2 5.1v12.6c3-.4 5.8 0 7.8 1.5 2-1.5 4.8-1.9 7.8-1.5V5.1c-3-.4-5.8 0-7.8 1.5z" fill="#fff" fill-opacity=".22"/><path d="M12 6.6v12.6"/></svg>`,
  interesting: `<svg viewBox="0 0 24 24"><text x="12" y="17.2" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" stroke="none" font-family="Archivo,system-ui,sans-serif">!?</text></svg>`,
  missWin: `<svg viewBox="0 0 24 24"><path d="M5.5 16.5h13l-1.2-7.5-3.4 3-1.9-5.5-1.9 5.5-3.4-3z" fill="#fff" fill-opacity=".25"/><path d="M5.5 16.5h13l-1.2-7.5-3.4 3-1.9-5.5-1.9 5.5-3.4-3zM5.5 19.5h13"/><path d="M4 4l16 16" stroke-width="2.4"/></svg>`,
  inacc: `<svg viewBox="0 0 24 24"><text x="12" y="17.2" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" stroke="none" font-family="Archivo,system-ui,sans-serif">?!</text></svg>`,
  mistake: `<svg viewBox="0 0 24 24"><text x="12" y="18" text-anchor="middle" font-size="17" font-weight="900" fill="#fff" stroke="none" font-family="Archivo,system-ui,sans-serif">?</text></svg>`,
  miss: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" stroke-opacity=".55"/><path d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4" stroke-width="2.5"/></svg>`,
  blunder: `<svg viewBox="0 0 24 24"><text x="12" y="17.2" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" stroke="none" font-family="Archivo,system-ui,sans-serif" letter-spacing="-.5">??</text></svg>`,
};
const ccMark = (k, big) => { const c = CC_CLS[k]; return `<span class="ccm${big ? " big" : ""}" style="--mc:${c.c}" title="${c.n}" role="img" aria-label="${c.n}">${CC_GLYPH[k]}</span>`; };
const CC_IC = {
  list: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
  prev: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  next: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  hint: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1v.1h5v-.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z"/></svg>`,
  back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H10"/></svg>`,
  draw: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v6M5 6l2-2"/><path d="M17 4L7 20" stroke-opacity=".45"/><path d="M14 15.5a2.5 2.5 0 1 1 4.3 1.7L14 20h5"/></svg>`,
  resign: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4.5h11.5l-2.5 4 2.5 4H5"/></svg>`,
};
// the coach: an armored robot helm with a glowing visor
const CC_FACE = `<svg class="ccface" viewBox="0 0 64 64"><defs><linearGradient id="ccfh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A4A53"/><stop offset=".55" stop-color="#26262C"/><stop offset="1" stop-color="#121215"/></linearGradient><radialGradient id="ccfg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF5A52" stop-opacity=".9"/><stop offset="1" stop-color="#FF2A2A" stop-opacity="0"/></radialGradient></defs>
<path class="crest" fill="#E5242B" d="M29.6 3.5h4.8l1.2 12.5h-7.2z"/>
<path d="M32 8.5c10.5 0 17.5 7.5 17.5 18.5v12.5c0 7.6-6.3 14.4-17.5 19-11.2-4.6-17.5-11.4-17.5-19V27c0-11 7-18.5 17.5-18.5z" fill="url(#ccfh)" stroke="#5C5C66" stroke-width="1.2"/>
<path d="M19.5 18c2.3-4.6 6.6-7.4 12-7.8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/>
<path d="M32 9.5v15.5M32 36.5v20" stroke="#0E0E11" stroke-width="1.6"/>
<path d="M16.5 26.5h31l-2.4 8.2H18.9z" fill="#0A0A0C" stroke="#3A3A42" stroke-width="1"/>
<ellipse class="glow" cx="32" cy="30.6" rx="17" ry="7" fill="url(#ccfg)"/>
<g class="eyes" fill="#FF4A42"><path d="M20.5 29l8.6.9-.9 2.6-6.6-.6z"/><path d="M43.5 29l-8.6.9.9 2.6 6.6-.6z"/></g>
<path d="M22 40.5h6M22.5 44h5.5M23.5 47.5h4.5M42 40.5h-6M41.5 44H36M40.5 47.5H36" stroke="#0A0A0C" stroke-width="1.7" stroke-linecap="round"/>
<circle cx="17.6" cy="38" r="1.3" fill="#6A6A74"/><circle cx="46.4" cy="38" r="1.3" fill="#6A6A74"/>
</svg>`;
// bot move choice from root scores
function ccChoose(res, P, game) {
  if (!res.moves || !res.moves.length) return res.best;
  const mv = res.moves, best = mv[0].score;
  if (P.hm == null && ccMate(best) && best > 0 && P.noise < 120) return mv[0].uci;
  const verbose = game.moves({ verbose: true }), byU = new Map(verbose.map(m => [ccUci(m), m]));
  const early = game.history().length < 16;
  const bias = m => { const v = byU.get(m.uci); if (!v) return 0; let b = 0;
    if (P.style === "pawns" && v.piece === "p") b += 45;
    if (P.style === "greedy" && v.captured) b += 70;
    if (P.style === "attack" && (v.san.includes("+") || v.piece === "q" && early)) b += 40;
    if (P.style === "solid") { if (v.flags.includes("k") || v.flags.includes("q")) b += 40; if (v.captured && CC_PV[v.captured] === CC_PV[v.piece]) b += 20; if (v.piece === "q" && early) b -= 25; }
    if (P.k) b += ccRkBias(P.k, v, game, early);
    return b; };
  if (P.hm != null && P.hmNet) return hmPick(res, game, P.r, P.hmLp, u => bias({ uci: u })); // human move networks (human-net/hm-bot.js)
  if (P.hm != null) return ccHumanPick(res, game, P.hm, P.look || 0, u => bias({ uci: u }), P.sharp); // fallback while they load: human move model (bot-human-model.js)
  if (Math.random() < P.blunder) { const pool = mv.filter(m => m.score >= best - P.cap); return pick(pool.length ? pool : mv).uci; }
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  let bu = mv[0].uci, bs = -1e9;
  for (const m of mv) { const s = ccCp(m.score) + bias(m) + gauss() * P.noise * (P.k ? ccRkTilt(P.k, game) : 1); if (s > bs) { bs = s; bu = m.uci; } }
  return bu;
}
// pre-moves: squares a piece could reach once the bot has moved, read on an empty board (as on Lichess),
// so a pre-move can land on a square that a piece of either side stands on now
function ccPreDests(game, sq) {
  const p = game.get(sq); if (!p) return [];
  const [f, r] = [sq.charCodeAt(0) - 97, +sq[1] - 1], out = [], at = (a, b) => a >= 0 && a < 8 && b >= 0 && b < 8 ? "abcdefgh"[a] + (b + 1) : null;
  const add = (a, b) => { const t = at(a, b); if (t) out.push(t); };
  if (p.type === "p") { const d = p.color === "w" ? 1 : -1; add(f, r + d); if (r === (p.color === "w" ? 1 : 6)) add(f, r + 2 * d); add(f - 1, r + d); add(f + 1, r + d); }
  else if (p.type === "n") [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(([a, b]) => add(f + a, r + b));
  else if (p.type === "k") { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) add(f + a, r + b); if (f === 4 && r === (p.color === "w" ? 0 : 7)) { add(6, r); add(2, r); } }
  else { const dirs = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; (p.type === "q" ? dirs.b.concat(dirs.r) : dirs[p.type]).forEach(([a, b]) => { for (let k = 1; k < 8; k++) add(f + a * k, r + b * k); }); }
  return out.filter(t => { const q = game.get(t); return !(q && q.color === p.color && q.type === "k"); });
}
