/* ABOUT THIS FILE
   Sisyphus statue animation on Progress.
*/
/* v68: Sisyphus statue on Progress, in one card with the weekly recap.
   The stone fills red one seventh per day trained this Mon-Sun week (grey again Monday).
   He leans in on a 7s loop; the stone rolls a little way up and slips back. Reduce Motion stops the loop. */
(() => {
  const IMG = { rock: "data:image/webp;base64,{{base64 assets/sisyphus/sis-rock.webp}}", man: "data:image/webp;base64,{{base64 assets/sisyphus/sis-man.webp}}", stone: "data:image/webp;base64,{{base64 assets/sisyphus/sis-stone.webp}}", red: "data:image/webp;base64,{{base64 assets/sisyphus/sis-red.webp}}" };
  const ST = .0055, SB = .5816; // stone top/bottom as fractions of image height
  const css = document.createElement("style"); document.head.appendChild(css);
  css.textContent = `
.sisy{margin:0;display:grid;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;gap:12px}
.sisy .wrecap{padding:0!important}
.sisy .art{position:relative;aspect-ratio:1100/778}
.sisy .art img,.sisy .art .big,.sisy .art .st,.sisy .art .spin,.sisy .art .red{position:absolute;inset:0;width:100%;height:100%;display:block}
.sisy .art .red{clip-path:inset(var(--cut,100%) 0 0 0);transition:clip-path 1.8s cubic-bezier(.2,.7,.2,1)}
.sisy .art .st{animation:sxRoll 7s cubic-bezier(.45,0,.55,1) infinite}
.sisy .art .spin{transform-origin:20.4% 29.5%;animation:sxSpin 7s cubic-bezier(.45,0,.55,1) infinite}
.sisy .art .man{transform-origin:91% 91%;animation:sxLean 7s cubic-bezier(.45,0,.55,1) infinite}
@keyframes sxRoll{0%,100%{transform:translate(0,0)} 40%{transform:translate(-1.18%,-.49%)} 46%{transform:translate(-1.05%,-.44%)} 52%{transform:translate(-1.2%,-.5%)} 58%{transform:translate(-1.08%,-.45%)} 64%{transform:translate(-1.16%,-.48%)}}
@keyframes sxSpin{0%,100%{transform:rotate(0)} 40%{transform:rotate(-6deg)} 46%{transform:rotate(-5.4deg)} 52%{transform:rotate(-6.1deg)} 58%{transform:rotate(-5.5deg)} 64%{transform:rotate(-5.9deg)}}
@keyframes sxLean{0%,100%{transform:skewX(0)} 40%{transform:skewX(1.45deg)} 46%{transform:skewX(1.3deg)} 52%{transform:skewX(1.47deg)} 58%{transform:skewX(1.33deg)} 64%{transform:skewX(1.42deg)}}
.sisy .art .dust{position:absolute;left:47%;top:66%;width:8%;height:4%;pointer-events:none}
.sisy .art .dust i{position:absolute;left:50%;top:50%;width:3px;height:3px;border-radius:50%;background:var(--muted);opacity:0;animation:sxDust 7s ease-out infinite}
.sisy .art .dust i:nth-child(2){animation-delay:.08s;--dx:14px;--dy:-6px}.sisy .art .dust i:nth-child(3){animation-delay:.16s;--dx:-6px;--dy:-9px}.sisy .art .dust i:nth-child(4){animation-delay:.05s;--dx:20px;--dy:-2px}
@keyframes sxDust{0%,24%{opacity:0;transform:translate(0,0)} 28%{opacity:.7} 44%{opacity:0;transform:translate(var(--dx,8px),var(--dy,-10px))} 100%{opacity:0}}
.sisy .lab{display:flex;justify-content:space-between;gap:12px;align-items:baseline;font:400 12px/1.4 var(--f-mono);text-transform:uppercase;letter-spacing:.02em;color:var(--muted)}
.sisy .lab b{color:var(--ink);font-weight:600}
@media (prefers-reduced-motion: reduce){.sisy .art .st,.sisy .art .spin,.sisy .art .man,.sisy .art .dust i{animation:none}.sisy .art .red{transition:none}}
`;
  const cut = p => ((ST + (SB - ST) * (1 - p)) * 100).toFixed(2) + "%";
  // the layers of the statue; .big lets the Lab look bring the stone right up to his hands (one wrapper, no change in Greek)
  const ART = `<div class="art"><img src="${IMG.rock}" alt=""><div class="big"><div class="st"><div class="spin"><img src="${IMG.stone}" alt=""></div><div class="red"><div class="spin"><img src="${IMG.red}" alt=""></div></div></div></div><img class="man" src="${IMG.man}" alt=""><span class="dust" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>`;
  // the red rises once, when the statue first comes into view
  const fill = (fig, n) => {
    const red = fig.querySelector(".red"); if (!n) { red.remove(); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(() => red.style.setProperty("--cut", cut(n / 7)), 300); } }, { threshold: .4 });
    io.observe(fig);
  };
  window.SisyArt = { html: ART, fill };
  const mount = () => {
    const prog = document.querySelector(".prog"); if (!prog || prog.querySelector(".sisy")) return;
    const n = Math.min(7, daysThisWeek()), fig = document.createElement("figure");
    fig.className = "sisy";
    fig.setAttribute("aria-label", `Sisyphus statue: the stone is ${n} of 7 parts red, one for each day trained this week`);
    fig.innerHTML = `${ART}<figcaption class="lab"><span>Sisyphus</span><span><b>${n} of 7</b> days this week</span></figcaption>`;
    const rc = prog.querySelector(".wrecap"), tiles = prog.querySelector(".ptiles");
    if (rc) { rc.replaceWith(fig); fig.appendChild(rc); }
    else if (tiles) tiles.after(fig);
    else prog.prepend(fig);
    fill(fig, n);
  };
  const orig = renderProgress;
  renderProgress = function () { const r = orig.apply(this, arguments); try { mount(); } catch (e) {} return r; };
  if (location.hash === "#progress") try { mount(); } catch (e) {}
})();

