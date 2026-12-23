/* ABOUT THIS FILE
   Chess Coach: drawing static boards, arrows and the evaluation graph.
*/
// live helpers
async function ccWhy(before, u, r, p0, opp, prev) { return ccBad(before, u, r, p0 ? { u: p0.best, pv: p0.pv, score: p0.score } : null, { poss: "your", Opp: opp, oppPoss: opp + "'s", prev }).t; }
async function ccWhyGood(fen, r, prev) { return ccGood(fen, r.best, r.pv, r.score, { prev }); }
const ccEvTxt = s => { if (ccMate(s)) { const k = ccMateIn(s); return (s > 0 ? "White" : "Black") + " mates in " + k; } const v = s / 100; return (v > 0 ? "+" : "") + v.toFixed(1); };
// the few words beside the advantage bar. p: your winning chance, 0 to 100
const ccEvWords = p => p > 80 ? "You're winning" : p > 60 ? "You're better" : p < 20 ? "They're winning" : p < 40 ? "They're better" : "Even";
// draw a static board (review, drills)
function ccBoard(bd, game, flip, last, arrows, badge, selq) {
  const b = game.board(); let html = ""; const targets = selq ? game.moves({ square: selq, verbose: true }) : [];
  const chk = game.in_check() ? (() => { for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && p.type === "k" && p.color === game.turn()) return "abcdefgh"[f] + (8 - r); } })() : null;
  // checkmated king topples like in Mate Finder; redraws continue the same animation instead of restarting it
  let mated = null, mDelay = null;
  if (chk && game.in_checkmate()) { mated = chk; const fen = game.fen(); if (bd.dataset.mated !== fen) { bd.dataset.mated = fen; bd.dataset.matedAt = Date.now(); } const el = Date.now() - +bd.dataset.matedAt; if (el < 940) mDelay = 240 - el; }
  for (let ri = 0; ri < 8; ri++) for (let fi = 0; fi < 8; fi++) {
    const r = flip ? 7 - ri : ri, f = flip ? 7 - fi : fi, sq = "abcdefgh"[f] + (8 - r), p = b[r][f], t = targets.find(m => m.to === sq);
    const cls = ["sq", (r + f) % 2 ? "d" : "l", last && (last.from === sq || last.to === sq) ? "last" : "", selq === sq ? "sel" : "", t ? "tgt" : "", t && p ? "cap" : "", chk === sq ? "chk" : ""].join(" ");
    const glyph = p ? `<span class="pc ${p.color}${mated === sq && p.type === "k" ? (mDelay != null ? ` mated anim" style="animation-delay:${mDelay}ms` : " mated") : ""}"><svg viewBox="0 0 45 45" aria-hidden="true">${PSVG[p.color + p.type]}</svg></span>` : "";
    const bdg = badge && badge.sq === sq ? `<span class="ccbadge" style="--mc:${CC_CLS[badge.k].c}">${CC_GLYPH[badge.k]}</span>` : "";
    const cf = ri === 7 ? `<span class="coord f">${"abcdefgh"[f]}</span>` : "", cr = fi === 0 ? `<span class="coord r">${8 - r}</span>` : "";
    html += `<div class="${cls}" data-sq="${sq}" role="button" aria-label="${sq}">${glyph}${bdg}${cf}${cr}</div>`;
  }
  bd.innerHTML = html; ccArrows(bd, arrows || [], flip);
}
// thin arrows from beside the moving piece to the edge of the square it goes to, so no piece is hidden
function ccArrows(bd, arrows, flip) {
  if (!arrows.length) return;
  const xy = s => { let f = "abcdefgh".indexOf(s[0]), r = 8 - +s[1]; if (flip) { f = 7 - f; r = 7 - r; } return [f * 12.5 + 6.25, r * 12.5 + 6.25]; };
  const body = arrows.map(a => {
    const [x1, y1] = xy(a.f), [x2, y2] = xy(a.t), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const tip = L - 6 / Math.max(Math.abs(ux), Math.abs(uy)), from = Math.max(0, Math.min(4.6, tip - 6)), at = (d, w) => `${(x1 + ux * d - uy * w).toFixed(2)} ${(y1 + uy * d + ux * w).toFixed(2)}`;
    return `<path d="M${at(from, .6)}L${at(tip - 3, .6)}L${at(tip - 3, 1.9)}L${at(tip, 0)}L${at(tip - 3, -1.9)}L${at(tip - 3, -.6)}L${at(from, -.6)}z" fill="${a.c}" stroke="${a.c}" stroke-width=".5" stroke-linejoin="round"/>`;
  }).join("");
  bd.insertAdjacentHTML("beforeend", `<svg class="mvarrow ccarrow" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`);
}
function ccMoveFx(bd, m, ctx, game) {
  const a = bd.querySelector(`[data-sq="${m.from}"]`), b = bd.querySelector(`[data-sq="${m.to}"]`), pc = b && b.querySelector(".pc"); if (!a || !pc) return;
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); SFX.p(m.captured ? "mate.capture" : "mate.move");
  if (!ccNoSlide) FX.a(pc, [{ transform: `translate(${ra.left - rb.left}px,${ra.top - rb.top}px)` }, { transform: "none" }], { duration: 230, easing: "cubic-bezier(.3,.9,.3,1)" });
  if (m.captured) ctx.t(() => { FX.ring(b, "var(--red)", 1.5, 480); FX.sparks(b, 6); }, 180);
  if (game.in_checkmate()) {
    SFX.p("mate.mate");
    ctx.t(() => { const k = bd.querySelector(".pc.mated"), sq = k && k.parentElement; if (sq) { FX.wave($$(".sq", bd), sq, 30, FX.tint(FX.RED, 0.35), { duration: 520 }); FX.sparks(sq, 14); } }, 240);
  } else if (game.in_check()) {
    SFX.p("mate.check");
    const k = bd.querySelector(".sq.chk"); if (k) FX.a(k, FX.tint(FX.RED, 0.5), { duration: 700, delay: 200 });
  }
}
// evaluation graph (white-positive evals in cp), from your side
function ccGraph(ev, you, at, cls) {
  const W = 320, H = 84, n = ev.length; if (n < 2) return "";
  const y = s => { const w = ccWin(ccCp(you === "w" ? s : -s)); return 4 + (1 - w / 100) * (H - 8); };
  const x = i => i / (n - 1) * W;
  const pts = ev.map((s, i) => `${x(i).toFixed(1)},${y(s).toFixed(1)}`).join(" ");
  const hits = ev.slice(1).map((s, i) => `<rect data-gi="${i}" x="${(x(i + 1) - W / (n - 1) / 2).toFixed(1)}" y="0" width="${(W / (n - 1)).toFixed(1)}" height="${H}" fill="transparent"/>`).join("");
  const dots = (cls || []).map((k, i) => ["brilliant", "only", "mistake", "miss", "blunder"].includes(k) ? `<circle cx="${x(i + 1).toFixed(1)}" cy="${y(ev[i + 1]).toFixed(1)}" r="${i === at ? 4.2 : 3.2}" fill="${CC_CLS[k].c}" stroke="#fff" stroke-width="1.4" vector-effect="non-scaling-stroke"/>` : "").join("");
  // move numbers under the chart (v131), about five of them, at round numbers
  const full = Math.ceil((n - 1) / 2), step = [5, 10, 20, 25, 50, 100].find(s => full / s <= 5) || 100;
  let ax = ""; for (let m = step; m < full; m += step) ax += `<span style="left:${(x(2 * m - 1) / W * 100).toFixed(1)}%">${m}</span>`;
  ax = `<div class="ax" aria-hidden="true"><span style="left:0">1</span>${ax}<span class="end" style="left:100%">${full}</span></div>`;
  return `<div class="ccgraph"><div class="gt"><span class="eyebrow">Advantage</span><span class="gl">Above the line: you're better · Tap to jump</span></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Who was winning over the game"><defs><linearGradient id="ccgy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9C9D0"/></linearGradient></defs><rect width="${W}" height="${H}" class="bgb"/><polygon points="0,${H} ${pts} ${W},${H}" fill="url(#ccgy)"/><polyline points="${pts}" fill="none" stroke="var(--red)" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".7"/><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" class="mid"/>${at >= 0 ? `<line x1="${x(at + 1)}" x2="${x(at + 1)}" y1="0" y2="${H}" class="at"/>` : ""}${dots}${hits}</svg>${ax}</div>`;
}
// review cache in this browser only (full text is cheap to rebuild)
function ccRevCache(id) { try { const all = JSON.parse(localStorage.getItem("iqmax.ccrev") || "{}"); return all[id] && all[id].v === 11 ? all[id] : null; } catch (e) { return null; } }
function ccRevSave(id, R) { try { const all = JSON.parse(localStorage.getItem("iqmax.ccrev") || "{}"); R.v = 11; all[id] = R; const ks = Object.keys(all).sort((a, b) => b - a); ks.slice(8).forEach(k => delete all[k]); localStorage.setItem("iqmax.ccrev", JSON.stringify(all)); } catch (e) {} }

